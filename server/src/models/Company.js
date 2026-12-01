import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 5000, default: '' },
  website: { type: String, trim: true, default: '' },
  logo: { type: String, trim: true, default: '' },
  location: { type: String, trim: true, maxlength: 160, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export const Company = mongoose.model('Company', companySchema);
