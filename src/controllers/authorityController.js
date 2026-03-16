import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import Feedback from '../models/Feedback.js';

// Helper: find by MongoDB _id OR complaintId string, optionally filtered by department
const findComplaint = (id, department) => {
  const isObjectId = /^[a-f\d]{24}$/i.test(id);
  const query = isObjectId ? { _id: id } : { complaintId: id };
  if (department) query.department = department;
  return Complaint.findOne(query);
};

// @desc    Get department complaints
// @route   GET /api/authority/complaints
export const getDepartmentComplaints = async (req, res) => {
  try {
    const { status, search, sort, priority } = req.query;
    const query = { department: req.user.department };
    if (status && status !== 'all') query.status = status;
    if (priority && priority !== 'all') query.priority = priority;
    if (search) {
      query.$or = [
        { complaintId: new RegExp(search, 'i') },
        { title: new RegExp(search, 'i') },
        { 'location.address': new RegExp(search, 'i') },
      ];
    }
    let sortOption = { createdAt: -1 };
    if (sort === 'oldest')   sortOption = { createdAt: 1 };
    if (sort === 'priority') sortOption = { priority: -1, createdAt: -1 };
    if (sort === 'progress') sortOption = { progress: -1, createdAt: -1 };

    const complaints = await Complaint.find(query)
      .populate('reportedBy', 'firstName lastName mobile email')
      .populate('assignedTo', 'firstName lastName')
      .sort(sortOption);

    res.json({ success: true, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single complaint (must belong to this authority's dept)
// @route   GET /api/authority/complaints/:id
export const getDepartmentComplaint = async (req, res) => {
  try {
    const complaint = await findComplaint(req.params.id, req.user.department)
      .populate('reportedBy', 'firstName lastName mobile email address1 city');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update complaint status + progress
// @route   PUT /api/authority/complaints/:id/status
export const updateComplaintStatus = async (req, res) => {
  try {
    const { status, progress, note } = req.body;
    const complaint = await findComplaint(req.params.id, req.user.department);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.status   = status;
    complaint.progress = progress ?? complaint.progress;
    complaint.statusHistory.push({
      status, note: note || `Status updated to ${status}`,
      updatedBy: req.user.id, date: new Date(),
    });
    if (status === 'resolved' || status === 'completed') {
      complaint.actualResolutionDate = new Date();
      complaint.progress = 100;
      await User.findByIdAndUpdate(complaint.reportedBy, { $inc: { resolvedComplaints: 1 } });
    }
    await complaint.save();

    await Notification.create({
      recipient:   complaint.reportedBy,
      type:        'status_update',
      title:       'Complaint Status Updated',
      message:     `Your complaint #${complaint.complaintId} is now ${status}`,
      complaintId: complaint._id,
    });

    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update progress only
// @route   PUT /api/authority/complaints/:id/progress
export const updateProgress = async (req, res) => {
  try {
    const { progress, note } = req.body;
    const complaint = await findComplaint(req.params.id, req.user.department);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.progress = progress;

    // Auto-resolve when progress reaches 100
    if (progress >= 100 && !['resolved', 'completed'].includes(complaint.status)) {
      complaint.status = 'resolved';
      complaint.actualResolutionDate = new Date();
      await User.findByIdAndUpdate(complaint.reportedBy, { $inc: { resolvedComplaints: 1 } });
    }

    complaint.statusHistory.push({
      status:    complaint.status,
      note:      note || (progress >= 100 ? 'Work completed — marked as resolved' : `Progress updated to ${progress}%`),
      updatedBy: req.user.id,
      date:      new Date(),
    });
    await complaint.save();

    // Notify citizen if auto-resolved
    if (progress >= 100) {
      await Notification.create({
        recipient:   complaint.reportedBy,
        type:        'status_update',
        title:       'Complaint Resolved',
        message:     `Your complaint #${complaint.complaintId} has been resolved`,
        complaintId: complaint._id,
      });
    }

    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get department stats
// @route   GET /api/authority/stats
export const getDepartmentStats = async (req, res) => {
  try {
    const complaints = await Complaint.find({ department: req.user.department });
    const total        = complaints.length;
    const reported     = complaints.filter(c => c.status === 'reported').length;
    const acknowledged = complaints.filter(c => c.status === 'acknowledged').length;
    const inProgress   = complaints.filter(c => ['in-progress','almost-resolved'].includes(c.status)).length;
    const resolved     = complaints.filter(c => ['resolved','completed'].includes(c.status)).length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    res.json({ success: true, stats: { total, reported, acknowledged, inProgress, resolved, resolutionRate } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get department citizen feedback
// @route   GET /api/authority/feedback
export const getDepartmentFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ department: req.user.department })
      .populate('user', 'firstName lastName').sort('-createdAt');
    const averageRating = feedback.length > 0
      ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : 0;
    res.json({ success: true, feedback, averageRating });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get officers in same department
// @route   GET /api/authority/officers
export const getAvailableOfficers = async (req, res) => {
  try {
    const officers = await User.find({
      department: req.user.department, userType: 'authority', status: 'active',
    }).select('firstName lastName employeeId');
    res.json({ success: true, officers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};