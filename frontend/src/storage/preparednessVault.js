const DATABASE_NAME = 'surakshaai-local-vault'
const DATABASE_VERSION = 1
const STORE_NAME = 'encrypted-records'
const VAULT_ID = 'preparedness-v1'
const KEY_DERIVATION_ITERATIONS = 600000

function getCrypto() {
  if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) {
    throw new Error('Encrypted local storage requires a supported browser and a secure page connection.')
  }
  return globalThis.crypto
}

function openDatabase() {
  if (!globalThis.indexedDB) {
    throw new Error('This browser does not provide local database storage for the preparedness vault.')
  }

  return new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => {
      const database = request.result
      database.onversionchange = () => database.close()
      resolve(database)
    }
    request.onerror = () => reject(request.error ?? new Error('Could not open local storage.'))
    request.onblocked = () => reject(new Error('Local storage is busy in another SurakshaAI tab. Close that tab and try again.'))
  })
}

async function readVaultRecord() {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(VAULT_ID)
    let record = null
    request.onsuccess = () => { record = request.result ?? null }
    transaction.oncomplete = () => {
      database.close()
      resolve(record)
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not read the local preparedness vault.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Reading the local preparedness vault was interrupted.'))
    }
  })
}

async function writeVaultRecord(record, createOnly = false) {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    if (createOnly) store.add(record)
    else store.put(record)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not save the local preparedness vault.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Saving the local preparedness vault was interrupted.'))
    }
  })
}

function deriveEncryptionKey(passphrase, salt, iterations) {
  const cryptoApi = getCrypto()
  const encoder = new TextEncoder()
  return cryptoApi.subtle.importKey(
    'raw',
    encoder.encode(passphrase.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveKey'],
  ).then((keyMaterial) => cryptoApi.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  ))
}

async function encryptData(key, data) {
  const cryptoApi = getCrypto()
  const iv = cryptoApi.getRandomValues(new Uint8Array(12))
  const plaintext = new TextEncoder().encode(JSON.stringify({ schemaVersion: 1, data }))
  const ciphertext = await cryptoApi.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext)
  return { iv: Array.from(iv), ciphertext: Array.from(new Uint8Array(ciphertext)) }
}

export async function hasPreparednessVault() {
  return Boolean(await readVaultRecord())
}

export async function createPreparednessVault(passphrase, initialData) {
  const existingRecord = await readVaultRecord()
  if (existingRecord) throw new Error('A preparedness vault already exists in this browser. Unlock it instead.')

  const cryptoApi = getCrypto()
  const salt = cryptoApi.getRandomValues(new Uint8Array(16))
  const key = await deriveEncryptionKey(passphrase, salt, KEY_DERIVATION_ITERATIONS)
  const encrypted = await encryptData(key, initialData)
  const record = {
    id: VAULT_ID,
    version: 1,
    iterations: KEY_DERIVATION_ITERATIONS,
    salt: Array.from(salt),
    ...encrypted,
  }
  await writeVaultRecord(record, true)
  return { key, salt: Array.from(salt), iterations: KEY_DERIVATION_ITERATIONS, data: initialData }
}

export async function unlockPreparednessVault(passphrase) {
  const record = await readVaultRecord()
  if (!record) throw new Error('No preparedness vault exists in this browser. Create one to get started.')
  if (record.version !== 1 || !Number.isInteger(record.iterations) || record.iterations < 100000 || record.iterations > 2000000) {
    throw new Error('This preparedness vault version is not supported by the current app.')
  }
  getCrypto()

  try {
    const salt = Uint8Array.from(record.salt)
    const iv = Uint8Array.from(record.iv)
    const ciphertext = Uint8Array.from(record.ciphertext)
    const key = await deriveEncryptionKey(passphrase, salt, record.iterations)
    const plaintext = await getCrypto().subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
    const decoded = JSON.parse(new TextDecoder().decode(plaintext))
    if (decoded.schemaVersion !== 1 || !decoded.data || typeof decoded.data !== 'object') {
      throw new Error('Unsupported vault data format.')
    }
    return { key, salt: Array.from(salt), iterations: record.iterations, data: decoded.data }
  } catch {
    throw new Error('Could not unlock the vault. Check your passphrase and try again.')
  }
}

export async function savePreparednessVault(session, data) {
  const encrypted = await encryptData(session.key, data)
  await writeVaultRecord({
    id: VAULT_ID,
    version: 1,
    iterations: session.iterations,
    salt: session.salt,
    ...encrypted,
  })
}

export async function deletePreparednessVault() {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(VAULT_ID)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not delete the local preparedness vault.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Deleting the local preparedness vault was interrupted.'))
    }
  })
}
