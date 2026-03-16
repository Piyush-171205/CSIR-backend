import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// ── Helper: find by MongoDB _id OR complaintId string ─────────────────────────
// This lets both /api/complaints/507f1f... (ObjectId) and
// /api/complaints/RO0001 (complaintId) work correctly.
const findComplaint = (id) => {
  const isObjectId = /^[a-f\d]{24}$/i.test(id);
  if (isObjectId) return Complaint.findById(id);
  return Complaint.findOne({ complaintId: id });
};

// @desc    Create new complaint
// @route   POST /api/complaints
// @access  Private (Citizen)
export const createComplaint = async (req, res) => {
  try {
    const images = [];
    if (req.files) {
      req.files.forEach(file => {
        images.push({
          url: `${req.protocol}://${req.get('host')}/uploads/complaints/${file.filename}`
        });
      });
    }

    const complaintData = {
      ...req.body,
      images,
      reportedBy: req.user.id,
      statusHistory: [{
        status:    'reported',
        note:      'Complaint registered successfully',
        updatedBy: req.user.id,
      }],
    };

    const complaint = await Complaint.create(complaintData);

    await User.findByIdAndUpdate(req.user.id, { $inc: { totalComplaints: 1 } });

    const authority = await User.findOne({
      department: complaint.department,
      userType:   'authority',
      status:     'active',
    });
    if (authority) {
      await Notification.create({
        recipient:   authority._id,
        type:        'new_complaint',
        title:       'New Complaint Assigned',
        message:     `New complaint #${complaint.complaintId} in ${complaint.department} department`,
        complaintId: complaint._id,
      });
    }

    res.status(201).json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's complaints
// @route   GET /api/complaints/user
// @access  Private (Citizen)
export const getUserComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ reportedBy: req.user.id }).sort('-createdAt');
    res.json({ success: true, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single complaint by _id OR complaintId
// @route   GET /api/complaints/:id
// @access  Private
export const getComplaintById = async (req, res) => {
  try {
    const complaint = await findComplaint(req.params.id)
      .populate('reportedBy', 'firstName lastName mobile email')
      .populate('assignedTo',  'firstName lastName');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Track complaint by _id OR complaintId
// @route   GET /api/complaints/track/:id
// @access  Private
export const trackComplaint = async (req, res) => {
  try {
    const complaint = await findComplaint(req.params.id)
      .select('complaintId title status progress statusHistory expectedResolutionDate');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add citizen feedback
// @route   POST /api/complaints/:id/feedback
// @access  Private (Citizen)
export const addFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const complaint = await Complaint.findOne({
      _id:        req.params.id,
      reportedBy: req.user.id,
    });
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.citizenFeedback = { rating, comment, givenAt: new Date() };
    await complaint.save();

    res.json({ success: true, message: 'Feedback submitted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload complaint images
// @route   POST /api/complaints/upload
// @access  Private (Citizen)
export const uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const files = req.files.map(file => ({
      filename: file.filename,
      path:     file.path,
      url: `${process.env.BASE_URL || 'http://localhost:5000'}/uploads/${
        file.path.replace(/\\/g, '/').split('uploads/')[1]
      }`,
    }));

    res.json({ success: true, files });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};