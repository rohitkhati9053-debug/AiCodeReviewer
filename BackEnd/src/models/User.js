const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const env = require('../config/env');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    refreshTokenHash: {
      type: String,
      select: false
    }
  },
  { timestamps: true }
);

userSchema.statics.hashPassword = async function hashPassword(password) {
  try {
    return await bcrypt.hash(password, env.BCRYPT_COST);
  } catch (error) {
    throw new Error(`Password hashing failed: ${error.message}`);
  }
};

userSchema.methods.comparePassword = async function comparePassword(password) {
  try {
    return await bcrypt.compare(password, this.passwordHash);
  } catch (error) {
    throw new Error(`Password comparison failed: ${error.message}`);
  }
};

module.exports = mongoose.model('User', userSchema);
