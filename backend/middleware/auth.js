// backend/middleware/auth.js
const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const token = req.header('x-auth-token');

  // TH1: không truyền token
  if (!token) {
    return res.status(401).json({ msg: 'Không có token, từ chối truy cập' });
  }

  try {
    // Giải mã token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Lưu thông tin user vào request
    req.user = decoded.user;  
    // decoded.user = { id: ..., role: ... }

    next();
  } catch (err) {
    console.error('JWT Error:', err.message);

    // TH2: token sai dạng / hết hạn
    return res.status(401).json({ msg: 'Token không hợp lệ hoặc đã hết hạn' });
  }
};
