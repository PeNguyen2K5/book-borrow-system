// backend/seed-books.js – ĐÃ BỔ SUNG NĂM XB, NHÀ XB, ĐƠN GIÁ
const mongoose = require('mongoose');
const Book = require('./models/Book');
require('dotenv').config();

const books = [
  {
    title: "Nhà Giả Kim",
    author: "Paulo Coelho",
    publisher: "NXB Trẻ",
    year: 1988,
    price: 89000,
    totalCopies: 5,
    availableCopies: 3,
    cover: "https://upload.wikimedia.org/wikipedia/vi/9/9c/Nh%C3%A0_gi%E1%BA%A3_kim_%28s%C3%A1ch%29.jpg"
  },
  {
    title: "Đắc Nhân Tâm",
    author: "Dale Carnegie",
    publisher: "NXB Tổng hợp TP.HCM",
    year: 1936,
    price: 85000,
    totalCopies: 8,
    availableCopies: 2,
    cover: "https://product.hstatic.net/200000900535/product/dac_nhan_tam_bia_1_0cf7b3fb92e044e1b9a90a82c1931223.jpg"
  },
  {
    title: "Harry Potter và Hòn Đá Phù Thủy",
    author: "J.K. Rowling",
    publisher: "NXB Trẻ",
    year: 1997,
    price: 165000,
    totalCopies: 10,
    availableCopies: 1,
    cover: "https://www.nxbtre.com.vn/Images/Book/nxbtre_full_21042022_030444.jpg"
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    publisher: "NXB Thế Giới",
    year: 2018,
    price: 179000,
    totalCopies: 7,
    availableCopies: 3,
    cover: "https://ebookvie.com/wp-content/uploads/2023/12/thay-doi-ti-hon-hieu-qua-bat-ngo-tac-gia-james-clear.jpg"
  },
  {
    title: "Rich Dad Poor Dad",
    author: "Robert Kiyosaki",
    publisher: "NXB Trẻ",
    year: 1997,
    price: 125000,
    totalCopies: 5,
    availableCopies: 0,
    cover: "https://m.media-amazon.com/images/I/81BE7eeKzAL._AC_UF1000,1000_QL80_.jpg"
  }
];

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Đang thêm sách mới...');
    await Book.deleteMany({});
    await Book.insertMany(books);
    console.log('HOÀN TẤT! ĐÃ THÊM 8 CUỐN SÁCH ĐẦY ĐỦ THÔNG TIN');
    process.exit();
  })
  .catch(err => {
    console.error('Lỗi:', err);
    process.exit(1);
  });