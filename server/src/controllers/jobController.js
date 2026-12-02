import mongoose from 'mongoose';
import { CandidateProfile, Company, Job, User } from '../models/index.js';
import { Application } from '../models/Application.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
const editableFields = ['title', 'description', 'type', 'location', 'workMode', 'skills', 'salary', 'experience', 'eligibility', 'deadline'];
const jobTypes = ['job', 'internship'];
const workModes = ['remote', 'onsite', 'hybrid'];
const statuses = ['open', 'closed'];
const escapeRegex = (value) => value.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
function parseSkills(value) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) && typeof value !== 'string') throw httpError(400, 'Skills must be a list or a comma-separated string.');
  const skills = (Array.isArray(value) ? value : value.split(',')).map((skill) => String(skill).trim().toLowerCase()).filter(Boolean);
  if (skills.length > 20) throw httpError(400, 'Choose no more than 20 skills.');
  if (skills.some((skill) => skill.length > 60)) throw httpError(400, 'Each skill must be 60 characters or fewer.');
  return [...new Set(skills)];
}
function validatedJob(body, existing = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw httpError(400, 'Provide job details.');
  const input = Object.fromEntries(editableFields.map((field) => [field, body[field] !== undefined ? body[field] : existing[field]]));
  for (const field of editableFields) if (body[field] !== undefined) input[field] = body[field];
  for (const field of ['title', 'description', 'location', 'salary', 'experience', 'eligibility']) input[field] = typeof input[field] === 'string' ? input[field].trim() : '';
  if (input.title.length < 3) throw httpError(400, 'Job title is required and must be at least 3 characters.');
  if (input.title.length > 180) throw httpError(400, 'Job title must be 180 characters or fewer.');
  if (!input.description) throw httpError(400, 'Job description is required.');
  if (input.description.length > 12000) throw httpError(400, 'Job description must be 12000 characters or fewer.');
  if (!jobTypes.includes(input.type)) throw httpError(400, 'Type must be job or internship.');
  if (!input.location) throw httpError(400, 'Location is required.');
  if (input.location.length > 160) throw httpError(400, 'Location must be 160 characters or fewer.');
  if (!workModes.includes(input.workMode)) throw httpError(400, 'Work mode must be remote, onsite, or hybrid.');
  if (input.salary.length > 120) throw httpError(400, 'Salary must be 120 characters or fewer.');
  if (input.experience.length > 120) throw httpError(400, 'Experience must be 120 characters or fewer.');
  if (input.eligibility.length > 2000) throw httpError(400, 'Eligibility must be 2000 characters or fewer.');
  const deadline = new Date(input.deadline);
  if (!input.deadline || Number.isNaN(deadline.getTime())) throw httpError(400, 'A valid deadline is required.');
  if (deadline <= new Date()) throw httpError(400, 'Deadline must be a future date.');
  input.deadline = deadline;
  input.skills = parseSkills(input.skills) || [];
  return input;
}
async function employerCompany(userId) {
  const company = await Company.findOne({ ownerId: userId });
  if (!company) throw httpError(403, 'Create your company profile before managing jobs.');
  return company;
}
async function ownedJob(req) {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');
  const job = await Job.findById(req.params.id);
  if (!job) throw httpError(404, 'Job not found.');
  if (!await Company.exists({ _id: job.companyId, ownerId: req.user.id })) throw httpError(403, 'You do not own this job.');
  return job;
}
export const createJob = asyncHandler(async (req, res) => {
  const company = await employerCompany(req.user.id);
  const job = await Job.create({ ...validatedJob(req.body), companyId: company.id });
  res.status(201).json({ job });
});
export const updateJob = asyncHandler(async (req, res) => {
  const job = await ownedJob(req);
  Object.assign(job, validatedJob(req.body, job.toObject()));
  await job.save();
  res.json({ job });
});
export const deleteJob = asyncHandler(async (req, res) => {
  const job = await ownedJob(req);
  await Application.deleteMany({ jobId: job._id });
  await job.deleteOne();
  res.json({ message: 'Job deleted successfully.' });
});
export const updateJobStatus = asyncHandler(async (req, res) => {
  const job = await ownedJob(req);
  const { status } = req.body || {};
  if (!statuses.includes(status)) throw httpError(400, 'Status must be open or closed.');
  if (status === 'open' && job.deadline <= new Date()) throw httpError(400, 'An expired job cannot be reopened. Update its deadline first.');
  job.status = status;
  await job.save();
  res.json({ job });
});
export const listMine = asyncHandler(async (req, res) => {
  const company = await employerCompany(req.user.id);
  const jobs = await Job.find({ companyId: company._id }).sort({ createdAt: -1 }).lean();
  const counts = await Promise.all(jobs.map((job) => Application.countDocuments({ jobId: job._id })));
  res.json({ jobs: jobs.map((job, index) => ({ ...job, applicantCount: counts[index] })) });
});
function queryText(value, name) {
  if (value === undefined) return '';
  if (typeof value !== 'string') throw httpError(400, name + ' must be a single value.');
  return value.trim();
}
function pageQuery(value, fallback, maximum = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (!Number.isFinite(number) || !Number.isInteger(number)) return fallback;
  if (number < 1) return 1;
  if (number > maximum) return maximum;
  return number;
}
export const listPublic = asyncHandler(async (req, res) => {
  const page = pageQuery(req.query.page, 1);
  const limit = pageQuery(req.query.limit, 10, 50);
  const filter = { status: 'open', deadline: { $gt: new Date() } };
  if (req.query.type) {
    if (!jobTypes.includes(req.query.type)) throw httpError(400, 'Type must be job or internship.');
    filter.type = req.query.type;
  }
  if (req.query.workMode) {
    if (!workModes.includes(req.query.workMode)) throw httpError(400, 'Work mode must be remote, onsite, or hybrid.');
    filter.workMode = req.query.workMode;
  }
  const location = queryText(req.query.location, 'Location');
  if (location) filter.location = { $regex: escapeRegex(location), $options: 'i' };
  const experience = queryText(req.query.experience, 'Experience');
  if (experience) filter.experience = { $regex: escapeRegex(experience), $options: 'i' };
  const requestedSkills = queryText(req.query.skills, 'Skills');
  if (requestedSkills) {
    const skills = requestedSkills.split(',').map((skill) => skill.trim().toLowerCase()).filter(Boolean);
    if (skills.length) filter.skills = { $all: [...new Set(skills)] };
  }
  const query = queryText(req.query.q, 'Search query');
  if (query) {
    const term = new RegExp(escapeRegex(query), 'i');
    const matchingCompanies = await Company.find({ name: term }).distinct('_id');
    filter.$or = [{ title: term }, { description: term }, { skills: term }, { companyId: { $in: matchingCompanies } }];
  }
  const total = await Job.countDocuments(filter);
  const pages = Math.ceil(total / limit);
  const jobs = await Job.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).populate('companyId', 'name location logo').lean();
  res.json({ jobs, page, pages, total });
});
export const getPublicJob = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');
  const job = await Job.findOne({ _id: req.params.id, status: 'open', deadline: { $gt: new Date() } }).populate('companyId', 'name location logo').lean();
  if (!job) throw httpError(404, 'Job not found.');
  let hasApplied = false;
  if (req.user && req.user.role === 'candidate') {
    hasApplied = await Application.exists({ jobId: job._id, candidateId: req.user.id }).then(Boolean);
  }
  res.json({ job, hasApplied });
});
export const getOwnedJob = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');
  const job = await Job.findById(req.params.id).populate('companyId', 'name location logo').lean();
  if (!job) throw httpError(404, 'Job not found.');
  if (!await Company.exists({ _id: job.companyId?._id || job.companyId, ownerId: req.user.id })) throw httpError(403, 'You do not own this job.');
  res.json({ job });
});

export const listApplicants = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');
  const job = await Job.findById(req.params.id).populate('companyId', 'name ownerId').lean();
  if (!job) throw httpError(404, 'Job not found.');
  if (String(job.companyId?.ownerId) !== String(req.user.id)) throw httpError(403, 'You do not own this job.');
  const statuses = ['applied', 'shortlisted', 'interview', 'rejected'];
  const counts = Object.fromEntries(await Promise.all(statuses.map(async (status) => [status, await Application.countDocuments({ jobId: job._id, status })])));
  if (req.query.status && !statuses.includes(req.query.status)) throw httpError(400, 'Status must be applied, shortlisted, interview, or rejected.');
  const applications = await Application.find({ jobId: job._id, ...(req.query.status ? { status: req.query.status } : {}) }).sort({ createdAt: -1 }).lean();
  const candidateIds = applications.map((application) => application.candidateId);
  const [users, profiles] = await Promise.all([
    User.find({ _id: { $in: candidateIds } }).select('name email').lean(),
    CandidateProfile.find({ userId: { $in: candidateIds } }).lean()
  ]);
  const userById = new Map(users.map((user) => [String(user._id), user]));
  const profileById = new Map(profiles.map((profile) => [String(profile.userId), profile]));
  res.json({ job: { id: job._id, title: job.title, company: job.companyId?.name }, counts, total: applications.length, applicants: applications.map((application) => {
    const candidate = userById.get(String(application.candidateId));
    const profile = profileById.get(String(application.candidateId)) || {};
    return { id: application._id, status: application.status, notes: application.notes, coverLetter: application.coverLetter, resumeUrl: application.resumeUrl, createdAt: application.createdAt,
      candidate: candidate ? { id: candidate._id, name: candidate.name, email: candidate.email, profile: { headline: profile.headline || '', phone: profile.phone || '', skills: profile.skills || [], education: profile.education || [], experience: profile.experience || [], links: profile.links || {} } } : null };
  }) });
});
