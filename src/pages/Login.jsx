import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ShieldCheck } from 'lucide-react'

export default function Login() {
  const [poliza, setPoliza] = useState('')
  const [fechaNacimiento, setFechaNacimiento] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { success, error: msg } = await login(poliza, fechaNacimiento)
    if (success) {
      navigate('/')
    } else {
      setError(msg)
    }
    setLoading(false)
  }

  // To help the user load mock data easily in the prototype
  const fillMock = () => {
    setPoliza('POL-123456'); setFechaNacimiento('1980-05-15');
  }

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-white">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-200" onClick={fillMock}>
            <ShieldCheck size={36} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Seguros del Hogar</h1>
          <p className="text-gray-500 text-center mt-2">Accede a tus partes sin registro. Solo necesitas tu póliza.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Número de Póliza</label>
            <input 
              type="text" 
              value={poliza} 
              onChange={e => setPoliza(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              placeholder="POL-XXXXXX"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento del Titular</label>
            <input 
              type="date" 
              value={fechaNacimiento} 
              onChange={e => setFechaNacimiento(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition select-none"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 mt-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-200 disabled:opacity-70 flex justify-center"
          >
            {loading ? 'Accediendo...' : 'Entrar a mi zona privada'}
          </button>
        </form>
      </div>
    </div>
  )
}
