import crypto from 'crypto';

// Generate random OTP
export const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
};

// Generate random password
export const generateRandomPassword = (length = 10) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  return password;
};

// Generate random token
export const generateToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Format date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

// Format date time
export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Calculate days remaining
export const calculateDaysRemaining = (targetDate) => {
  const today = new Date();
  const target = new Date(targetDate);
  const diffTime = target - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    'reported': '#ffc107',
    'acknowledged': '#17a2b8',
    'in-progress': '#007bff',
    'almost-resolved': '#6f42c1',
    'resolved': '#28a745',
    'completed': '#28a745'
  };
  return colors[status] || '#6c757d';
};

// Get priority color
export const getPriorityColor = (priority) => {
  const colors = {
    'low': '#28a745',
    'medium': '#ffc107',
    'high': '#fd7e14',
    'urgent': '#dc3545'
  };
  return colors[priority] || '#6c757d';
};

// Mock email sender (for now - we'll implement properly later)
export const sendOTPEmail = async (email, otp) => {
  console.log(`📧 Email would be sent to ${email} with OTP: ${otp}`);
  console.log('This is a mock email function - implement actual email sending later');
  return { success: true };
};

// Mock SMS sender
export const sendOTPSMS = async (mobile, otp) => {
  console.log(`📱 SMS would be sent to ${mobile} with OTP: ${otp}`);
  console.log('This is a mock SMS function - implement actual SMS sending later');
  return { success: true };
};