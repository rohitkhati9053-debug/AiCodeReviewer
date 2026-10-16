const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    }
  },
  { timestamps: true }
);

chatSchema.index({ user: 1, updatedAt: -1 });
chatSchema.index({ user: 1, title: 'text' });

module.exports = mongoose.model('Chat', chatSchema);
