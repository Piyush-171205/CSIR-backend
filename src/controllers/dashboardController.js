import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';
import Feedback from '../models/Feedback.js';
import Department from '../models/Department.js';
import mongoose from 'mongoose';

// @desc    Get citizen dashboard data
// @route   GET /api/dashboard/citizen
// @access  Private (Citizen)
export const getCitizenDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const complaints = await Complaint.find({ reportedBy: userId })
      .sort('-createdAt')
      .limit(5);
    
    const totalComplaints = await Complaint.countDocuments({ reportedBy: userId });
    const pendingComplaints = await Complaint.countDocuments({ 
      reportedBy: userId,
      status: { $in: ['reported', 'acknowledged'] }
    });
    const inProgressComplaints = await Complaint.countDocuments({ 
      reportedBy: userId,
      status: { $in: ['in-progress', 'almost-resolved'] }
    });
    const resolvedComplaints = await Complaint.countDocuments({ 
      reportedBy: userId,
      status: { $in: ['resolved', 'completed'] }
    });
    
    const notifications = await Notification.find({ recipient: userId })
      .sort('-createdAt')
      .limit(5);
    
    const unreadCount = await Notification.countDocuments({ 
      recipient: userId, 
      read: false 
    });
    
    res.json({
      success: true,
      data: {
        user: {
          name: `${req.user.firstName} ${req.user.lastName}`,
          memberSince: req.user.createdAt,
          totalComplaints,
          resolvedComplaints
        },
        stats: {
          total: totalComplaints,
          pending: pendingComplaints,
          inProgress: inProgressComplaints,
          resolved: resolvedComplaints,
          completionRate: totalComplaints > 0 
            ? Math.round((resolvedComplaints / totalComplaints) * 100) 
            : 0
        },
        recentComplaints: complaints,
        notifications: {
          list: notifications,
          unreadCount
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get authority dashboard data
// @route   GET /api/dashboard/authority
// @access  Private (Authority)
export const getAuthorityDashboard = async (req, res) => {
  try {
    const department = req.user.department;
    
    const complaints = await Complaint.find({ department })
      .populate('reportedBy', 'firstName lastName')
      .sort('-createdAt')
      .limit(10);
    
    const totalComplaints = await Complaint.countDocuments({ department });
    const reportedComplaints = await Complaint.countDocuments({ department, status: 'reported' });
    const acknowledgedComplaints = await Complaint.countDocuments({ department, status: 'acknowledged' });
    const inProgressComplaints = await Complaint.countDocuments({ 
      department,
      status: { $in: ['in-progress', 'almost-resolved'] }
    });
    const resolvedComplaints = await Complaint.countDocuments({ 
      department,
      status: { $in: ['resolved', 'completed'] }
    });
    
    const urgentComplaints = await Complaint.countDocuments({ 
      department,
      priority: 'urgent',
      status: { $nin: ['resolved', 'completed'] }
    });
    
    const notifications = await Notification.find({ recipient: req.user.id })
      .sort('-createdAt')
      .limit(5);
    
    const unreadCount = await Notification.countDocuments({ 
      recipient: req.user.id, 
      read: false 
    });
    
    res.json({
      success: true,
      data: {
        department: {
          name: department,
          totalOfficers: await User.countDocuments({ department, userType: 'authority', status: 'active' })
        },
        stats: {
          total: totalComplaints,
          reported: reportedComplaints,
          acknowledged: acknowledgedComplaints,
          inProgress: inProgressComplaints,
          resolved: resolvedComplaints,
          urgent: urgentComplaints,
          completionRate: totalComplaints > 0 
            ? Math.round((resolvedComplaints / totalComplaints) * 100) 
            : 0
        },
        recentComplaints: complaints,
        notifications: {
          list: notifications,
          unreadCount
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get admin dashboard data
// @route   GET /api/dashboard/admin
// @access  Private (Admin)
export const getAdminDashboard = async (req, res) => {
  try {
    const totalCitizens = await User.countDocuments({ userType: 'citizen' });
    const activeCitizens = await User.countDocuments({ userType: 'citizen', status: 'active' });
    const blockedCitizens = await User.countDocuments({ userType: 'citizen', status: 'blocked' });
    
    const totalOfficers = await User.countDocuments({ userType: 'authority' });
    const activeOfficers = await User.countDocuments({ userType: 'authority', status: 'active' });
    
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ 
      status: { $in: ['reported', 'acknowledged'] }
    });
    const inProgressComplaints = await Complaint.countDocuments({ 
      status: { $in: ['in-progress', 'almost-resolved'] }
    });
    const resolvedComplaints = await Complaint.countDocuments({ 
      status: { $in: ['resolved', 'completed'] }
    });
    
    const urgentComplaints = await Complaint.countDocuments({ 
      priority: 'urgent',
      status: { $nin: ['resolved', 'completed'] }
    });
    
    const departmentStats = await Complaint.aggregate([
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $in: ['$status', ['resolved', 'completed']] }, 1, 0] }
          }
        }
      }
    ]);
    
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyTrend = await Complaint.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $in: ['$status', ['resolved', 'completed']] }, 1, 0] }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    
    const recentComplaints = await Complaint.find()
      .populate('reportedBy', 'firstName lastName')
      .sort('-createdAt')
      .limit(5);
    
    res.json({
      success: true,
      data: {
        users: {
          totalCitizens,
          activeCitizens,
          blockedCitizens,
          totalOfficers,
          activeOfficers,
          total: totalCitizens + totalOfficers
        },
        complaints: {
          total: totalComplaints,
          pending: pendingComplaints,
          inProgress: inProgressComplaints,
          resolved: resolvedComplaints,
          urgent: urgentComplaints,
          completionRate: totalComplaints > 0 
            ? Math.round((resolvedComplaints / totalComplaints) * 100) 
            : 0
        },
        departmentStats,
        monthlyTrend,
        recentActivity: {
          complaints: recentComplaints
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get public dashboard stats
// @route   GET /api/dashboard/public
// @access  Public
export const getPublicDashboard = async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const resolvedComplaints = await Complaint.countDocuments({ 
      status: { $in: ['resolved', 'completed'] }
    });
    const totalCitizens = await User.countDocuments({ userType: 'citizen' });
    const totalOfficers = await User.countDocuments({ userType: 'authority' });
    
    const departments = await Department.find({ isActive: true }).limit(6);
    
    const departmentStats = await Promise.all(
      departments.map(async (dept) => {
        const total = await Complaint.countDocuments({ department: dept.name });
        const resolved = await Complaint.countDocuments({ 
          department: dept.name,
          status: { $in: ['resolved', 'completed'] }
        });
        
        return {
          id: dept._id,
          name: dept.displayName,
          icon: dept.icon,
          color: dept.color,
          total,
          resolved,
          completionRate: total > 0 ? Math.round((resolved / total) * 100) : 0
        };
      })
    );
    
    res.json({
      success: true,
      data: {
        stats: {
          totalComplaints,
          resolvedComplaints,
          totalCitizens,
          totalOfficers,
          satisfactionRate: totalComplaints > 0 
            ? Math.round((resolvedComplaints / totalComplaints) * 100) 
            : 0
        },
        departments: departmentStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get chart data for analytics
// @route   GET /api/dashboard/charts
// @access  Private (Admin/Authority)
export const getChartData = async (req, res) => {
  try {
    const { period = 'month', department } = req.query;
    
    let matchStage = {};
    if (department && req.user.userType === 'authority') {
      matchStage.department = req.user.department;
    } else if (department) {
      matchStage.department = department;
    }
    
    let groupStage = {};
    if (period === 'day') {
      groupStage = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' },
        day: { $dayOfMonth: '$createdAt' }
      };
    } else if (period === 'month') {
      groupStage = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' }
      };
    } else if (period === 'year') {
      groupStage = {
        year: { $year: '$createdAt' }
      };
    }
    
    const complaintsOverTime = await Complaint.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: groupStage,
          total: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $in: ['$status', ['resolved', 'completed']] }, 1, 0] }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);
    
    const statusDistribution = await Complaint.aggregate([
      { $match: matchStage },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    const priorityDistribution = await Complaint.aggregate([
      { $match: matchStage },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    
    res.json({
      success: true,
      data: {
        complaintsOverTime,
        statusDistribution,
        priorityDistribution
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};