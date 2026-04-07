import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'

import Login from './pages/Login'
import MisPartes from './pages/MisPartes'
import NuevoParte from './pages/NuevoParte'
import DetalleParte from './pages/DetalleParte'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/auth" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans max-w-md mx-auto relative shadow-2xl overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/auth" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><MisPartes /></ProtectedRoute>} />
            <Route path="/nuevo" element={<ProtectedRoute><NuevoParte /></ProtectedRoute>} />
            <Route path="/parte/:id" element={<ProtectedRoute><DetalleParte /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
