import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Lead, LeadSource } from '../types';
import { logActivity, ActivityType } from './activityUtils';

export const createLead = async (leadData: Partial<Lead>) => {
  const now = Date.now();
  // Default to 2 days from now for follow-up
  const followUpDate = now + (2 * 24 * 60 * 60 * 1000);

  const finalLeadData = {
    fullName: leadData.fullName || 'Anonymous',
    companyName: leadData.companyName || 'Not Specified',
    email: leadData.email || '',
    phone: leadData.phone || '',
    city: leadData.city || '',
    website: leadData.website || '',
    serviceInterest: leadData.serviceInterest || 'General Inquiry',
    message: leadData.message || '',
    leadSource: leadData.leadSource || 'homepage',
    status: 'active' as const,
    stage: 'New' as const,
    notes: leadData.notes || [],
    tags: leadData.tags || [],
    followUpDate: leadData.followUpDate || followUpDate,
    nextFollowUpDate: leadData.followUpDate || followUpDate,
    followUpCount: 0,
    monthlyLeadGoal: leadData.monthlyLeadGoal || '',
    budgetRange: leadData.budgetRange || '',
    createdAt: now,
    updatedAt: now,
    serverTimestamp: serverTimestamp()
  };

  try {
    const docRef = await addDoc(collection(db, 'leads'), finalLeadData);
    
    // Log initial activity
    await logActivity(
      ActivityType.LEAD_CREATED,
      'New Lead Captured',
      `Lead received via ${finalLeadData.leadSource}. Priority follow-up initialized.`,
      docRef.id
    );

    return docRef.id;
  } catch (error) {
    console.error('Error creating lead:', error);
    throw error;
  }
};

export const updateLeadStage = async (leadId: string, oldStage: string, newStage: string) => {
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      stage: newStage,
      updatedAt: Date.now()
    });

    await logActivity(
      ActivityType.STAGE_CHANGED,
      'Pipeline Progression',
      `Lead moved from ${oldStage} to ${newStage}`,
      leadId
    );
  } catch (error) {
    console.error('Error updating lead stage:', error);
    throw error;
  }
};

export const markLeadAsContacted = async (leadId: string, currentFollowUpCount: number) => {
  const now = Date.now();
  // Next follow-up is 3 days after contact by default
  const nextFollowUp = now + (3 * 24 * 60 * 60 * 1000);

  try {
    await updateDoc(doc(db, 'leads', leadId), {
      lastContactDate: now,
      followUpDate: nextFollowUp,
      nextFollowUpDate: nextFollowUp,
      followUpCount: currentFollowUpCount + 1,
      updatedAt: now
    });

    await logActivity(
      ActivityType.OUTREACH,
      'Lead Contacted',
      `Successfully reached out to lead. Protocol updated for next sequence.`,
      leadId
    );
  } catch (error) {
    console.error('Error marking lead as contacted:', error);
    throw error;
  }
};

export const rescheduleFollowUp = async (leadId: string, newDate: number) => {
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      followUpDate: newDate,
      nextFollowUpDate: newDate,
      updatedAt: Date.now()
    });

    await logActivity(
      ActivityType.STAGE_CHANGED,
      'Follow-Up Rescheduled',
      `Contact window recalibrated for strategic alignment.`,
      leadId
    );
  } catch (error) {
    console.error('Error rescheduling follow-up:', error);
    throw error;
  }
};
