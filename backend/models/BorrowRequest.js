// backend/models/BorrowRequest.js
const mongoose = require('mongoose');

const BorrowRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'BORROWED', 'RETURNED', 'REJECTED'],
      default: 'PENDING'
    },
    borrowDate: {
      type: Date,
      default: Date.now
    },
    expectedReturnDate: {
      type: Date
    },
    returnDate: {
      type: Date
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('BorrowRequest', BorrowRequestSchema);
