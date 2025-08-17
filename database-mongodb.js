// Esquema de MongoDB para WhatsApp Bot + CRM + Usuarios
// Usar Mongoose para modelado de datos

import mongoose from 'mongoose'

// ========================================
// CONEXIÓN A MONGODB
// ========================================

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/whatsapp-bot-crm', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log(`✅ MongoDB conectado: ${conn.connection.host}`)
  } catch (error) {
    console.error('❌ Error conectando MongoDB:', error)
    process.exit(1)
  }
}

// ========================================
// ESQUEMAS DE USUARIOS Y AUTENTICACIÓN
// ========================================

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['super_admin', 'admin', 'manager', 'agent', 'viewer'],
    default: 'agent'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  permissions: [{
    type: String,
    enum: [
      'manage_users', 'manage_roles', 'manage_bot', 'view_bot_status',
      'manage_messages', 'manage_leads', 'manage_customers',
      'manage_opportunities', 'view_analytics', 'manage_settings',
      'view_logs', 'export_data'
    ]
  }]
}, {
  timestamps: true
})

const userSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    type: String,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
})

// ========================================
// ESQUEMAS DEL BOT DE WHATSAPP
// ========================================

const botSessionSchema = new mongoose.Schema({
  sessionData: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  status: {
    type: String,
    enum: ['offline', 'connecting', 'qr_ready', 'connected', 'error'],
    default: 'offline'
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

const botMessageSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BotSession'
  },
  messageType: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  keywords: [String],
  isActive: {
    type: Boolean,
    default: true
  },
  delayMs: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
})

const botConversationSchema = new mongoose.Schema({
  whatsappNumber: {
    type: String,
    required: true,
    unique: true
  },
  customerName: String,
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

const botMessageLogSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BotConversation',
    required: true
  },
  messageType: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  direction: {
    type: String,
    enum: ['inbound', 'outbound'],
    required: true
  }
}, {
  timestamps: true
})

// ========================================
// ESQUEMAS DEL CRM
// ========================================

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  industry: {
    type: String,
    enum: ['technology', 'healthcare', 'finance', 'education', 'retail', 'manufacturing', 'real_estate', 'consulting', 'other']
  },
  companySize: {
    type: String,
    enum: ['startup', 'small', 'medium', 'large', 'enterprise']
  },
  website: String,
  phone: String,
  email: String,
  address: String,
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
})

const contactSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: String,
  phone: String,
  whatsapp: String,
  position: String,
  isPrimary: {
    type: Boolean,
    default: false
  },
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
})

const leadSchema = new mongoose.Schema({
  contactId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact',
    required: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'qualified', 'proposal_sent', 'negotiation', 'won', 'lost', 'archived'],
    default: 'new'
  },
  source: {
    type: String,
    enum: ['website', 'referral', 'social_media', 'email_campaign', 'whatsapp', 'phone_call', 'event', 'partner', 'other'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  estimatedValue: {
    type: Number,
    min: 0
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
})

const customerSchema = new mongoose.Schema({
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead'
  },
  contactId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact',
    required: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  status: {
    type: String,
    enum: ['prospect', 'active', 'inactive', 'churned', 'vip'],
    default: 'prospect'
  },
  customerSince: Date,
  totalRevenue: {
    type: Number,
    default: 0,
    min: 0
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
})

const opportunitySchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  status: {
    type: String,
    enum: ['identified', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'],
    default: 'identified'
  },
  estimatedValue: {
    type: Number,
    required: true,
    min: 0
  },
  probability: {
    type: Number,
    min: 0,
    max: 100
  },
  expectedCloseDate: Date,
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
})

const interactionSchema = new mongoose.Schema({
  contactId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact'
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer'
  },
  opportunityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity'
  },
  type: {
    type: String,
    enum: ['call', 'email', 'whatsapp', 'meeting', 'demo', 'proposal'],
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled', 'rescheduled'],
    default: 'scheduled'
  },
  subject: String,
  description: String,
  scheduledAt: Date,
  durationMinutes: Number,
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
})

// ========================================
// ESQUEMAS DE SEGUIMIENTO Y ACTIVIDADES
// ========================================

const activitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  entityType: {
    type: String,
    enum: ['lead', 'customer', 'opportunity', 'interaction'],
    required: true
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  action: {
    type: String,
    required: true
  },
  description: String,
  metadata: mongoose.Schema.Types.Mixed
}, {
  timestamps: true
})

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  dueDate: Date,
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  entityType: String,
  entityId: mongoose.Schema.Types.ObjectId,
  notes: String
}, {
  timestamps: true
})

// ========================================
// CREAR MODELOS
// ========================================

export const User = mongoose.model('User', userSchema)
export const UserSession = mongoose.model('UserSession', userSessionSchema)
export const BotSession = mongoose.model('BotSession', botSessionSchema)
export const BotMessage = mongoose.model('BotMessage', botMessageSchema)
export const BotConversation = mongoose.model('BotConversation', botConversationSchema)
export const BotMessageLog = mongoose.model('BotMessageLog', botMessageLogSchema)
export const Company = mongoose.model('Company', companySchema)
export const Contact = mongoose.model('Contact', contactSchema)
export const Lead = mongoose.model('Lead', leadSchema)
export const Customer = mongoose.model('Customer', customerSchema)
export const Opportunity = mongoose.model('Opportunity', opportunitySchema)
export const Interaction = mongoose.model('Interaction', interactionSchema)
export const Activity = mongoose.model('Activity', activitySchema)
export const Task = mongoose.model('Task', taskSchema)

// ========================================
// FUNCIONES DE INICIALIZACIÓN
// ========================================

export const initializeDatabase = async () => {
  try {
    // Crear usuario admin por defecto si no existe
    const adminExists = await User.findOne({ email: 'admin@company.com' })
    if (!adminExists) {
      const adminUser = new User({
        email: 'admin@company.com',
        passwordHash: '$2b$10$default_hash_here', // Cambiar en producción
        firstName: 'Super',
        lastName: 'Admin',
        role: 'super_admin',
        permissions: ['*']
      })
      await adminUser.save()
      console.log('✅ Usuario admin creado por defecto')
    }

    console.log('✅ Base de datos MongoDB inicializada correctamente')
  } catch (error) {
    console.error('❌ Error inicializando base de datos:', error)
  }
}

export { connectDB }
