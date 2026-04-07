import { useState, useCallback } from 'react'
import { fetchApi } from '../services/api'

export function usePartes() {
  const [partes, setPartes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchMisPartes = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchApi('/partes')
      setPartes(data)
    } catch (err) {
      setError('Error cargando partes')
    } finally {
      setLoading(false)
    }
  }, [])

  const crearParte = async (datosParte) => {
    setLoading(true)
    try {
      const nuevoParte = await fetchApi('/partes', {
        method: 'POST',
        body: JSON.stringify(datosParte)
      })
      setPartes(prev => [nuevoParte, ...prev])
      return { success: true, part: nuevoParte }
    } catch (err) {
      return { success: false, error: err?.data?.error || 'Error creando parte' }
    } finally {
      setLoading(false)
    }
  }

  return { partes, loading, error, fetchMisPartes, crearParte }
}
