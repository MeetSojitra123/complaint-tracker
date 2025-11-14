const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'repairer'],
    default: 'user'
  },
  specialization: {
    type: String,
    enum: ['Electrical', 'Plumbing', 'Infrastructure', 'Cleaning', 'HVAC', 'General'],
    required: function() {
      return this.role === 'repairer';
    }
  },
  phone: {
    type: String,
    required: function() {
      return this.role === 'repairer';
    }
  },
  experience: {
    type: String,
    required: function() {
      return this.role === 'repairer';
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', UserSchema);