import Seafarer from '../models/Seafarer.js';

// @desc    Get all seafarers
// @route   GET /api/seafarers
// @access  Public
export const getAllSeafarers = async (req, res) => {
  try {
    const { status, rank, nationality, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (rank) filter.rank = rank;
    if (nationality) filter.nationality = nationality;
    
    const seafarers = await Seafarer.find(filter)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ registeredDate: -1 });
    
    const count = await Seafarer.countDocuments(filter);
    
    res.json({
      success: true,
      data: seafarers,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get seafarer by ID
// @route   GET /api/seafarers/:id
// @access  Public
export const getSeafarerById = async (req, res) => {
  try {
    const seafarer = await Seafarer.findById(req.params.id).select('-password');
    
    if (!seafarer) {
      return res.status(404).json({
        success: false,
        message: 'Seafarer not found'
      });
    }
    
    res.json({
      success: true,
      data: seafarer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update seafarer
// @route   PUT /api/seafarers/:id
// @access  Private
export const updateSeafarer = async (req, res) => {
  try {
    const seafarer = await Seafarer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!seafarer) {
      return res.status(404).json({
        success: false,
        message: 'Seafarer not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Seafarer updated successfully',
      data: seafarer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete seafarer
// @route   DELETE /api/seafarers/:id
// @access  Private
export const deleteSeafarer = async (req, res) => {
  try {
    const seafarer = await Seafarer.findByIdAndDelete(req.params.id);
    
    if (!seafarer) {
      return res.status(404).json({
        success: false,
        message: 'Seafarer not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Seafarer deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Search seafarers
// @route   GET /api/seafarers/search/:query
// @access  Public
export const searchSeafarers = async (req, res) => {
  try {
    const searchQuery = req.params.query;
    
    const seafarers = await Seafarer.find({
      $or: [
        { firstName: { $regex: searchQuery, $options: 'i' } },
        { lastName: { $regex: searchQuery, $options: 'i' } },
        { seamanBookNumber: { $regex: searchQuery, $options: 'i' } },
        { email: { $regex: searchQuery, $options: 'i' } }
      ]
    }).select('-password');
    
    res.json({
      success: true,
      data: seafarers,
      count: seafarers.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};