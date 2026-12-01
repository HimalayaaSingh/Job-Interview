import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema({
  institution: { type: String, trim: true, maxlength: 160 },
  degree: { type: String, trim: true, maxlength: 120 },
  year: { type: Number, min: 1900, max: 2200 }
}, { _id: false });

const experienceSchema = new mongoose.Schema({
  company: { type: String, trim: true, maxlength: 160 },
  role: { type: String, trim: true, maxlength: 120 },
  duration: { type: String, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 2000 }
}, { _id: false });

const candidateProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  phone: { type: String, trim: true, maxlength: 30, default: '' },
  headline: { type: String, trim: true, maxlength: 180, default: '' },
  education: { type: [educationSchema], default: [] },
  skills: { type: [{ type: String, trim: true, lowercase: true, maxlength: 60 }], default: [] },
  experience: { type: [experienceSchema], default: [] },
  resumeUrl: { type: String, trim: true, default: '' },
  links: {
    github: { type: String, trim: true, default: '' },
    linkedin: { type: String, trim: true, default: '' },
    portfolio: { type: String, trim: true, default: '' }
  }
}, { timestamps: true });

export const CandidateProfile = mongoose.model('CandidateProfile', candidateProfileSchema);
