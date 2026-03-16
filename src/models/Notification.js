import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true 
  },
  
  type: { 
    type: String, 
    enum: ['new_complaint', 'status_update', 'priority_alert', 'announcement', 'assignment'],
    required: true 
  },
  
  title: { 
    type: String, 
    required: true 
  },
  
  message: { 
    type: String, 
    required: true 
  },
  
  complaintId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Complaint' 
  },
  
  read: { 
    type: Boolean, 
    default: false 
  },
  
  priority: { 
    type: String, 
    enum: ['low', 'normal', 'high', 'urgent'], 
    default: 'normal' 
  },
  
  actionUrl: { 
    type: String 
  },
  
  expiresAt: { 
    type: Date 
  }
}, {
  timestamps: true
});

// Auto-delete old notifications (older than 30 days)
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;