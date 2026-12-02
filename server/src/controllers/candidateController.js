import { CandidateProfile } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await CandidateProfile.findOne({ userId: req.user.id }).lean();
  res.json({ profile });
});
