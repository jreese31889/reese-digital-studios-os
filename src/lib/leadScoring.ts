import { Lead } from '../types';

export const calculateLeadScore = (lead: Lead): number => {
  let score = 50; // Base score

  // 1. Data Completeness (+15 max)
  if (lead.email) score += 5;
  if (lead.phone && lead.phone !== 'Pending research') score += 5;
  if (lead.website && lead.website !== 'not available') score += 5;

  // 2. Stage Multiplier (+25 max)
  const stageBoosts: Record<string, number> = {
    'New': 5,
    'Contacted': 10,
    'Follow-Up': 15,
    'Demo Scheduled': 25,
    'Qualified': 30,
    'Offer Sent': 40,
    'Won': 50,
    'Lost': -50
  };
  score += stageBoosts[lead.stage] || 0;

  // 3. Engagement Recency (+15 max)
  const now = Date.now();
  const lastContact = lead.lastContactDate || lead.createdAt;
  const daysSinceContact = (now - lastContact) / (1000 * 60 * 60 * 24);

  if (daysSinceContact < 2) score += 15;
  else if (daysSinceContact < 5) score += 10;
  else if (daysSinceContact < 10) score += 5;
  else if (daysSinceContact > 20) score -= 20;

  // 4. Source Quality (+10 max)
  if (lead.leadSource === 'booking') score += 15;
  if (lead.leadSource === 'contact') score += 10;
  if (lead.leadSource === 'pricing') score += 10;

  // Clamp 0-100
  return Math.min(100, Math.max(0, score));
};

export const getLeadScoreCategory = (score: number): 'Hot' | 'Warm' | 'Cold' | 'Dead' => {
  if (score >= 80) return 'Hot';
  if (score >= 40) return 'Warm';
  if (score >= 15) return 'Cold';
  return 'Dead';
};

export const estimateLeadValue = (lead: Lead): number => {
  // Estimated LTV for RDS services (Roofing Niche)
  // Base values:
  // Growth OS: $4,500/mo
  // Lead Injection: $2,500/mo
  // Basic OS: $1,500/mo
  
  const budgetMultiplier = lead.budgetRange === 'high' ? 1.5 : lead.budgetRange === 'low' ? 0.8 : 1;
  const serviceBase = lead.serviceInterest?.toLowerCase().includes('growth') ? 4500 : 
                     lead.serviceInterest?.toLowerCase().includes('lead') ? 2500 : 1500;
  
  return serviceBase * budgetMultiplier;
};
