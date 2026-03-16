import Feedback from '../models/Feedback.js';
import User from '../models/User.js';

// @desc    Submit app feedback
// @route   POST /api/feedback/app
// @access  Public/Private
export const submitAppFeedback = async (req, res) => {
  try {
    const feedbackData = {
      ...req.body,
      type: 'app',
      user: req.user?.id || null,
      name: req.body.name || (req.user ? `${req.user.firstName} ${req.user.lastName}` : 'Anonymous')
    };
    
    const feedback = await Feedback.create(feedbackData);
    
    res.status(201).json({
      success: true,
      feedback
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get app feedback
// @route   GET /api/feedback/app
// @access  Public
export const getAppFeedback = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const feedback = await Feedback.find({ type: 'app' })
      .populate('user', 'firstName lastName')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Feedback.countDocuments({ type: 'app' });
    
    // Calculate average rating
    const allFeedback = await Feedback.find({ type: 'app' });
    const averageRating = allFeedback.length > 0
      ? (allFeedback.reduce((sum, f) => sum + f.rating, 0) / allFeedback.length).toFixed(1)
      : 0;
    
    // Rating distribution
    const distribution = {
      5: allFeedback.filter(f => f.rating === 5).length,
      4: allFeedback.filter(f => f.rating === 4).length,
      3: allFeedback.filter(f => f.rating === 3).length,
      2: allFeedback.filter(f => f.rating === 2).length,
      1: allFeedback.filter(f => f.rating === 1).length
    };
    
    res.json({
      success: true,
      feedback,
      averageRating,
      distribution,
      total,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Submit department feedback
// @route   POST /api/feedback/department
// @access  Private
export const submitDepartmentFeedback = async (req, res) => {
  try {
    const feedbackData = {
      ...req.body,
      type: 'department',
      user: req.user.id,
      name: `${req.user.firstName} ${req.user.lastName}`
    };
    
    const feedback = await Feedback.create(feedbackData);
    
    res.status(201).json({
      success: true,
      feedback
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get department feedback
// @route   GET /api/feedback/department/:dept
// @access  Public
export const getDepartmentFeedback = async (req, res) => {
  try {
    const { dept } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const feedback = await Feedback.find({ 
      department: dept,
      type: 'department' 
    })
      .populate('user', 'firstName lastName')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Feedback.countDocuments({ 
      department: dept, 
      type: 'department' 
    });
    
    // Calculate average rating
    const allFeedback = await Feedback.find({ 
      department: dept, 
      type: 'department' 
    });
    
    const averageRating = allFeedback.length > 0
      ? (allFeedback.reduce((sum, f) => sum + f.rating, 0) / allFeedback.length).toFixed(1)
      : 0;
    
    // Rating distribution
    const distribution = {
      5: allFeedback.filter(f => f.rating === 5).length,
      4: allFeedback.filter(f => f.rating === 4).length,
      3: allFeedback.filter(f => f.rating === 3).length,
      2: allFeedback.filter(f => f.rating === 2).length,
      1: allFeedback.filter(f => f.rating === 1).length
    };
    
    res.json({
      success: true,
      feedback,
      averageRating,
      distribution,
      total,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Respond to feedback (Admin)
// @route   PUT /api/feedback/:id/respond
// @access  Private (Admin)
export const respondToFeedback = async (req, res) => {
  try {
    const { response } = req.body;
    
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      {
        response,
        status: 'reviewed',
        respondedBy: req.user.id,
        respondedAt: new Date()
      },
      { new: true }
    );
    
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }
    
    res.json({
      success: true,
      feedback
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};