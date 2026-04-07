import { create } from 'zustand'

export const useStore = create((set) => ({
  // Datos del Parte en curso
  nuevoParte: {
    formulario: null, // { descripcion, direccion, fecha_incidente }
    fotos: [], // base64 strings
    resultadoIA: null // { tipo_objeto, tipo_dano, severidad, descripcion_ia }
  },
  
  setFormulario: (form) => set((state) => ({
    nuevoParte: { ...state.nuevoParte, formulario: form }
  })),
  
  agregarFoto: (base64) => set((state) => ({
    nuevoParte: { ...state.nuevoParte, fotos: [...state.nuevoParte.fotos, base64] }
  })),

  quitarFoto: (index) => set((state) => ({
    nuevoParte: { 
      ...state.nuevoParte, 
      fotos: state.nuevoParte.fotos.filter((_, i) => i !== index) 
    }
  })),
  
  setResultadoIA: (resultado) => set((state) => ({
    nuevoParte: { ...state.nuevoParte, resultadoIA: resultado }
  })),
  
  resetNuevoParte: () => set({
    nuevoParte: { formulario: null, fotos: [], resultadoIA: null }
  })
}))
