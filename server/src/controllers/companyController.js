import { Company } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
const fields = ['name', 'description', 'website', 'logo', 'location'];
function companyInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw httpError(400, 'Provide a company profile.');
  const input = Object.fromEntries(fields.filter((field) => body[field] !== undefined).map((field) => [field, typeof body[field] === 'string' ? body[field].trim() : body[field]]));
  if (typeof input.name !== 'string' || input.name.length < 2) throw httpError(400, 'Company name is required and must be at least 2 characters.');
  if (input.name.length > 160) throw httpError(400, 'Company name must be 160 characters or fewer.');
  if (input.description && input.description.length > 5000) throw httpError(400, 'Company description must be 5000 characters or fewer.');
  if (input.location && input.location.length > 160) throw httpError(400, 'Company location must be 160 characters or fewer.');
  for (const field of ['website', 'logo']) {
    if (input[field] && !/^https?:\/\/\S+$/i.test(input[field])) throw httpError(400, (field === 'website' ? 'Website' : 'Logo URL') + ' must be a valid http or https URL.');
  }
  return input;
}
export const getMine = asyncHandler(async (req, res) => { res.json({ company: await Company.findOne({ ownerId: req.user.id }) }); });
export const createMine = asyncHandler(async (req, res) => {
  if (await Company.exists({ ownerId: req.user.id })) throw httpError(409, 'You already have a company profile. Update it instead.');
  res.status(201).json({ company: await Company.create({ ownerId: req.user.id, ...companyInput(req.body) }) });
});
export const updateMine = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ ownerId: req.user.id });
  if (!company) throw httpError(404, 'Create your company profile before updating it.');
  Object.assign(company, companyInput(req.body));
  await company.save();
  res.json({ company });
});
