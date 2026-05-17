import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export enum ActivityType {
  LEAD_CREATED = 'Lead Created',
  STAGE_CHANGED = 'Stage Changed',
  WON = 'Won',
  OUTREACH = 'Outreach',
  BOOKING = 'Booking',
  TASK = 'Task',
  NOTE_ADDED = 'Note Added'
}

export const logActivity = async (type: ActivityType, title: string, description: string, relatedId?: string) => {
  try {
    await addDoc(collection(db, 'activities'), {
      type,
      title,
      description,
      relatedId,
      timestamp: Date.now(),
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};
