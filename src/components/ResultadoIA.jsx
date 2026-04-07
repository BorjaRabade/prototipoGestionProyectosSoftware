import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { CheckCircle } from 'lucide-react'

export default function ResultadoIA({ resultadoIA, onSubmit, isSubmitting, onBack }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      tipo_objeto: resultadoIA?.tipo_objeto || '',
      tipo_dano: resultadoIA?.tipo_dano || '',
      severidad: resultadoIA?.severidad || 'leve',
      descripcion_ia: resultadoIA?.descripcion_ia || ''
    }
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="bg-green-50 text-green-800 p-4 rounded-lg flex gap-3 mb-6">
        <CheckCircle className="shrink-0" />
        <div className="text-sm">
          <p className="font-semibold">Análisis completado</p>
          <p>La IA ha detectado los siguientes detalles. Si lo deseas, puedes ajustarlos.</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Objeto Afectado</label>
        <input 
          type="text" 
          {...register('tipo_objeto', { required: 'Requerido' })} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Daño</label>
        <input 
          type="text" 
          {...register('tipo_dano', { required: 'Requerido' })} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Severidad Detectada</label>
        <select 
          {...register('severidad', { required: 'Requerido' })}
          className="w-full px-4 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="leve">Leve</option>
          <option value="moderado">Moderado</option>
          <option value="grave">Grave</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción generada (IA)</label>
        <textarea 
          {...register('descripcion_ia')} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
        />
      </div>

      <div className="pt-4 flex justify-between gap-3">
        <button 
          type="button" 
          onClick={onBack} 
          disabled={isSubmitting}
          className="w-full py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
        >
          Volver a cámara
        </button>
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200 disabled:opacity-50 flex items-center justify-center"
        >
          {isSubmitting ? 'Guardando...' : 'Confirmar Parte'}
        </button>
      </div>
    </form>
  )
}
