import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  complaintId: { 
    type: String, 
    unique: true 
  },
  title: { 
    type: String, 
    required: [true, 'Title is required'],
    trim: true 
  },
  description: { 
    type: String, 
    required: [true, 'Description is required'],
    trim: true 
  },
  
  department: { 
    type: String, 
    enum: {
      values: ['road', 'water', 'electricity', 'garbage', 'infrastructure', 'education'],
      message: '{VALUE} is not a valid department'
    },
    required: [true, 'Department is required']
  },
  
  status: { 
    type: String, 
    enum: ['reported', 'acknowledged', 'in-progress', 'almost-resolved', 'resolved', 'completed'],
    default: 'reported'
  },
  
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  progress: { 
    type: Number, 
    default: 0, 
    min: 0, 
    max: 100 
  },
  
  location: {
    area: { type: String },
    city: { type: String, default: 'Navi Mumbai' },
    address: { type: String, required: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  
  images: [{
    url: { type: String },
    publicId: { type: String }
  }],
  
  reportedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  assignedTo: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
  statusHistory: [{
    status: { type: String },
    date: { type: Date, default: Date.now },
    note: { type: String },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  
  expectedResolutionDate: { 
    type: Date 
  },
  
  actualResolutionDate: { 
    type: Date 
  },
  
  citizenFeedback: {
    rating: { 
      type: Number, 
      min: 1, 
      max: 5 
    },
    comment: { 
      type: String 
    },
    givenAt: { 
      type: Date 
    }
  }
}, {
  timestamps: true
});

complaintSchema.pre('save', async function(next) {
  if (!this.complaintId) {
    // Use a retry loop to handle the rare duplicate race
    let attempts = 0;
    while (attempts < 5) {
      try {
        const count = await mongoose.model('Complaint').countDocuments();
        const prefix = this.department.substring(0, 2).toUpperCase();
        this.complaintId = `${prefix}${String(count + 1).padStart(4, '0')}`;
        break;
      } catch (err) {
        if (err.code === 11000) { attempts++; continue; }
        return next(err);
      }
    }
  }
  next();
});
// Index for faster queries
complaintSchema.index({ department: 1, status: 1 });
complaintSchema.index({ reportedBy: 1 });
complaintSchema.index({ complaintId: 1 });

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;