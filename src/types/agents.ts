export type AgentType = 'CEO' | 'LEAD_FINDER' | 'OUTREACH' | 'FOLLOW_UP';

export interface AgentResponse {
  summary: string;
  structuredOutput: any;
  nextAction: string;
  crmUpdateSuggestion: string;
  followUpSuggestion: string;
}

export interface CEOOutput extends AgentResponse {
  priorityLeads: Array<{
    id: string;
    companyName: string;
    reason: string;
  }>;
  dailyTasks: string[];
  bottlenecks: string[];
  assignments: {
    leadFinder: string[];
    outreach: string[];
    followUp: string[];
  };
}

export interface LeadFinderOutput extends AgentResponse {
  suggestedLeads: Array<{
    companyName: string;
    website?: string;
    city: string;
    industry: string;
    size: 'small' | 'medium' | 'large';
    reachoutPriority: 'High' | 'Medium' | 'Low';
    notes: string;
  }>;
}

export interface OutreachOutput extends AgentResponse {
  subjectLine?: string;
  mainMessage: string;
  personalization: string;
  cta: string;
  shortVersion: string;
}

export interface FollowUpOutput extends AgentResponse {
  message: string;
  timing: string;
  riskLevel: 'Hot' | 'Warm' | 'Cold' | 'Dead';
}
