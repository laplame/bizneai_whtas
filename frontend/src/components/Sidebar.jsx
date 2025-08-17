import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  Home, 
  MessageSquare, 
  Activity, 
  Settings, 
  Bot,
  Users,
  Building,
  Target,
  BarChart3,
  FileText,
  Shield,
  UserCheck
} from 'lucide-react'
import { hasPermission, USER_PERMISSIONS } from '../types/auth'

const Sidebar = ({ userRole = 'agent' }) => {
  // Navegación basada en roles y permisos
  const getNavItems = () => {
    const baseItems = [
      { 
        path: '/', 
        icon: Home, 
        label: 'Dashboard',
        permission: USER_PERMISSIONS.VIEW_ANALYTICS
      }
    ]

    // Bot de WhatsApp
    if (hasPermission(userRole, USER_PERMISSIONS.VIEW_BOT_STATUS)) {
      baseItems.push(
        { 
          path: '/bot', 
          icon: Bot, 
          label: 'Estado del Bot',
          permission: USER_PERMISSIONS.VIEW_BOT_STATUS
        }
      )
    }

    if (hasPermission(userRole, USER_PERMISSIONS.MANAGE_MESSAGES)) {
      baseItems.push(
        { 
          path: '/messages', 
          icon: MessageSquare, 
          label: 'Editor de Mensajes',
          permission: USER_PERMISSIONS.MANAGE_MESSAGES
        }
      )
    }

    // CRM - Leads
    if (hasPermission(userRole, USER_PERMISSIONS.MANAGE_LEADS)) {
      baseItems.push(
        { 
          path: '/leads', 
          icon: Target, 
          label: 'Leads',
          permission: USER_PERMISSIONS.MANAGE_LEADS
        }
      )
    }

    // CRM - Clientes
    if (hasPermission(userRole, USER_PERMISSIONS.MANAGE_CUSTOMERS)) {
      baseItems.push(
        { 
          path: '/customers', 
          icon: Users, 
          label: 'Clientes',
          permission: USER_PERMISSIONS.MANAGE_CUSTOMERS
        }
      )
    }

    // CRM - Oportunidades
    if (hasPermission(userRole, USER_PERMISSIONS.MANAGE_OPPORTUNITIES)) {
      baseItems.push(
        { 
          path: '/opportunities', 
          icon: Building, 
          label: 'Oportunidades',
          permission: USER_PERMISSIONS.MANAGE_OPPORTUNITIES
        }
      )
    }

    // CRM - Empresas
    if (hasPermission(userRole, USER_PERMISSIONS.MANAGE_CUSTOMERS)) {
      baseItems.push(
        { 
          path: '/companies', 
          icon: Building, 
          label: 'Empresas',
          permission: USER_PERMISSIONS.MANAGE_CUSTOMERS
        }
      )
    }

    // Analíticas
    if (hasPermission(userRole, USER_PERMISSIONS.VIEW_ANALYTICS)) {
      baseItems.push(
        { 
          path: '/analytics', 
          icon: BarChart3, 
          label: 'Analíticas',
          permission: USER_PERMISSIONS.VIEW_ANALYTICS
        }
      )
    }

    // Reportes
    if (hasPermission(userRole, USER_PERMISSIONS.EXPORT_DATA)) {
      baseItems.push(
        { 
          path: '/reports', 
          icon: FileText, 
          label: 'Reportes',
          permission: USER_PERMISSIONS.EXPORT_DATA
        }
      )
    }

    // Gestión de usuarios (solo admin)
    if (hasPermission(userRole, USER_PERMISSIONS.MANAGE_USERS)) {
      baseItems.push(
        { 
          path: '/users', 
          icon: UserCheck, 
          label: 'Usuarios',
          permission: USER_PERMISSIONS.MANAGE_USERS
        }
      )
    }

    // Configuración del sistema
    if (hasPermission(userRole, USER_PERMISSIONS.MANAGE_SETTINGS)) {
      baseItems.push(
        { 
          path: '/settings', 
          icon: Settings, 
          label: 'Configuración',
          permission: USER_PERMISSIONS.MANAGE_SETTINGS
        }
      )
    }

    return baseItems.filter(item => hasPermission(userRole, item.permission))
  }

  const navItems = getNavItems()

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
              <UserCheck className="w-4 h-4 text-white" />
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
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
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
