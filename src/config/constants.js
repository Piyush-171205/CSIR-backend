export const DEPARTMENTS = {
  ROAD: 'road',
  WATER: 'water',
  ELECTRICITY: 'electricity',
  GARBAGE: 'garbage',
  INFRASTRUCTURE: 'infrastructure',
  EDUCATION: 'education'
};

export const DEPARTMENT_NAMES = {
  [DEPARTMENTS.ROAD]: 'Road & Transportation Department',
  [DEPARTMENTS.WATER]: 'Water Supply Department',
  [DEPARTMENTS.ELECTRICITY]: 'Electricity Department',
  [DEPARTMENTS.GARBAGE]: 'Garbage Department',
  [DEPARTMENTS.INFRASTRUCTURE]: 'Infrastructure Department',
  [DEPARTMENTS.EDUCATION]: 'Education Department'
};

export const COMPLAINT_STATUS = {
  REPORTED: 'reported',
  ACKNOWLEDGED: 'acknowledged',
  IN_PROGRESS: 'in-progress',
  ALMOST_RESOLVED: 'almost-resolved',
  RESOLVED: 'resolved',
  COMPLETED: 'completed'
};

export const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

export const USER_TYPES = {
  CITIZEN: 'citizen',
  AUTHORITY: 'authority',
  ADMIN: 'admin'
};

export const NOTIFICATION_TYPES = {
  NEW_COMPLAINT: 'new_complaint',
  STATUS_UPDATE: 'status_update',
  PRIORITY_ALERT: 'priority_alert',
  ANNOUNCEMENT: 'announcement',
  ASSIGNMENT: 'assignment'
};

export const FEEDBACK_TYPES = {
  APP: 'app',
  DEPARTMENT: 'department'
};