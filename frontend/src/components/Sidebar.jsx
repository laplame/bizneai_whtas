import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  Home, 
  MessageSquare, 
  Bot,
  History,
  Mic,
  Image,
  FileText,
  Users,
  Zap,
  Brain
} from 'lucide-react'

const Sidebar = ({ userRole = 'admin' }) => {
  // Navegación simplificada
  const navItems = [
    { 
      path: '/', 
      icon: Home, 
      label: 'Dashboard'
    },
    { 
      path: '/bot', 
      icon: Bot, 
      label: 'Estado del Bot'
    },
    { 
      path: '/messages', 
      icon: MessageSquare, 
      label: 'Editor de Mensajes'
    },
    { 
      path: '/auto-responses', 
      icon: Zap, 
      label: 'Respuestas Automáticas'
    },
    { 
      path: '/history', 
      icon: History, 
      label: 'Historial de Mensajes'
    },
    { 
      path: '/analyzer', 
      icon: Brain, 
      label: 'Analizador IA'
    },
    { 
      path: '/chats', 
      icon: Users, 
      label: 'Chats Activos'
    }
  ]

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200">
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">WhatsApp Bot</h1>
            <p className="text-sm text-gray-500">Panel de Control</p>
          </div>
        </div>

        {/* Información del usuario */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">U</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Usuario Actual</p>
              <p className="text-xs text-gray-500 capitalize">{userRole.replace('_', ' ')}</p>
            </div>
          </div>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-green-50 text-green-700 border-r-2 border-green-500'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Tipos de mensajes */}
        <div className="mt-8">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
            Tipos de Mensajes
          </h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-3 px-3 py-2 text-sm text-gray-600">
              <Mic className="w-4 h-4 text-blue-500" />
              <span>Audio</span>
            </div>
            <div className="flex items-center space-x-3 px-3 py-2 text-sm text-gray-600">
              <MessageSquare className="w-4 h-4 text-green-500" />
              <span>Texto</span>
            </div>
            <div className="flex items-center space-x-3 px-3 py-2 text-sm text-gray-600">
              <Image className="w-4 h-4 text-purple-500" />
              <span>Imágenes</span>
            </div>
            <div className="flex items-center space-x-3 px-3 py-2 text-sm text-gray-600">
              <FileText className="w-4 h-4 text-orange-500" />
              <span>Archivos</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Bot Conectado</span>
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Rol: <span className="font-medium capitalize">{userRole.replace('_', ' ')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
