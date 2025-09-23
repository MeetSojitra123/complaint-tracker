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
    const { status, assignedTo } = req.body;
    
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    if (status) complaint.status = status;
    if (assignedTo) complaint.assignedTo = assignedTo;
    
    complaint.updatedAt = Date.now();
    await complaint.save();
    
    res.json(complaint);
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