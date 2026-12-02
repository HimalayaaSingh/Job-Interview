import mongoose from 'mongoose';
import { Application, CandidateProfile, Company, Job, Notification } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const statuses = ['applied', 'shortlisted', 'interview', 'rejected'];

export const applyToJob = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');
  const job = await Job.findById(req.params.id);
  if (!job) throw httpError(404, 'Job not found.');
  if (job.status !== 'open') throw httpError(400, 'This job is no longer accepting applications.');
  if (job.deadline <= new Date()) throw httpError(400, 'The application deadline has passed.');

  const profile = await CandidateProfile.findOne({ userId: req.user.id });
  if (!profile || !profile.resumeUrl) throw httpError(400, 'Upload a resume before applying.');

  const { coverLetter } = req.body || {};
  if (coverLetter !== undefined && (typeof coverLetter !== 'string' || coverLetter.length > 3000)) {
    throw httpError(400, 'Cover letter must be 3000 characters or fewer.');
  }

  const application = await Application.create({
    jobId: job._id,
    candidateId: req.user.id,
    resumeUrl: profile.resumeUrl,
    coverLetter: typeof coverLetter === 'string' ? coverLetter.trim() : ''
  });

  res.status(201).json({ application });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');
  const application = await Application.findById(req.params.id);
  if (!application) throw httpError(404, 'Application not found.');
  const job = await Job.findById(application.jobId);
  if (!job) throw httpError(404, 'Job not found.');
  if (!await Company.exists({ _id: job.companyId, ownerId: req.user.id })) throw httpError(403, 'You do not own this application.');
  const { status, notes } = req.body || {};
  if (!statuses.includes(status)) throw httpError(400, 'Status must be applied, shortlisted, interview, or rejected.');
  if (notes !== undefined && (typeof notes !== 'string' || notes.length > 2000)) throw httpError(400, 'Notes must be 2000 characters or fewer.');
  const changed = application.status !== status;
  application.status = status;
  if (notes !== undefined) application.notes = notes.trim();
  await application.save();
  if (changed) {
    const company = await Company.findById(job.companyId).select('name').lean();
    const verb = status === 'shortlisted' ? 'was shortlisted' : status === 'interview' ? 'moved to interview' : status === 'rejected' ? 'was not selected' : 'status changed to applied';
    await Notification.create({ userId: application.candidateId, message: `Your application for ${job.title} at ${company?.name || 'the company'} ${verb}.`, link: '/candidate/applications' });
  }
  res.json({ application });
});

export const listMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ candidateId: req.user.id }).sort({ createdAt: -1 }).populate({ path: 'jobId', select: 'title companyId', populate: { path: 'companyId', select: 'name' } }).lean();
  res.json({ applications });
});
