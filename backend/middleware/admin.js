// backend/middleware/admin.js
module.exports = function (req, res, next) {
  // req.user được set từ middleware auth sau khi verify token
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ msg: 'Chỉ admin mới được truy cập' });
  }
  next();
};
