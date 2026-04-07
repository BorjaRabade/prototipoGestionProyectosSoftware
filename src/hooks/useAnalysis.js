import { useState } from 'react'
import { fetchApi } from '../services/api'
import { useStore } from '../store'

export function useAnalysis() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const { setResultadoIA } = useStore()

  const analyzeImages = async (imagesBase64Array) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchApi('/analyze', {
        method: 'POST',
        body: JSON.stringify({ images: imagesBase64Array })
      })
      // set result to state
      setResultadoIA(result)
      return result
    } catch (err) {
      setError(err?.data?.error || 'Error al conectar con la IA de Groq')
      return null
    } finally {
      setLoading(false)
    }
  }

  return { analyzeImages, loading, error }
}
