const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '')

export async function checkBackendHealth(signal) {
  const response = await fetch(`${API_BASE_URL}/health`, {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`)
  }

  const result = await response.json()
  if (result.status !== 'healthy') {
    throw new Error('Backend did not report a healthy status')
  }

  return result
}

export async function retrieveEmergencyInformation(query, topK = 3, signal) {
  const response = await fetch(`${API_BASE_URL}/api/chat/retrieve`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, top_k: topK }),
    signal,
  })

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = typeof result?.detail === 'string' ? result.detail : null
    throw new Error(detail || `Emergency information request failed (${response.status}).`)
  }

  if (!result || !Array.isArray(result.results)) {
    throw new Error('The backend returned an unexpected retrieval response.')
  }

  return result
}
