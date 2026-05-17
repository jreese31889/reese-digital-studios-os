export * from './agents';

export type LeadStage = 'New' | 'Contacted' | 'Follow-Up' | 'Demo Scheduled' | 'Qualified' | 'Offer Sent' | 'Won' | 'Lost';
export type LeadStatus = 'active' | 'archived' | 'trash';
export type LeadSource = 'homepage' | 'booking' | 'contact' | 'pricing' | 'facebook' | 'linkedin' | 'manual';
export type OutreachType = 'Email' | 'SMS' | 'Facebook' | 'Instagram' | 'Call';
export type OutreachStatus = 'Sent' | 'Delivered' | 'Replied' | 'No Response' | 'Failed';
export type OnboardingStatus = 'Pending' | 'In Progress' | 'Waiting on Client' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TaskStatus = 'Todo' | 'In Progress' | 'Waiting' | 'Completed';

export interface Lead {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  city: string;
  website?: string;
  serviceInterest: string;
  message: string;
  leadSource: LeadSource | string;
  status: LeadStatus;
  stage: LeadStage;
  notes: string[];
  tags: string[];
  followUpDate: number;
  lastContactDate?: number;
  nextFollowUpDate?: number;
  followUpStatus?: 'Upcoming' | 'Due Today' | 'Overdue';
  followUpCount: number;
  leadScore: number;
  leadValue: number;
  lastInteractionNotes?: string;
  marketing?: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_content?: string;
    utm_term?: string;
    referrer?: string;
    landing_page?: string;
  };
  assignedTo?: string;
  monthlyLeadGoal?: string;
  budgetRange?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Outreach {
  id: string;
  leadId: string;
  type: OutreachType;
  status: OutreachStatus;
  notes: string;
  date: number;
}

export interface Booking {
  id: string;
  leadId?: string;
  contactName: string;
  businessName: string;
  type: 'Demo' | 'Kickoff' | 'Consultation';
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'No Show';
  dateTime: number;
  notes?: string;
  createdAt: number;
}

export interface Client {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  plan: string;
  status: 'Active' | 'Paused' | 'Past Due' | 'Cancelled';
  onboardingStatus: OnboardingStatus;
  onboardingProgress?: Record<string, boolean>;
  notes: string;
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  linkedId?: string;
  linkedType: 'Lead' | 'Client' | 'System';
  dueDate?: number;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: number;
}

export interface Activity {
  id: string;
  type: string;
  title: string;
  description: string;
  linkedId?: string;
  timestamp: number;
}

export interface AIRequest {
  id: string;
  agentId: 'CEO' | 'LEAD_FINDER' | 'OUTREACH' | 'FOLLOW_UP';
  type: string;
  priority: 'low' | 'medium' | 'high';
  title: string;
  prompt: string;
  status: 'New' | 'In Review' | 'Routed' | 'Draft Ready' | 'Needs Human Review' | 'Completed' | 'Blocked';
  context?: any;
  response?: any;
  createdAt: number;
  updatedAt: number;
}

export interface SystemSetting {
  agencyName: string;
  founderName: string;
  contactEmail: string;
  updatedAt: number;
}
