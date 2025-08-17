// Estados del CRM
export const LEAD_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  QUALIFIED: 'qualified',
  PROPOSAL_SENT: 'proposal_sent',
  NEGOTIATION: 'negotiation',
  WON: 'won',
  LOST: 'lost',
  ARCHIVED: 'archived'
}

export const CUSTOMER_STATUS = {
  PROSPECT: 'prospect',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  CHURNED: 'churned',
  VIP: 'vip'
}

export const OPPORTUNITY_STATUS = {
  IDENTIFIED: 'identified',
  QUALIFIED: 'qualified',
  PROPOSAL: 'proposal',
  NEGOTIATION: 'negotiation',
  CLOSED_WON: 'closed_won',
  CLOSED_LOST: 'closed_lost'
}

export const INTERACTION_TYPE = {
  CALL: 'call',
  EMAIL: 'email',
  WHATSAPP: 'whatsapp',
  MEETING: 'meeting',
  DEMO: 'demo',
  PROPOSAL: 'proposal'
}

export const INTERACTION_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  RESCHEDULED: 'rescheduled'
}

// Prioridades
export const PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
}

// Fuentes de lead
export const LEAD_SOURCE = {
  WEBSITE: 'website',
  REFERRAL: 'referral',
  SOCIAL_MEDIA: 'social_media',
  EMAIL_CAMPAIGN: 'email_campaign',
  WHATSAPP: 'whatsapp',
  PHONE_CALL: 'phone_call',
  EVENT: 'event',
  PARTNER: 'partner',
  OTHER: 'other'
}

// Industrias
export const INDUSTRY = {
  TECHNOLOGY: 'technology',
  HEALTHCARE: 'healthcare',
  FINANCE: 'finance',
  EDUCATION: 'education',
  RETAIL: 'retail',
  MANUFACTURING: 'manufacturing',
  REAL_ESTATE: 'real_estate',
  CONSULTING: 'consulting',
  OTHER: 'other'
}

// Tamaños de empresa
export const COMPANY_SIZE = {
  STARTUP: 'startup',
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
  ENTERPRISE: 'enterprise'
}
