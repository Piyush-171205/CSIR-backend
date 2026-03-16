import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
  name: { 
    type: String 
  }, // For anonymous feedback
  
  email: { 
    type: String 
  }, // Optional contact email
  
  type: { 
    type: String, 
    enum: ['app', 'department'],
    required: true 
  },
  
  department: { 
    type: String,
    enum: ['road', 'water', 'electricity', 'garbage', 'infrastructure', 'education', null],
    default: null
  },
  
  rating: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 5 
  },
  
  review: { 
    type: String, 
    required: true,
    trim: true 
  },
  
  category: { 
    type: String,
    enum: ['usability', 'features', 'performance', 'design', 'bug', 'other']
  }, // For app feedback
  
  status: { 
    type: String, 
    enum: ['pending', 'reviewed', 'addressed'],
    default: 'pending' 
  },
  
  response: { 
    type: String 
  }, // Admin response
  
  respondedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
  respondedAt: { 
    type: Date 
  }
}, {
  timestamps: true
});

// Index for faster queries
feedbackSchema.index({ type: 1, department: 1 });
feedbackSchema.index({ rating: 1 });
feedbackSchema.index({ status: 1 });

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;