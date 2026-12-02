import { CandidateProfile } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const urlPattern = /^https?:\/\/\S+$/i;

function validateProfile(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw httpError(400, 'Provide profile details.');
  const out = {};

  if (body.phone !== undefined) {
    out.phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    if (out.phone.length > 30) throw httpError(400, 'Phone must be 30 characters or fewer.');
  }
  if (body.headline !== undefined) {
    out.headline = typeof body.headline === 'string' ? body.headline.trim() : '';
    if (out.headline.length > 180) throw httpError(400, 'Headline must be 180 characters or fewer.');
  }
  if (body.education !== undefined) {
    if (!Array.isArray(body.education)) throw httpError(400, 'Education must be a list.');
    if (body.education.length > 10) throw httpError(400, 'No more than 10 education entries.');
    out.education = body.education.map((entry) => {
      if (!entry || typeof entry !== 'object') throw httpError(400, 'Each education entry must be an object.');
      return {
        institution: typeof entry.institution === 'string' ? entry.institution.trim().slice(0, 160) : '',
        degree: typeof entry.degree === 'string' ? entry.degree.trim().slice(0, 120) : '',
        year: typeof entry.year === 'number' && entry.year >= 1900 && entry.year <= 2200 ? entry.year : undefined
      };
    });
  }
  if (body.skills !== undefined) {
    if (!Array.isArray(body.skills) && typeof body.skills !== 'string') throw httpError(400, 'Skills must be a list or a comma-separated string.');
    const raw = Array.isArray(body.skills) ? body.skills : body.skills.split(',');
    const skills = raw.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
    if (skills.length > 30) throw httpError(400, 'Choose no more than 30 skills.');
    if (skills.some((s) => s.length > 60)) throw httpError(400, 'Each skill must be 60 characters or fewer.');
    out.skills = [...new Set(skills)];
  }
  if (body.experience !== undefined) {
    if (!Array.isArray(body.experience)) throw httpError(400, 'Experience must be a list.');
    if (body.experience.length > 20) throw httpError(400, 'No more than 20 experience entries.');
    out.experience = body.experience.map((entry) => {
      if (!entry || typeof entry !== 'object') throw httpError(400, 'Each experience entry must be an object.');
      return {
        company: typeof entry.company === 'string' ? entry.company.trim().slice(0, 160) : '',
        role: typeof entry.role === 'string' ? entry.role.trim().slice(0, 120) : '',
        duration: typeof entry.duration === 'string' ? entry.duration.trim().slice(0, 80) : '',
        description: typeof entry.description === 'string' ? entry.description.trim().slice(0, 2000) : ''
      };
    });
  }
  if (body.links !== undefined) {
    if (!body.links || typeof body.links !== 'object' || Array.isArray(body.links)) throw httpError(400, 'Links must be an object.');
    out.links = {};
    for (const key of ['github', 'linkedin', 'portfolio']) {
      const val = typeof body.links[key] === 'string' ? body.links[key].trim() : '';
      if (val && !urlPattern.test(val)) throw httpError(400, key[0].toUpperCase() + key.slice(1) + ' must be a valid http or https URL.');
      out.links[key] = val;
    }
  }
  return out;
}

export const getMyProfile = asyncHandler(async (req, res) => {
  let profile = await CandidateProfile.findOne({ userId: req.user.id });
  if (!profile) {
    profile = await CandidateProfile.create({ userId: req.user.id });
  }
  res.json({ profile });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const updates = validateProfile(req.body);
  // Never allow userId or resumeUrl from body
  delete updates.userId;
  delete updates.resumeUrl;
  let profile = await CandidateProfile.findOne({ userId: req.user.id });
  if (!profile) {
    profile = await CandidateProfile.create({ userId: req.user.id });
  }
  Object.assign(profile, updates);
  await profile.save();
  res.json({ profile });
});

export const uploadResume = asyncHandler(async (req, res) => {
  // Check Cloudinary config at call time
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw httpError(500, 'Resume storage is not configured.');
  }

  if (!req.file) throw httpError(400, 'Attach a resume file.');

  // Check PDF mimetype
  if (req.file.mimetype !== 'application/pdf') throw httpError(400, 'Only PDF files are accepted.');

  // Check %PDF magic bytes
  if (!req.file.buffer || req.file.buffer.length < 4 ||
      req.file.buffer[0] !== 0x25 || req.file.buffer[1] !== 0x50 ||
      req.file.buffer[2] !== 0x44 || req.file.buffer[3] !== 0x46) {
    throw httpError(400, 'The file does not appear to be a valid PDF.');
  }

  // Dynamic import cloudinary
  const cloudinary = (await import('cloudinary')).v2;
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET
  });

  // Get current profile to find old asset
  let profile = await CandidateProfile.findOne({ userId: req.user.id });
  if (!profile) {
    profile = await CandidateProfile.create({ userId: req.user.id });
  }
  const oldUrl = profile.resumeUrl;

  // Upload via upload_stream
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'resumes', resource_type: 'raw', format: 'pdf' },
      (error, result) => error ? reject(error) : resolve(result)
    );
    stream.end(req.file.buffer);
  });

  profile.resumeUrl = result.secure_url;
  await profile.save();

  // Try to delete old asset (best effort)
  if (oldUrl) {
    try {
      // Extract public_id from old URL
      const match = oldUrl.match(/\/resumes\/([^/.]+)/);
      if (match) {
        await cloudinary.uploader.destroy('resumes/' + match[1], { resource_type: 'raw' });
      }
    } catch { /* Best effort deletion */ }
  }

  res.json({ profile, resumeUrl: result.secure_url });
});
