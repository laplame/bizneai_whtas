import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Phone, 
  Mail, 
  MessageSquare,
  Target,
  User,
  Building,
  Calendar,
  DollarSign
} from 'lucide-react'
import { LEAD_STATUS, LEAD_SOURCE, PRIORITY, INDUSTRY } from '../types/crm'

const Leads = () => {
  const [leads, setLeads] = useState([])
  const [filteredLeads, setFilteredLeads] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [showNewLeadForm, setShowNewLeadForm] = useState(false)
  const [selectedLead, setSelectedLead] = useState(null)

  // Datos de ejemplo
  useEffect(() => {
    const mockLeads = [
      {
        id: 1,
        contact: {
          firstName: 'Juan',
          lastName: 'Pérez',
          email: 'juan.perez@empresa.com',
          phone: '+34 600 123 456',
          whatsapp: '+34 600 123 456'
        },
        company: {
          name: 'Tech Solutions S.L.',
          industry: 'technology',
          size: 'medium'
        },
        status: 'new',
        source: 'website',
        priority: 'high',
        estimatedValue: 25000,
        assignedTo: 'María García',
        createdAt: '2024-01-15',
        lastContact: '2024-01-20'
      },
      {
        id: 2,
        contact: {
          firstName: 'Ana',
          lastName: 'Martínez',
          email: 'ana.martinez@consultoria.com',
          phone: '+34 600 789 012',
          whatsapp: '+34 600 789 012'
        },
        company: {
          name: 'Consultoría Digital',
          industry: 'consulting',
          size: 'small'
        },
        status: 'contacted',
        source: 'referral',
        priority: 'medium',
        estimatedValue: 15000,
        assignedTo: 'Carlos López',
        createdAt: '2024-01-10',
        lastContact: '2024-01-18'
      }
    ]
    setLeads(mockLeads)
    setFilteredLeads(mockLeads)
  }, [])

  // Filtros
  useEffect(() => {
    let filtered = leads

    if (searchTerm) {
      filtered = filtered.filter(lead => 
        lead.contact.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.contact.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.company.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(lead => lead.status === statusFilter)
    }

    if (sourceFilter !== 'all') {
      filtered = filtered.filter(lead => lead.source === sourceFilter)
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(lead => lead.priority === priorityFilter)
    }

    setFilteredLeads(filtered)
  }, [leads, searchTerm, statusFilter, sourceFilter, priorityFilter])

  const getStatusColor = (status) => {
    const colors = {
      new: 'bg-blue-100 text-blue-800',
      contacted: 'bg-yellow-100 text-yellow-800',
      qualified: 'bg-green-100 text-green-800',
      proposal_sent: 'bg-purple-100 text-purple-800',
      negotiation: 'bg-orange-100 text-orange-800',
      won: 'bg-green-100 text-green-800',
      lost: 'bg-red-100 text-red-800',
      archived: 'bg-gray-100 text-gray-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    }
    return colors[priority] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status) => {
    const labels = {
      new: 'Nuevo',
      contacted: 'Contactado',
      qualified: 'Calificado',
      proposal_sent: 'Propuesta Enviada',
      negotiation: 'Negociación',
      won: 'Ganado',
      lost: 'Perdido',
      archived: 'Archivado'
    }
    return labels[status] || status
  }

  const getSourceLabel = (source) => {
    const labels = {
      website: 'Sitio Web',
      referral: 'Referido',
      social_media: 'Redes Sociales',
      email_campaign: 'Campaña Email',
      whatsapp: 'WhatsApp',
      phone_call: 'Llamada',
      event: 'Evento',
      partner: 'Socio',
      other: 'Otro'
    }
    return labels[source] || source
  }

  const getPriorityLabel = (priority) => {
    const labels = {
      low: 'Baja',
      medium: 'Media',
      high: 'Alta',
      urgent: 'Urgente'
    }
    return labels[priority] || priority
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Leads</h1>
            <p className="text-gray-600">Administra y sigue tus leads de ventas</p>
          </div>
          <button
            onClick={() => setShowNewLeadForm(true)}
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Nuevo Lead</span>
          </button>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar leads..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">Todos los Estados</option>
              {Object.entries(LEAD_STATUS).map(([key, value]) => (
                <option key={key} value={value}>{getStatusLabel(value)}</option>
              ))}
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">Todas las Fuentes</option>
              {Object.entries(LEAD_SOURCE).map(([key, value]) => (
                <option key={key} value={value}>{getSourceLabel(value)}</option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">Todas las Prioridades</option>
              {Object.entries(PRIORITY).map(([key, value]) => (
                <option key={key} value={value}>{getPriorityLabel(value)}</option>
              ))}
            </select>

            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2">
              <Filter className="w-4 h-4" />
              <span>Filtros</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lista de leads */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Leads ({filteredLeads.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Empresa
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fuente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prioridad
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor Estimado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Asignado a
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Último Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {lead.contact.firstName} {lead.contact.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{lead.contact.email}</div>
                        <div className="flex space-x-2 mt-1">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{lead.contact.phone}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Building className="w-4 h-4 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {lead.company.name}
                        </div>
                        <div className="text-sm text-gray-500 capitalize">
                          {lead.company.industry}
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(lead.status)}`}>
                      {getStatusLabel(lead.status)}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {getSourceLabel(lead.source)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(lead.priority)}`}>
                      {getPriorityLabel(lead.priority)}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 text-green-500 mr-1" />
                      <span className="text-sm font-medium text-gray-900">
                        {lead.estimatedValue?.toLocaleString('es-ES')} €
                      </span>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {lead.assignedTo}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">{lead.lastContact}</span>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Ver detalles"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="text-green-600 hover:text-green-900"
                        title="Editar"
                      >
                        <Target className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="text-gray-600 hover:text-gray-900"
                        title="Más opciones"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Formulario de nuevo lead (modal) */}
      {showNewLeadForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Nuevo Lead</h2>
            {/* Aquí iría el formulario completo */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowNewLeadForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
                Crear Lead
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Leads
