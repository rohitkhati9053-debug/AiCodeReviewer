const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema(
  {
    severity: {
      type: String,
      enum: ['critical', 'warning', 'info'],
      required: true
    },
    line: {
      type: Number,
      min: 1
    },
    title: {
      type: String,
      required: true
    },
    explanation: {
      type: String,
      required: true
    },
    suggestedFix: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat',
      required: true,
      index: true
    },
    message: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message'
    },
    language: {
      type: String,
      required: true,
      index: true
    },
    mode: {
      type: String,
      required: true
    },
    originalCode: {
      type: String,
      required: true
    },
    improvedCode: {
      type: String,
      required: true
    },
    summary: {
      type: String,
      required: true
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    issues: {
      type: [issueSchema],
      default: []
    },
    shareId: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    },
    shareRevokedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

reviewSchema.index({ user: 1, chat: 1, updatedAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
