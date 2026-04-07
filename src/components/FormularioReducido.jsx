import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useAuth } from '../hooks/useAuth'

export default function FormularioReducido({ defaultValues, onSubmit, onBack }) {
  const { user } = useAuth()
  
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: defaultValues || {
      descripcion: '',
      direccion: user?.direccion || '',
      fecha_incidente: new Date().toISOString().slice(0, 16)
    }
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción libre del incidente</label>
        <textarea 
          {...register('descripcion', { required: 'La descripción es obligatoria' })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 min-h-[100px] outline-none"
          placeholder="Ej: Hubo una fuga de agua en el baño y ha estropeado el techo..."
        />
        {errors.descripcion && <p className="text-red-500 text-xs mt-1">{errors.descripcion.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Dirección del inmueble</label>
        <input 
          type="text"
          {...register('direccion', { required: 'La dirección es obligatoria' })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
        {errors.direccion && <p className="text-red-500 text-xs mt-1">{errors.direccion.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha y hora del incidente</label>
        <input 
          type="datetime-local"
          {...register('fecha_incidente', { required: 'La fecha es obligatoria' })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none select-none"
        />
        {errors.fecha_incidente && <p className="text-red-500 text-xs mt-1">{errors.fecha_incidente.message}</p>}
      </div>

      <div className="pt-4 flex justify-between gap-3">
        {onBack && (
          <button type="button" onClick={onBack} className="w-full py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition">
            Volver
          </button>
        )}
        <button type="submit" className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200">
          Siguiente paso
        </button>
      </div>
    </form>
  )
}
