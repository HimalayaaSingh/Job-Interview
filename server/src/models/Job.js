import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, required: true, trim: true, maxlength: 12000 },
  type: { type: String, enum: ['job', 'internship'], required: true },
  location: { type: String, required: true, trim: true, maxlength: 160 },
  workMode: { type: String, enum: ['remote', 'onsite', 'hybrid'], required: true },
  skills: { type: [{ type: String, trim: true, lowercase: true, maxlength: 60 }], default: [] },
  salary: { type: String, trim: true, maxlength: 120, default: '' },
  experience: { type: String, trim: true, maxlength: 120, default: '' },
  eligibility: { type: String, trim: true, maxlength: 2000, default: '' },
  deadline: { type: Date, required: true },
  status: { type: String, enum: ['open', 'closed'], default: 'open' }
}, { timestamps: true });

jobSchema.index({ title: 'text', description: 'text', skills: 'text' });
export const Job = mongoose.model('Job', jobSchema);
