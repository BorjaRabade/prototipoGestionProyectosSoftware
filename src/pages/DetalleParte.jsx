import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Info, Calendar, MapPin, AlertTriangle } from 'lucide-react'
import { fetchApi } from '../services/api'

export default function DetalleParte() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [parte, setParte] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDetalle = async () => {
      try {
        const data = await fetchApi(`/partes/${id}`)
        setParte(data)
      } catch (err) {
        // error handling
      } finally {
        setLoading(false)
      }
    }
    fetchDetalle()
  }, [id])

  const estadoColors = {
    enviado: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    en_revision: 'bg-blue-100 text-blue-800 border-blue-200',
    aprobado: 'bg-green-100 text-green-800 border-green-200',
    rechazado: 'bg-red-100 text-red-800 border-red-200',
    resuelto: 'bg-gray-100 text-gray-800 border-gray-200'
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!parte) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 flex-col">
        <p className="text-gray-500 mb-4">No se pudo cargar el parte</p>
        <button onClick={() => navigate('/')} className="text-blue-600 font-medium">Volver a inicio</button>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <header className="bg-white border-b px-4 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="p-2 -ml-2 text-gray-400 hover:text-gray-800 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Resumen del Parte</h1>
        </div>
      </header>

      <main className="flex-1 p-5 overflow-y-auto space-y-4">
        
        {/* Card Estado */}
        <div className={`p-4 rounded-xl border ${estadoColors[parte.estado] || 'bg-white border-gray-200'}`}>
          <div className="text-xs uppercase tracking-wider font-semibold opacity-70 mb-1">Estado Actual</div>
          <div className="text-lg font-bold capitalize">{parte.estado?.replace('_', ' ')}</div>
        </div>

        {/* Card IA Analysis */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Info size={18} className="text-blue-500"/> Análisis Registrado
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Objeto Afectado</p>
              <p className="text-sm font-medium text-gray-800">{parte.tipo_objeto || '-'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Tipo de Daño</p>
              <p className="text-sm font-medium text-gray-800">{parte.tipo_dano || '-'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Severidad</p>
              <div className="flex items-center gap-1">
                {parte.severidad === 'grave' && <AlertTriangle size={14} className="text-red-500"/>}
                <span className={`text-sm font-medium capitalize ${parte.severidad === 'grave' ? 'text-red-600' : 'text-gray-800'}`}>
                  {parte.severidad || '-'}
                </span>
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">Descripción Ampliada IA</p>
            <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg leading-relaxed">{parte.descripcion_ia || 'Sin descripción IA'}</p>
          </div>
        </div>

        {/* Card Formulario Usuario */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            Detalles proporcionados
          </h3>
          
          <div className="flex gap-3 text-sm text-gray-700">
            <MapPin size={18} className="text-gray-400 shrink-0 mt-0.5"/>
            <span>{parte.direccion}</span>
          </div>
          
          <div className="flex gap-3 text-sm text-gray-700">
            <Calendar size={18} className="text-gray-400 shrink-0 mt-0.5"/>
            <span>Incidente ocurrido el {new Date(parte.fecha_incidente).toLocaleDateString()} a las {new Date(parte.fecha_incidente).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>

          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-500 mb-2">Narrativa</p>
            <p className="text-sm text-gray-700 leading-relaxed">{parte.descripcion}</p>
          </div>
        </div>

      </main>
    </div>
  )
}
