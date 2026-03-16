import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true 
  },
  
  message: { 
    type: String, 
    required: true 
  },
  
  targetAudience: { 
    type: String, 
    enum: ['all', 'citizens', 'authorities', 'specific_department'],
    default: 'all' 
  },
  
  department: { 
    type: String,
    enum: ['road', 'water', 'electricity', 'garbage', 'infrastructure', 'education', null],
    default: null
  },
  
  priority: { 
    type: String, 
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal' 
  },
  
  status: { 
    type: String, 
    enum: ['draft', 'active', 'archived'],
    default: 'active' 
  },
  
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  expiresAt: { 
    type: Date 
  },
  
  image: { 
    url: String, 
    publicId: String 
  } // Optional announcement image
}, {
  timestamps: true
});

// Index for active announcements
announcementSchema.index({ status: 1, targetAudience: 1 });
announcementSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;