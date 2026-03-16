import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true,
    enum: ['road', 'water', 'electricity', 'garbage', 'infrastructure', 'education']
  },
  
  displayName: { 
    type: String, 
    required: true 
  }, // "Road & Transportation Department"
  
  icon: { 
    type: String, 
    default: '📌' 
  },
  
  color: { 
    type: String, 
    default: '#4a90e2' 
  },
  
  description: { 
    type: String 
  },
  
  isActive: { 
    type: Boolean, 
    default: true 
  },
  
  order: { 
    type: Number, 
    default: 0 
  }, // Display order
  
  stats: {
    totalComplaints: { type: Number, default: 0 },
    resolvedComplaints: { type: Number, default: 0 },
    pendingComplaints: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

const Department = mongoose.model('Department', departmentSchema);
export default Department;