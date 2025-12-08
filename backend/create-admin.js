// backend/create-admin.js
require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('./models/User')

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Đã kết nối MongoDB')

    const username = 'admin'   // đổi nếu muốn
    const password = '123456'  // nhớ đổi sau

    let user = await User.findOne({ username })
    if (user) {
      console.log('User admin đã tồn tại, cập nhật role = admin...')
      user.role = 'admin'
      await user.save()
    } else {
      const hash = await bcrypt.hash(password, 10)
      user = new User({
        username,
        password: hash,
        fullName: 'Quản trị viên',
        phone: '0123456789',
        address: 'Hệ thống',
        gender: 'Nam',
        role: 'admin'
      })
      await user.save()
      console.log('Đã tạo user admin mới')
    }

    console.log('XONG! Tài khoản admin:')
    console.log('username:', username)
    console.log('password:', password)

    process.exit(0)
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
}

createAdmin()
