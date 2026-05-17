import mongoose, { Schema, Document } from 'mongoose';

export interface IClient extends Document {
  name: string;
  domain?: string; // For white-labeling (e.g., leads.roofingcompany.com)
  settings: {
    branding: {
      logoUrl: string;
      primaryColor: string;
    };
    emailTemplates: {
      welcome: string;
      appointmentConfirmation: string;
    };
  };
  subscription: {
    plan: 'starter' | 'growth' | 'enterprise';
    status: 'active' | 'past_due' | 'canceled';
    renewalDate: Date;
  };
  users: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  domain: { type: String, unique: true, sparse: true }, // Sparse index allows nulls
  
  settings: {
    branding: {
      logoUrl: String,
      primaryColor: { type: String, default: '#000000' }
    },
    emailTemplates: {
      welcome: String,
      appointmentConfirmation: String
    }
  },

  subscription: {
    plan: { type: String, enum: ['starter', 'growth', 'enterprise'], default: 'starter' },
    status: { type: String, enum: ['active', 'past_due', 'canceled'], default: 'active' },
    renewalDate: Date
  },

  users: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

export default mongoose.models.Client || mongoose.model<IClient>('Client', ClientSchema);
