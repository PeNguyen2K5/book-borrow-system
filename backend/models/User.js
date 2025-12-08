// backend/models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  gender: { type: String, enum: ['Nam', 'Nữ', 'Khác'], required: true },
  role: { 
    type: String, 
    enum: ['user', 'staff', 'admin'], // ← thêm 'staff' (nhân viên)
    default: 'user' 
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);