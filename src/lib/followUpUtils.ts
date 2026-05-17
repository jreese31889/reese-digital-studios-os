import { Lead } from '../types';

export type FollowUpStatus = 'Upcoming' | 'Due Today' | 'Overdue';

export const getFollowUpStatus = (followUpDate: number): FollowUpStatus => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const targetDate = new Date(followUpDate);
  targetDate.setHours(0, 0, 0, 0);

  if (targetDate.getTime() === today.getTime()) {
    return 'Due Today';
  } else if (targetDate.getTime() < today.getTime()) {
    return 'Overdue';
  } else {
    return 'Upcoming';
  }
};

export const getLeadFollowUpStats = (leads: Lead[]) => {
  const now = Date.now();
  const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);

  const stats = {
    dueToday: 0,
    overdue: 0,
    noContact7Days: 0,
    priority: 0 // Leads that are Overdue AND in qualified/proposal stage
  };

  leads.forEach(lead => {
    if (lead.status !== 'active') return;

    const status = getFollowUpStatus(lead.followUpDate);
    if (status === 'Due Today') stats.dueToday++;
    if (status === 'Overdue') stats.overdue++;
    
    const lastContact = lead.lastContactDate || lead.createdAt;
    if (lastContact < sevenDaysAgo) stats.noContact7Days++;

    if (status === 'Overdue' && (lead.stage === 'Qualified' || lead.stage === 'Offer Sent' || lead.stage === 'Follow-Up')) {
      stats.priority++;
    }
  });

  return stats;
};
