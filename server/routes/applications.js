const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { verifyToken, isAdmin, isStudent } = require('../middleware/auth');

// ── Resume text extraction ──────────────────────────────────────────────────
async function extractTextFromResume(filename) {
  if (!filename) return '';
  const filePath = path.join(__dirname, '../uploads', filename);
  if (!fs.existsSync(filePath)) return '';
  const ext = path.extname(filename).toLowerCase();
  try {
    if (ext === '.pdf') {
      const pdfParseModule = require('pdf-parse');
      const pdfParse = pdfParseModule.default || pdfParseModule;
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text || '';
    } else if (ext === '.docx' || ext === '.doc') {
      const mammoth = require('mammoth');
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value || '';
    }
  } catch (e) {
    console.error('Resume parse error:', e.message);
  }
  return '';
}

// Extract skills mentioned in resume text by matching known tech keywords
function extractSkillsFromText(text) {
  if (!text) return [];
  const KNOWN_SKILLS = [
    'javascript', 'js', 'typescript', 'ts', 'python', 'java', 'c++', 'c#', 'c',
    'ruby', 'go', 'golang', 'rust', 'kotlin', 'swift', 'php', 'scala', 'r',
    'html', 'html5', 'css', 'css3', 'sass', 'scss', 'less',
    'react', 'reactjs', 'react.js', 'angular', 'angularjs', 'vue', 'vuejs', 'vue.js',
    'next.js', 'nextjs', 'nuxt', 'svelte', 'redux', 'zustand',
    'node', 'nodejs', 'node.js', 'express', 'expressjs',
    'django', 'flask', 'fastapi', 'spring', 'laravel', 'rails',
    'mongodb', 'mysql', 'postgresql', 'postgres', 'sqlite', 'redis', 'firebase',
    'graphql', 'rest', 'restful', 'api', 'grpc',
    'docker', 'kubernetes', 'k8s', 'aws', 'azure', 'gcp', 'git', 'github',
    'linux', 'bash', 'shell', 'ci/cd', 'jenkins', 'terraform',
    'machine learning', 'ml', 'deep learning', 'dl', 'tensorflow', 'pytorch',
    'pandas', 'numpy', 'scikit-learn', 'sklearn', 'opencv',
    'excel', 'tableau', 'power bi', 'sql', 'nosql',
    'figma', 'photoshop', 'illustrator', 'ui/ux', 'ui', 'ux'
  ];
  const lower = text.toLowerCase();
  const found = new Set();
  for (const skill of KNOWN_SKILLS) {
    // Use word boundary-like match: skill surrounded by non-alphanumeric chars
    const pattern = new RegExp('(?<![a-z0-9])' + skill.replace(/[.+]/g, '\\$&') + '(?![a-z0-9])', 'i');
    if (pattern.test(lower)) found.add(skill);
  }
  return Array.from(found);
}

const router = express.Router();

// Multer config for resume upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOC files are allowed.'));
    }
  }
});

// POST /api/applications - Apply to a job (student only)
router.post('/', verifyToken, isStudent, upload.single('resume'), async (req, res) => {
  try {
    const { jobId } = req.body;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    // Check duplicate application
    const existingApp = await Application.findOne({ userId: req.user.id, jobId });
    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied for this job.' });
    }

    const application = await Application.create({
      userId: req.user.id,
      jobId,
      resume: req.file ? req.file.filename : ''
    });

    res.status(201).json({ message: 'Application submitted successfully!', application });
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ message: 'Server error submitting application.' });
  }
});

// GET /api/applications/my - Get student's applications
router.get('/my', verifyToken, isStudent, async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user.id })
      .populate({
        path: 'jobId',
        select: 'title company location salary type skills'
      })
      .sort({ createdAt: -1 });

    // Enrich each application with resume-extracted skills
    const enriched = await Promise.all(
      applications.map(async (app) => {
        const obj = app.toObject();
        const resumeText = await extractTextFromResume(obj.resume);
        obj.resumeSkills = extractSkillsFromText(resumeText);
        return obj;
      })
    );

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching applications.' });
  }
});

// GET /api/applications - Get all applications (admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const applications = await Application.find()
      .populate({
        path: 'userId',
        select: 'name email phone skills resume'
      })
      .populate({
        path: 'jobId',
        select: 'title company location skills'
      })
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching applications.' });
  }
});

// GET /api/applications/job/:jobId - Get applications for a specific job (admin only)
router.get('/job/:jobId', verifyToken, isAdmin, async (req, res) => {
  try {
    const applications = await Application.find({ jobId: req.params.jobId })
      .populate({
        path: 'userId',
        select: 'name email phone skills resume'
      })
      .populate({
        path: 'jobId',
        select: 'title company location skills'
      })
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/applications/:id/status - Update application status (admin only)
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Applied', 'Shortlisted', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('userId', 'name email').populate('jobId', 'title company');

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    // Auto-create notification for the student
    if (application.userId && (status === 'Shortlisted' || status === 'Rejected')) {
      const notifType = status === 'Shortlisted' ? 'shortlisted' : 'rejected';
      const emoji = status === 'Shortlisted' ? '🎉' : '😔';
      await Notification.create({
        userId: application.userId._id,
        type: notifType,
        message: `${emoji} Your application for ${application.jobId?.title || 'a job'} at ${application.jobId?.company || 'a company'} has been ${status.toLowerCase()}.`,
        jobTitle: application.jobId?.title || '',
        company: application.jobId?.company || ''
      });
    }

    res.json({ message: `Application ${status.toLowerCase()} successfully!`, application });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating status.' });
  }
});

// GET /api/applications/stats - Get stats (admin)
router.get('/stats/overview', verifyToken, isAdmin, async (req, res) => {
  try {
    const totalApplications = await Application.countDocuments();
    const appliedCount = await Application.countDocuments({ status: 'Applied' });
    const shortlistedCount = await Application.countDocuments({ status: 'Shortlisted' });
    const rejectedCount = await Application.countDocuments({ status: 'Rejected' });
    const totalJobs = await Job.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'student' });

    res.json({
      totalApplications,
      appliedCount,
      shortlistedCount,
      rejectedCount,
      totalJobs,
      totalUsers
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/applications/stats/student - Get student stats
router.get('/stats/student', verifyToken, isStudent, async (req, res) => {
  try {
    const totalApplied = await Application.countDocuments({ userId: req.user.id });
    const shortlisted = await Application.countDocuments({ userId: req.user.id, status: 'Shortlisted' });
    const rejected = await Application.countDocuments({ userId: req.user.id, status: 'Rejected' });
    const pending = await Application.countDocuments({ userId: req.user.id, status: 'Applied' });

    res.json({ totalApplied, shortlisted, rejected, pending });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
