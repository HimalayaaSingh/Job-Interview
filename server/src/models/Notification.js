import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, trim: true, maxlength: 500 },
  link: { type: String, trim: true, default: '' },
  readAt: { type: Date, default: null }
}, { timestamps: true });

export const Notification = mongoose.model('Notification', notificationSchema);
