import Department from '../models/Department.js';
import Complaint from '../models/Complaint.js';

// @desc    Get all departments
// @route   GET /api/departments
// @access  Public
export const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true }).sort('order');
    
    // Get stats for each department
    const departmentsWithStats = await Promise.all(
      departments.map(async (dept) => {
        const total = await Complaint.countDocuments({ department: dept.name });
        const resolved = await Complaint.countDocuments({ 
          department: dept.name,
          status: { $in: ['resolved', 'completed'] }
        });
        
        return {
          id: dept._id,
          name: dept.name,
          displayName: dept.displayName,
          icon: dept.icon,
          color: dept.color,
          description: dept.description,
          stats: {
            total,
            resolved,
            pending: total - resolved,
            completionRate: total > 0 ? Math.round((resolved / total) * 100) : 0
          }
        };
      })
    );
    
    res.json({
      success: true,
      departments: departmentsWithStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single department
// @route   GET /api/departments/:id
// @access  Public
export const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }
    
    const total = await Complaint.countDocuments({ department: department.name });
    const resolved = await Complaint.countDocuments({ 
      department: department.name,
      status: { $in: ['resolved', 'completed'] }
    });
    const pending = total - resolved;
    
    res.json({
      success: true,
      department: {
        id: department._id,
        name: department.name,
        displayName: department.displayName,
        icon: department.icon,
        color: department.color,
        description: department.description,
        stats: {
          total,
          resolved,
          pending,
          completionRate: total > 0 ? Math.round((resolved / total) * 100) : 0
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