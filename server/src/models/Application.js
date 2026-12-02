import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeUrl: { type: String, required: true, trim: true },
  coverLetter: { type: String, trim: true, maxlength: 3000, default: '' },
  status: { type: String, enum: ['applied', 'shortlisted', 'interview', 'rejected'], default: 'applied' },
  notes: { type: String, trim: true, maxlength: 3000, default: '' }
}, { timestamps: true });

applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
export const Application = mongoose.model('Application', applicationSchema);
