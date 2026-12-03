import mongoose from 'mongoose';
import { User, Job, Application, Company } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const escapeRegex = (value) => value.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');

function pageQuery(value, fallback, maximum = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (!Number.isFinite(number) || !Number.isInteger(number)) return fallback;
  if (number < 1) return 1;
  if (number > maximum) return maximum;
  return number;
}

export const getStats = asyncHandler(async (req, res) => {
  const [users, jobs, applications, companies] = await Promise.all([
    User.aggregate([
      { $group: { _id: { role: '$role', isActive: '$isActive' }, count: { $sum: 1 } } }
    ]),
    Job.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Company.countDocuments()
  ]);

  const usersByRole = { candidate: 0, employer: 0, admin: 0 };
  let activeUsers = 0;
  let deactivatedUsers = 0;
  for (const bucket of users) {
    usersByRole[bucket._id.role] = (usersByRole[bucket._id.role] || 0) + bucket.count;
    if (bucket._id.isActive) activeUsers += bucket.count;
    else deactivatedUsers += bucket.count;
  }
  const totalUsers = activeUsers + deactivatedUsers;

  const jobsByStatus = { open: 0, closed: 0 };
  for (const bucket of jobs) jobsByStatus[bucket._id] = bucket.count;

  const applicationsByStatus = { applied: 0, shortlisted: 0, interview: 0, rejected: 0 };
  let totalApplications = 0;
  for (const bucket of applications) {
    applicationsByStatus[bucket._id] = bucket.count;
    totalApplications += bucket.count;
  }

  res.json({
    users: { total: totalUsers, byRole: usersByRole, active: activeUsers, deactivated: deactivatedUsers },
    jobs: { total: jobsByStatus.open + jobsByStatus.closed, byStatus: jobsByStatus },
    applications: { total: totalApplications, byStatus: applicationsByStatus },
    companies
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const page = pageQuery(req.query.page, 1);
  const limit = pageQuery(req.query.limit, 20, 50);

  const filter = {};
  if (req.query.q) {
    const term = new RegExp(escapeRegex(String(req.query.q).trim()), 'i');
    filter.$or = [{ name: term }, { email: term }];
  }
  if (req.query.role && ['candidate', 'employer', 'admin'].includes(req.query.role)) {
    filter.role = req.query.role;
  }
  if (req.query.status === 'active') filter.isActive = true;
  else if (req.query.status === 'inactive') filter.isActive = false;

  const total = await User.countDocuments(filter);
  const pages = Math.ceil(total / limit);
  const users = await User.find(filter)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  res.json({ users, page, pages, total });
});

export const toggleUserActive = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');

  const { isActive } = req.body || {};
  if (typeof isActive !== 'boolean') throw httpError(400, 'isActive must be a boolean.');

  if (String(req.params.id) === String(req.user._id)) {
    throw httpError(400, 'You cannot change your own active status.');
  }

  const target = await User.findById(req.params.id).select('-passwordHash');
  if (!target) throw httpError(404, 'User not found.');

  if (target.role === 'admin') {
    throw httpError(403, 'You cannot change another administrator\'s status.');
  }

  target.isActive = isActive;
  await target.save();

  res.json({ user: target });
});

export const listJobs = asyncHandler(async (req, res) => {
  const page = pageQuery(req.query.page, 1);
  const limit = pageQuery(req.query.limit, 20, 50);

  const filter = {};
  if (req.query.q) {
    const term = new RegExp(escapeRegex(String(req.query.q).trim()), 'i');
    filter.$or = [{ title: term }];
  }
  if (req.query.status && ['open', 'closed'].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const total = await Job.countDocuments(filter);
  const pages = Math.ceil(total / limit);
  const jobs = await Job.find(filter)
    .populate('companyId', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const jobIds = jobs.map((j) => j._id);
  const counts = await Application.aggregate([
    { $match: { jobId: { $in: jobIds } } },
    { $group: { _id: '$jobId', count: { $sum: 1 } } }
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  res.json({
    jobs: jobs.map((j) => ({ ...j, applicantCount: countMap.get(String(j._id)) || 0 })),
    page, pages, total
  });
});

export const deleteJob = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');

  const job = await Job.findById(req.params.id);
  if (!job) throw httpError(404, 'Job not found.');

  await Application.deleteMany({ jobId: job._id });
  await job.deleteOne();

  res.json({ message: 'Job and its applications have been deleted.' });
});
