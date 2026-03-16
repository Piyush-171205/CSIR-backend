import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  // Personal Information
  firstName: { type: String, required: true },
  middleName: { type: String },
  lastName: { type: String, required: true },
  dob: { type: Date, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  
  // Contact Information
  mobile: { type: String, required: true, unique: true },
  altMobile: { type: String },
  email: { type: String, required: true, unique: true, lowercase: true },
  
  // Address Information
  address1: { type: String, required: true },
  address2: { type: String },
  city: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  
  // Identity Verification
  identityType: { 
    type: String, 
    enum: ['aadhaar', 'pan', 'voter', 'license'],
    required: true 
  },
  idNumber: { type: String, required: true, unique: true },
  idProofUrl: { type: String }, // URL to uploaded ID proof
  
  // Account Information
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  userType: { 
    type: String, 
    enum: ['citizen', 'authority', 'admin'],
    default: 'citizen'
  },
  
  // Authority specific fields
  department: { 
    type: String, 
    enum: ['road', 'water', 'electricity', 'garbage', 'infrastructure', 'education', null],
    default: null
  },
  
  // Security
  securityQuestion: { type: String, required: true },
  securityAnswer: { type: String, required: true },
  
  // Account status
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'blocked'],
    default: 'active'
  },
  
  // Statistics
  totalComplaints: { type: Number, default: 0 },
  resolvedComplaints: { type: Number, default: 0 },
  
  // Timestamps
  lastLogin: { type: Date }
}, {
  timestamps: true // This adds createdAt and updatedAt automatically
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash if password is modified
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to return user data without password
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.securityAnswer;
  return user;
};

const User = mongoose.model('User', userSchema);
export { User };
export default User;