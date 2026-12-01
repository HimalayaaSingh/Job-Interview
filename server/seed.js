import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './src/config/db.js';
import { User, CandidateProfile, Company, Job, Application, Notification } from './src/models/index.js';

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

try {
  await connectDB();
  console.warn('WARNING: this seed script will delete all existing portal data before inserting demo records.');
  await Promise.all([
    Notification.deleteMany({}), Application.deleteMany({}), Job.deleteMany({}),
    CandidateProfile.deleteMany({}), Company.deleteMany({}), User.deleteMany({})
  ]);

  const passwordHash = await bcrypt.hash('Password@123', 12);
  const [admin, employerA, employerB, employerC, candidate] = await User.create([
    { name: 'Portal Administrator', email: 'admin@jobportal.com', passwordHash, role: 'admin' },
    { name: 'Maya Shah', email: 'employer@jobportal.com', passwordHash, role: 'employer' },
    { name: 'Arjun Rao', email: 'employer2@jobportal.com', passwordHash, role: 'employer' },
    { name: 'Nisha Iyer', email: 'employer3@jobportal.com', passwordHash, role: 'employer' },
    { name: 'Aarav Mehta', email: 'candidate@jobportal.com', passwordHash, role: 'candidate' }
  ]);
  const [northstar, fieldnote, merit] = await Company.create([
    { ownerId: employerA.id, name: 'Northstar Analytics', description: 'A data and research company helping teams make clearer decisions.', website: 'https://example.com/northstar', location: 'Bengaluru, India' },
    { ownerId: employerB.id, name: 'Fieldnote Studio', description: 'A product design and software studio building useful digital services.', website: 'https://example.com/fieldnote', location: 'Pune, India' },
    { ownerId: employerC.id, name: 'Merit Health Systems', description: 'Technology and operations for accessible, reliable healthcare.', website: 'https://example.com/merit', location: 'Hyderabad, India' }
  ]);

  await CandidateProfile.create({
    userId: candidate.id, phone: '+91 98765 43210', headline: 'Computer science student interested in product engineering',
    education: [{ institution: 'National Institute of Technology, Jaipur', degree: 'B.Tech, Computer Science', year: 2027 }],
    skills: ['javascript', 'react', 'node.js', 'mongodb', 'sql'],
    experience: [{ company: 'Campus Computing Club', role: 'Web Development Volunteer', duration: 'Jan 2025 – Present', description: 'Built and maintained event registration pages for student programs.' }],
    links: { github: 'https://github.com/example', linkedin: 'https://linkedin.com/in/example', portfolio: 'https://example.com' }
  });

  const jobRows = [
    [northstar, 'Junior Data Analyst', 'job', 'Bengaluru, India', 'hybrid', ['sql', 'python', 'excel'], '₹5–7 LPA', '0–1 years', 'Support product and research teams by cleaning datasets, building dashboards, and documenting recurring analysis. Applicants should be comfortable with SQL and explaining findings to non-technical colleagues.', '2027-01-15'],
    [northstar, 'Data Science Intern', 'internship', 'Remote, India', 'remote', ['python', 'pandas', 'statistics'], '₹25,000 / month', 'Fresher', 'Work with an analyst to prepare datasets, test simple models, and write clear notes about results. This is a six-month paid internship with weekly mentoring.', '2027-01-18'],
    [northstar, 'Frontend Engineering Intern', 'internship', 'Bengaluru, India', 'hybrid', ['react', 'javascript', 'css'], '₹30,000 / month', 'Fresher', 'Help ship accessible product interfaces using React. You will pair with engineers, review small pull requests, and learn the team delivery process.', '2027-01-20'],
    [fieldnote, 'Associate Product Designer', 'job', 'Pune, India', 'onsite', ['figma', 'prototyping', 'user research'], '₹6–9 LPA', '0–2 years', 'Collaborate with researchers and engineers on web products, from early flows through polished interaction details. A portfolio showing your process is expected.', '2027-01-12'],
    [fieldnote, 'Product Design Intern', 'internship', 'Remote, India', 'remote', ['figma', 'visual design', 'wireframing'], '₹20,000 / month', 'Fresher', 'Assist on user flows, prototypes, and design QA for client projects. The internship includes regular portfolio reviews and feedback from senior designers.', '2027-01-25'],
    [fieldnote, 'Full Stack Developer', 'job', 'Pune, India', 'hybrid', ['react', 'node.js', 'mongodb'], '₹8–12 LPA', '1–3 years', 'Build and maintain customer-facing applications across the React and Node stack. You will take features from a short brief to deployment and help improve code quality.', '2027-01-28'],
    [merit, 'Software Engineering Intern', 'internship', 'Hyderabad, India', 'onsite', ['javascript', 'react', 'git'], '₹28,000 / month', 'Fresher', 'Contribute to internal tools used by care operations teams. Interns complete a scoped project with code review and a named mentor.', '2027-01-22'],
    [merit, 'Operations Associate', 'job', 'Hyderabad, India', 'onsite', ['communication', 'excel', 'operations'], '₹4–6 LPA', '0–2 years', 'Coordinate implementation tasks with clinics and internal teams, maintain accurate records, and help resolve day-to-day workflow issues.', '2027-02-02'],
    [merit, 'Data Operations Intern', 'internship', 'Remote, India', 'remote', ['excel', 'sql', 'data quality'], '₹18,000 / month', 'Fresher', 'Review and reconcile structured records, document quality issues, and prepare simple SQL reports under the guidance of the operations analytics team.', '2027-02-05']
  ];
  const jobs = await Job.create(jobRows.map(([company, title, type, location, workMode, skills, salary, experience, description, deadline]) => ({
    companyId: company.id, title, type, location, workMode, skills, salary, experience,
    description, eligibility: 'Currently enrolled in or recently graduated from a relevant program. Clear written communication is required.',
    deadline: new Date(deadline), status: 'open'
  })));

  await Application.create([
    { jobId: jobs[0].id, candidateId: candidate.id, resumeUrl: 'https://example.com/sample-resume.pdf', coverLetter: 'I am interested in applying my SQL and reporting experience to this role.', status: 'shortlisted' },
    { jobId: jobs[2].id, candidateId: candidate.id, resumeUrl: 'https://example.com/sample-resume.pdf', coverLetter: 'I have built React interfaces for student projects and would value the opportunity to learn from your team.', status: 'applied' }
  ]);

  console.log('Seed complete. Demo credentials (all accounts): Password@123');
  console.log('Admin:     admin@jobportal.com');
  console.log('Employer:  employer@jobportal.com');
  console.log('Employer:  employer2@jobportal.com');
  console.log('Employer:  employer3@jobportal.com');
  console.log('Candidate: candidate@jobportal.com');
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
