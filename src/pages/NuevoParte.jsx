import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useStore } from '../store'
import { useAnalysis } from '../hooks/useAnalysis'
import { usePartes } from '../hooks/usePartes'

import FormularioReducido from '../components/FormularioReducido'
import CamaraCaptura from '../components/CamaraCaptura'
import ResultadoIA from '../components/ResultadoIA'

export default function NuevoParte() {
  const [step, setStep] = useState(1) // 1: Form, 2: Camera, 3: IA Result / Confirm
  const { nuevoParte, setFormulario, resetNuevoParte } = useStore()
  const { analyzeImages, loading: analyzing } = useAnalysis()
  const { crearParte, loading: creando } = usePartes()
  const navigate = useNavigate()

  const handleFormSubmit = (data) => {
    setFormulario(data)
    setStep(2)
  }

  const handleAnalyze = async () => {
    if (nuevoParte.fotos.length === 0) return
    const result = await analyzeImages(nuevoParte.fotos)
    if (result) {
      setStep(3)
    }
  }

  const handleFinalSubmit = async (iaData) => {
    const finalData = {
      ...nuevoParte.formulario,
      tipo_objeto: iaData.tipo_objeto,
      tipo_dano: iaData.tipo_dano,
      severidad: iaData.severidad,
      descripcion_ia: iaData.descripcion_ia
    }
    const res = await crearParte(finalData)
    if (res.success) {
      resetNuevoParte()
      navigate(`/parte/${res.part.id}`)
    } else {
      alert('Error: ' + res.error)
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <header className="bg-white border-b px-4 py-4 flex items-center gap-3 sticky top-0 z-10 shadow-sm">
        <button onClick={handleBack} className="p-2 -ml-2 text-gray-400 hover:text-gray-800 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Nuevo Siniestro</h1>
      </header>
      
      <div className="px-5 py-4 flex gap-2">
        {[1, 2, 3].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${step >= i ? 'bg-blue-600' : 'bg-gray-200'}`} />
        ))}
      </div>

      <main className="flex-1 p-5 overflow-y-auto">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          {step === 1 && (
            <>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Detalles del incidente</h2>
              <FormularioReducido 
                defaultValues={nuevoParte.formulario} 
                onSubmit={handleFormSubmit}
              />
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-lg font-bold text-gray-900 mb-1">Evidencia visual</h2>
              <p className="text-sm text-gray-500 mb-4">Toma fotos claras del daño. Nuestra IA las analizará al instante.</p>
              
              {analyzing ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="font-medium text-gray-800">La Inteligencia Artificial está analizando las fotos...</p>
                  <p className="text-xs text-gray-500 mt-2 text-center">Esto solo tomará unos segundos.</p>
                </div>
              ) : (
                <CamaraCaptura 
                  onNext={handleAnalyze} 
                  onBack={() => setStep(1)} 
                />
              )}
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Revisar y Confirmar</h2>
              <ResultadoIA 
                resultadoIA={nuevoParte.resultadoIA} 
                isSubmitting={creando}
                onSubmit={handleFinalSubmit}
                onBack={() => setStep(2)}
              />
            </>
          )}
        </div>
      </main>
    </div>
  )
}
