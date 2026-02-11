import Document from '../models/Document.js';
import Seafarer from '../models/Seafarer.js';

// @desc    Create a new document
// @route   POST /api/documents
// @access  Private
export const createDocument = async (req, res) => {
  try {
    const document = new Document(req.body);
    await document.save();
    
    // Populate seafarer info
    await document.populate('seafarer', 'firstName lastName email');
    
    res.status(201).json({
      success: true,
      message: 'Document created successfully',
      data: document
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all documents
// @route   GET /api/documents
// @access  Private
export const getAllDocuments = async (req, res) => {
  try {
    const { 
      seafarer, 
      documentType, 
      status, 
      isVerified,
      page = 1, 
      limit = 10 
    } = req.query;
    
    // Build filter
    const filter = {};
    if (seafarer) filter.seafarer = seafarer;
    if (documentType) filter.documentType = documentType;
    if (status) filter.status = status;
    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    
    const documents = await Document.find(filter)
      .populate('seafarer', 'firstName lastName email seamanBookNumber')
      .populate('verifiedBy', 'firstName lastName')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ uploadedDate: -1 });
    
    const count = await Document.countDocuments(filter);
    
    res.json({
      success: true,
      data: documents,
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

// @desc    Get documents for a specific seafarer
// @route   GET /api/documents/seafarer/:seafarerId
// @access  Private
export const getSeafarerDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ 
      seafarer: req.params.seafarerId 
    })
    .populate('verifiedBy', 'firstName lastName')
    .sort({ expiryDate: 1 });
    
    res.json({
      success: true,
      data: documents,
      count: documents.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get document by ID
// @route   GET /api/documents/:id
// @access  Private
export const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('seafarer', 'firstName lastName email phone seamanBookNumber')
      .populate('verifiedBy', 'firstName lastName email');
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }
    
    res.json({
      success: true,
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update document
// @route   PUT /api/documents/:id
// @access  Private
export const updateDocument = async (req, res) => {
  try {
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('seafarer', 'firstName lastName email');
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Document updated successfully',
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Verify a document
// @route   PUT /api/documents/:id/verify
// @access  Private (Admin)
export const verifyDocument = async (req, res) => {
  try {
    const { verificationNotes } = req.body;
    
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      {
        isVerified: true,
        verifiedBy: req.body.verifiedBy,
        verifiedDate: Date.now(),
        verificationNotes
      },
      { new: true }
    ).populate('seafarer', 'firstName lastName email');
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Document verified successfully',
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get documents expiring soon
// @route   GET /api/documents/expiring-soon/:days
// @access  Private
export const getExpiringSoonDocuments = async (req, res) => {
  try {
    const days = parseInt(req.params.days) || 90;
    const documents = await Document.findExpiringSoon(days);
    
    res.json({
      success: true,
      data: documents,
      count: documents.length,
      message: `Documents expiring within ${days} days`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get expired documents
// @route   GET /api/documents/status/expired
// @access  Private
export const getExpiredDocuments = async (req, res) => {
  try {
    const documents = await Document.findExpired();
    
    res.json({
      success: true,
      data: documents,
      count: documents.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get document types with counts
// @route   GET /api/documents/types/list
// @access  Private
export const getDocumentTypes = async (req, res) => {
  try {
    const types = await Document.aggregate([
      {
        $group: {
          _id: '$documentType',
          count: { $sum: 1 },
          expired: {
            $sum: {
              $cond: [{ $eq: ['$status', 'Expired'] }, 1, 0]
            }
          },
          expiringSoon: {
            $sum: {
              $cond: [{ $eq: ['$status', 'Expiring Soon'] }, 1, 0]
            }
          }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    res.json({
      success: true,
      data: types
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get document statistics
// @route   GET /api/documents/statistics/overview
// @access  Private
export const getDocumentStatistics = async (req, res) => {
  try {
    const totalDocuments = await Document.countDocuments();
    const expiredDocuments = await Document.countDocuments({ status: 'Expired' });
    const expiringSoonDocuments = await Document.countDocuments({ status: 'Expiring Soon' });
    const verifiedDocuments = await Document.countDocuments({ isVerified: true });
    const unverifiedDocuments = await Document.countDocuments({ isVerified: false });
    
    res.json({
      success: true,
      data: {
        total: totalDocuments,
        expired: expiredDocuments,
        expiringSoon: expiringSoonDocuments,
        verified: verifiedDocuments,
        unverified: unverifiedDocuments,
        valid: totalDocuments - expiredDocuments
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};