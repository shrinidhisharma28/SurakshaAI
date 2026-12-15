const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '')

// This is the only backend endpoint currently implemented in FastAPI.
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
