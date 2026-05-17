import mongoose, { Schema, Document } from 'mongoose';

export interface ILead extends Document {
  tenantId: mongoose.Types.ObjectId; // Critical for multi-tenancy (10+ clients)
  status: 'new' | 'contacted' | 'appointment_set' | 'proposal_sent' | 'won' | 'lost';
  source: string; // e.g., 'facebook_ads', 'referral', 'door_knocking'
  
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: {
      street: string;
      city: string;
      state: string;
      zip: string;
      location?: { // GeoJSON for map-based routing (crucial for roofing crews)
        type: string;
        coordinates: number[];
      };
    };
  };

  propertyDetails: {
    roofAge?: number;
    roofType?: 'shingle' | 'metal' | 'tile' | 'flat';
    insuranceClaim?: boolean;
    notes?: string;
  };

  // Audit trail for compliance and sales tracking
  history: Array<{
    action: string;
    timestamp: Date;
    userId: mongoose.Types.ObjectId;
    note?: string;
  }>;

  assignedTo?: mongoose.Types.ObjectId; // Sales rep assignment
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema: Schema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: 'Client', required: true, index: true }, 
  // Index on tenantId is MANDATORY for performance as you scale to 10+ clients
  
  status: { 
    type: String, 
    enum: ['new', 'contacted', 'appointment_set', 'proposal_sent', 'won', 'lost'],
    default: 'new',
    index: true // Index for filtering leads by status
  },
  source: { type: String, index: true },

  customer: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, required: true }, // Consider indexing if searching by phone
    address: {
      street: String,
      city: String,
      state: String,
      zip: String,
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], index: '2dsphere' } // Geospatial index for "leads near me"
      }
    }
  },

  propertyDetails: {
    roofAge: Number,
    roofType: String,
    insuranceClaim: Boolean,
    notes: String
  },

  history: [{
    action: String,
    timestamp: { type: Date, default: Date.now },
    userId: Schema.Types.ObjectId,
    note: String
  }],

  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', index: true },
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index for common dashboard queries: "Show me new leads for this tenant"
LeadSchema.index({ tenantId: 1, status: 1, createdAt: -1 });

export default mongoose.models.Lead || mongoose.model<ILead>('Lead', LeadSchema);
