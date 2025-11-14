const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');

// Get all complaints (with filtering based on user role)
router.get('/', async (req, res) => {
  try {
    const { role, userId } = req.query;
    let query = {};
    
    // Filter complaints based on user role
    if (role === 'user') {
      query.submittedBy = userId;
    } else if (role === 'repairer') {
      query.assignedTo = userId;
    }
    
    const complaints = await Complaint.find(query)
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(complaints);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Create a new complaint
router.post('/', async (req, res) => {
  try {
    const { title, description, location, type, priority, submittedBy, images } = req.body;
    
    const complaint = new Complaint({
      title,
      description,
      location,
      type,
      priority,
      submittedBy,
      images
    });
    
    await complaint.save();
    res.json(complaint);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update complaint status
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const hasAssignedToField = Object.prototype.hasOwnProperty.call(req.body, 'assignedTo');
    const newAssignedTo = hasAssignedToField ? req.body.assignedTo : undefined; // can be null

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (typeof status === 'string' && status.length > 0) {
      complaint.status = status;
    }
    if (hasAssignedToField) {
      // allow assigning, reassigning, or unassigning (null)
      complaint.assignedTo = newAssignedTo || null;
    }

    complaint.updatedAt = Date.now();
    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email');

    res.json(populated);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get complaint by ID
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email');
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    res.json(complaint);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;