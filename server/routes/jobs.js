const express = require('express');
const Job = require('../models/Job');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/jobs - Get all jobs (public)
router.get('/', async (req, res) => {
  try {
    const { search, location, type } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } }
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (type) {
      query.type = type;
    }

    const jobs = await Job.find(query)
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error fetching jobs.' });
  }
});

// GET /api/jobs/:id - Get single job (public)
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email');
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/jobs - Create job (admin only)
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { title, company, location, salary, type, skills, description } = req.body;

    const job = await Job.create({
      title,
      company,
      location,
      salary,
      type,
      skills: Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim()),
      description,
      postedBy: req.user.id
    });

    res.status(201).json({ message: 'Job posted successfully!', job });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error creating job.' });
  }
});

// PUT /api/jobs/:id - Update job (admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { title, company, location, salary, type, skills, description } = req.body;

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      {
        title,
        company,
        location,
        salary,
        type,
        skills: Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim()),
        description
      },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    res.json({ message: 'Job updated successfully!', job });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating job.' });
  }
});

// DELETE /api/jobs/:id - Delete job (admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }
    res.json({ message: 'Job deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting job.' });
  }
});

module.exports = router;
