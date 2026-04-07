import React, { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { usePartes } from '../hooks/usePartes'
import { FileClock, Plus, LogOut, ChevronRight } from 'lucide-react'

export default function MisPartes() {
  const { user, logout } = useAuth()
  const { partes, fetchMisPartes, loading } = usePartes()
  const navigate = useNavigate()

  useEffect(() => {
    fetchMisPartes()
  }, [fetchMisPartes])

  const handleLogout = () => {
    logout()
    navigate('/auth')
  }

  const estadoColors = {
    enviado: 'bg-yellow-100 text-yellow-800',
    en_revision: 'bg-blue-100 text-blue-800',
    aprobado: 'bg-green-100 text-green-800',
    rechazado: 'bg-red-100 text-red-800',
    resuelto: 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <header className="bg-white border-b px-5 py-4 flex justify-between items-center sticky top-0 z-10">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Mis Partes</h1>
          <p className="text-sm text-gray-500">Hola, {user?.nombre?.split(' ')[0]}</p>
        </div>
        <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-gray-600 rounded-full bg-gray-50">
          <LogOut size={20} />
        </button>
      </header>

      <main className="flex-1 p-5 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center mt-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : partes.length === 0 ? (
          <div className="flex flex-col items-center justify-center my-12 text-center text-gray-500">
            <FileClock size={48} className="mb-4 text-gray-300" />
            <p>Aún no has reportado ningún incidente.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {partes.map(p => (
              <Link to={`/parte/${p.id}`} key={p.id} className="block bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:border-blue-100 transition">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-gray-800 line-clamp-1">{p.tipo_dano || 'Incidente'}</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${estadoColors[p.estado] || 'bg-gray-100 text-gray-800'}`}>
                    {p.estado?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">{p.descripcion}</p>
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <span>{new Date(p.created_at).toLocaleDateString()}</span>
                  <div className="flex items-center text-blue-500 font-medium">Ver detalles <ChevronRight size={14}/></div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <div className="p-5 bg-white border-t sticky bottom-0">
        <Link to="/nuevo" className="w-full py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
          <Plus size={20} />
          Reportar Nuevo Siniestro
        </Link>
      </div>
    </div>
  )
}
