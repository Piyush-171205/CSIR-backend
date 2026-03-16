import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';

// ─── Officers ─────────────────────────────────────────────────────────────────

export const getOfficers = async (req, res) => {
  try {
    const officers = await User.find({ userType: 'authority' })
      .select('-password -securityAnswer')
      .sort('-createdAt');
    res.json({ success: true, officers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createOfficer = async (req, res) => {
  try {
    const { firstName, lastName, email, mobile, username, password, department, employeeId, status } = req.body;
    const existing = await User.findOne({ $or: [{ email }, { username }, { mobile }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email, username or mobile already exists' });
    }
    const officer = await User.create({
      firstName, lastName, email, mobile, username, password,
      department, employeeId,
      userType: 'authority',
      status: status || 'active',
      dob: new Date('1990-01-01'),
      gender: 'male',
      address1: 'Government Office',
      city: 'Mumbai', district: 'Mumbai', state: 'Maharashtra', pincode: '400001',
      identityType: 'aadhaar',
      idNumber: `OFF-${employeeId || Date.now()}`,
      securityQuestion: 'What is your employee ID?',
      securityAnswer: employeeId || 'officer',
    });
    const result = officer.toObject();
    delete result.password;
    delete result.securityAnswer;
    res.status(201).json({ success: true, officer: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOfficer = async (req, res) => {
  try {
    const allowed = ['firstName', 'lastName', 'email', 'mobile', 'department', 'employeeId', 'status'];
    const updates = {};
    Object.keys(req.body).forEach(k => { if (allowed.includes(k)) updates[k] = req.body[k]; });
    const officer = await User.findOneAndUpdate(
      { _id: req.params.id, userType: 'authority' }, updates,
      { new: true, runValidators: true }
    ).select('-password -securityAnswer');
    if (!officer) return res.status(404).json({ success: false, message: 'Officer not found' });
    res.json({ success: true, officer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteOfficer = async (req, res) => {
  try {
    const officer = await User.findOneAndDelete({ _id: req.params.id, userType: 'authority' });
    if (!officer) return res.status(404).json({ success: false, message: 'Officer not found' });
    res.json({ success: true, message: 'Officer deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Citizens ─────────────────────────────────────────────────────────────────

export const getCitizens = async (req, res) => {
  try {
    const citizens = await User.find({ userType: 'citizen' })
      .select('-password -securityAnswer')
      .sort('-createdAt');
    res.json({ success: true, citizens });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCitizenStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const citizen = await User.findOneAndUpdate(
      { _id: req.params.id, userType: 'citizen' }, { status }, { new: true }
    ).select('-password -securityAnswer');
    if (!citizen) return res.status(404).json({ success: false, message: 'Citizen not found' });
    res.json({ success: true, citizen });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCitizen = async (req, res) => {
  try {
    const citizen = await User.findOneAndDelete({ _id: req.params.id, userType: 'citizen' });
    if (!citizen) return res.status(404).json({ success: false, message: 'Citizen not found' });
    res.json({ success: true, message: 'Citizen deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Admin Stats (Dashboard) ──────────────────────────────────────────────────

export const getAdminStats = async (req, res) => {
  try {
    const [
      totalCitizens, activeCitizens, blockedCitizens,
      totalOfficers, activeOfficers,
      totalComplaints, pendingComplaints, inProgressComplaints,
      resolvedComplaints, urgentComplaints
    ] = await Promise.all([
      User.countDocuments({ userType: 'citizen' }),
      User.countDocuments({ userType: 'citizen', status: 'active' }),
      User.countDocuments({ userType: 'citizen', status: 'blocked' }),
      User.countDocuments({ userType: 'authority' }),
      User.countDocuments({ userType: 'authority', status: 'active' }),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: { $in: ['reported', 'pending'] } }),
      Complaint.countDocuments({ status: { $in: ['acknowledged', 'in-progress', 'almost-resolved'] } }),
      Complaint.countDocuments({ status: { $in: ['resolved', 'completed'] } }),
      Complaint.countDocuments({ priority: 'urgent' }),
    ]);

    // Last 6 months trend
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyTrend = await Complaint.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $in: ['$status', ['resolved', 'completed']] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $in: ['$status', ['reported', 'pending']] }, 1, 0] } },
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        totalCitizens, activeCitizens, blockedCitizens,
        totalOfficers, activeOfficers,
        totalComplaints, pendingComplaints, inProgressComplaints,
        resolvedComplaints, urgentComplaints,
        monthlyTrend,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Admin Complaints ─────────────────────────────────────────────────────────

export const getAllComplaints = async (req, res) => {
  try {
    const { status, department, priority, search } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;
    if (department && department !== 'all') query.department = department;
    if (priority && priority !== 'all') query.priority = priority;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { complaintId: { $regex: search, $options: 'i' } },
      ];
    }
    const complaints = await Complaint.find(query)
      .populate('reportedBy', 'firstName lastName email mobile')
      .populate('assignedTo', 'firstName lastName employeeId')
      .sort('-createdAt');
    res.json({ success: true, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const assignComplaint = async (req, res) => {
  try {
    const { officerId } = req.body;
    const officer = await User.findOne({ _id: officerId, userType: 'authority', status: 'active' });
    if (!officer) return res.status(404).json({ success: false, message: 'Officer not found or inactive' });

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { assignedTo: officerId, status: 'acknowledged' },
      { new: true }
    ).populate('assignedTo', 'firstName lastName employeeId');

    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    // Notify the officer
    await Notification.create({
      recipient: officerId,
      type: 'complaint_assigned',
      title: 'Complaint Assigned to You',
      message: `Complaint #${complaint.complaintId} has been assigned to you`,
      complaintId: complaint._id,
    });

    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateComplaintStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.status = status;
    if (status === 'resolved' || status === 'completed') {
      complaint.progress = 100;
      complaint.actualResolutionDate = new Date();
    }
    complaint.statusHistory.push({
      status,
      note: note || `Status updated to ${status} by admin`,
      updatedBy: req.user.id,
      date: new Date(),
    });
    await complaint.save();

    // Notify the citizen
    await Notification.create({
      recipient: complaint.reportedBy,
      type: 'status_update',
      title: 'Complaint Status Updated',
      message: `Your complaint #${complaint.complaintId} status changed to ${status}`,
      complaintId: complaint._id,
    });

    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Announcements ────────────────────────────────────────────────────────────

export const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Notification.find({ type: 'announcement' }).sort('-createdAt');
    res.json({ success: true, announcements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAnnouncement = async (req, res) => {
  try {
    const { title, message, targetAudience, priority, expiresAt } = req.body;
    const announcement = await Notification.create({
      type: 'announcement',
      title,
      message,
      targetAudience: targetAudience || 'all',
      priority: priority || 'normal',
      expiresAt: expiresAt || null,
      status: 'active',
      recipient: req.user.id, // admin who created it
    });
    res.status(201).json({ success: true, announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const allowed = ['title', 'message', 'targetAudience', 'priority', 'expiresAt', 'status'];
    const updates = {};
    Object.keys(req.body).forEach(k => { if (allowed.includes(k)) updates[k] = req.body[k]; });
    const announcement = await Notification.findOneAndUpdate(
      { _id: req.params.id, type: 'announcement' }, updates, { new: true }
    );
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Notification.findOneAndDelete({ _id: req.params.id, type: 'announcement' });
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Reports ──────────────────────────────────────────────────────────────────

export const getReports = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const startOfYear = new Date(`${year}-01-01`);
    const endOfYear = new Date(`${year}-12-31T23:59:59`);

    const [
      monthlyData, departmentData, priorityData, statusData
    ] = await Promise.all([
      // Monthly breakdown
      Complaint.aggregate([
        { $match: { createdAt: { $gte: startOfYear, $lte: endOfYear } } },
        {
          $group: {
            _id: { $month: '$createdAt' },
            total: { $sum: 1 },
            resolved: { $sum: { $cond: [{ $in: ['$status', ['resolved', 'completed']] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $in: ['$status', ['reported', 'pending']] }, 1, 0] } },
          }
        },
        { $sort: { _id: 1 } }
      ]),
      // Department breakdown
      Complaint.aggregate([
        { $match: { createdAt: { $gte: startOfYear, $lte: endOfYear } } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      // Priority breakdown
      Complaint.aggregate([
        { $match: { createdAt: { $gte: startOfYear, $lte: endOfYear } } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      // Status breakdown
      Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
    ]);

    // Build 12-month array (fill missing months with 0)
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthly = monthNames.map((label, i) => {
      const found = monthlyData.find(m => m._id === i + 1);
      return { label, total: found?.total || 0, resolved: found?.resolved || 0, pending: found?.pending || 0 };
    });

    // Totals for summary cards
    const totalThisYear = monthly.reduce((s, m) => s + m.total, 0);
    const resolvedThisYear = monthly.reduce((s, m) => s + m.resolved, 0);
    const pendingThisYear = monthly.reduce((s, m) => s + m.pending, 0);
    const avgResolutionDays = 3.8; // placeholder until you track actual resolution time

    res.json({
      success: true,
      reports: {
        summary: { totalThisYear, resolvedThisYear, pendingThisYear, avgResolutionDays },
        monthly,
        byDepartment: departmentData.map(d => ({ department: d._id, count: d.count })),
        byPriority:   priorityData.map(d => ({ priority: d._id, count: d.count })),
        byStatus:     statusData.map(d => ({ status: d._id, count: d.count })),
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Department Stats (for Categories page) ───────────────────────────────────

export const getDepartmentStats = async (req, res) => {
  try {
    const stats = await Complaint.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);
    // Build a map { road: 12, water: 5, ... }
    const map = {};
    stats.forEach(s => { map[s._id] = s.count; });
    res.json({ success: true, stats: map });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};