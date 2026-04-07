import React, { useEffect, useRef } from 'react'
import { useCamera } from '../hooks/useCamera'
import { useStore } from '../store'
import { Camera, X, Plus, Upload } from 'lucide-react'

export default function CamaraCaptura({ onNext, onBack }) {
  const { videoRef, startCamera, stopCamera, capturePhoto, error } = useCamera()
  const { nuevoParte, agregarFoto, quitarFoto } = useStore()
  const fileInputRef = useRef(null)
  const { fotos } = nuevoParte

  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, [startCamera, stopCamera])

  const handleCapture = () => {
    if (fotos.length >= 5) return;
    const photo = capturePhoto()
    if (photo) agregarFoto(photo)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file || fotos.length >= 5) return
    const reader = new FileReader()
    reader.onload = (event) => {
      // Create an image to resize it down to 1024px maximum (like the camera does)
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height
        const MAX_DIM = 1024
        
        if (width > height && width > MAX_DIM) {
          height *= MAX_DIM / width
          width = MAX_DIM
        } else if (height > MAX_DIM) {
          width *= MAX_DIM / height
          height = MAX_DIM
        }
        
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        agregarFoto(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.src = event.target.result
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm mb-2">
          {error}
          <div className="mt-1 font-semibold">Puedes subir fotos de prueba desde tu ordenador con el botón azul.</div>
        </div>
      )}
      
      <div className="relative bg-black rounded-lg overflow-hidden aspect-[4/3] flex flex-col items-center justify-center border border-gray-200">
        <video ref={videoRef} playsInline className="w-full h-full object-cover absolute inset-0 z-0"/>
        
        <div className="relative z-10 flex gap-4 mt-auto mb-4 bg-black/40 p-3 rounded-full backdrop-blur-md">
          <button 
            title="Hacer foto"
            onClick={handleCapture} 
            disabled={fotos.length >= 5 || error} 
            className="w-14 h-14 bg-white rounded-full border-4 border-gray-300 shadow-lg flex items-center justify-center disabled:opacity-50 transition-transform active:scale-95"
          >
            <Camera className="text-gray-800" size={24} />
          </button>
          
          <button 
            title="Subir archivo"
            onClick={() => fileInputRef.current?.click()} 
            disabled={fotos.length >= 5} 
            className="w-14 h-14 bg-blue-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center hover:bg-blue-700 transition"
          >
            <Upload size={24} className="text-white" />
          </button>
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Fotos capturadas ({fotos.length}/5)</span>
        </div>
        <div className="flex gap-2 min-h-[88px] overflow-x-auto pb-2 items-center">
          {fotos.map((f, i) => (
            <div key={i} className="relative w-20 h-20 shrink-0">
              <img src={f} className="w-full h-full object-cover rounded-lg border border-gray-200" alt={`Captura ${i + 1}`} />
              <button 
                onClick={() => quitarFoto(i)} 
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:scale-110 transition"
              >
                <X size={14} />
              </button>
            </div>
          ))}
          {fotos.length < 5 && (
            <div className="w-20 h-20 shrink-0 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400">
              <Plus size={24} />
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 flex justify-between gap-3 border-t">
        <button onClick={onBack} className="w-full py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition">
          Atrás
        </button>
        <button 
          onClick={onNext} 
          disabled={fotos.length === 0}
          className="w-full py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition shadow-lg shadow-green-200 disabled:opacity-50"
        >
          {fotos.length > 0 ? "Analizar con IA" : "Añade fotos"}
        </button>
      </div>
    </div>
  )
}
