import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import MessageEditor from './pages/MessageEditor'
import BotStatus from './pages/BotStatus'
import Settings from './pages/Settings'
import Leads from './pages/Leads'

function App() {
  // Por ahora usamos un rol por defecto, luego se conectará con autenticación
  const userRole = 'admin' // Cambiar según el usuario logueado

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar userRole={userRole} />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/messages" element={<MessageEditor />} />
          <Route path="/bot" element={<BotStatus />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
