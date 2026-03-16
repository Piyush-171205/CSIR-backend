import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true,
    lowercase: true 
  },
  
  otp: { 
    type: String, 
    required: true 
  },
  
  type: { 
    type: String, 
    enum: ['password_reset', 'email_verification', 'mobile_verification'],
    required: true 
  },
  
  expiresAt: { 
    type: Date, 
    required: true,
    default: () => new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  },
  
  isUsed: { 
    type: Boolean, 
    default: false 
  },
  
  attempts: { 
    type: Number, 
    default: 0 
  }
}, {
  timestamps: true
});

// Auto-delete expired OTPs
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Otp = mongoose.model('Otp', otpSchema);
export default Otp;
