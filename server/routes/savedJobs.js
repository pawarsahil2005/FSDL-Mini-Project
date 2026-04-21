const express = require('express');
const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const { verifyToken, isStudent } = require('../middleware/auth');

const router = express.Router();

// POST /api/saved-jobs - Save a job (student only)
router.post('/', verifyToken, isStudent, async (req, res) => {
  try {
    const { jobId } = req.body;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    // Check if already saved
    const existing = await SavedJob.findOne({ userId: req.user.id, jobId });
    if (existing) {
      return res.status(400).json({ message: 'Job already saved.' });
    }

    await SavedJob.create({ userId: req.user.id, jobId });
    res.status(201).json({ message: 'Job saved successfully!' });
  } catch (error) {
    console.error('Save job error:', error);
    res.status(500).json({ message: 'Server error saving job.' });
  }
});

// GET /api/saved-jobs - Get all saved jobs (student only)
router.get('/', verifyToken, isStudent, async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({ userId: req.user.id })
      .populate({
        path: 'jobId',
        populate: { path: 'postedBy', select: 'name' }
      })
      .sort({ createdAt: -1 });

    res.json(savedJobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching saved jobs.' });
  }
});

// GET /api/saved-jobs/ids - Get just the saved job IDs (for quick checks)
router.get('/ids', verifyToken, isStudent, async (req, res) => {
  try {
    const saved = await SavedJob.find({ userId: req.user.id }).select('jobId');
    const ids = saved.map(s => s.jobId.toString());
    res.json(ids);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/saved-jobs/:jobId - Unsave a job (student only)
router.delete('/:jobId', verifyToken, isStudent, async (req, res) => {
  try {
    const result = await SavedJob.findOneAndDelete({
      userId: req.user.id,
      jobId: req.params.jobId
    });

    if (!result) {
      return res.status(404).json({ message: 'Saved job not found.' });
    }

    res.json({ message: 'Job removed from saved!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error removing saved job.' });
  }
});

module.exports = router;
