const express = require('express');
const crypto = require('crypto');
const Task = require('../models/Task');

const router = express.Router();

function normalizeTaskInput(input = {}) {
  return {
    id: input.id || crypto.randomUUID(),
    title: typeof input.title === 'string' ? input.title.trim() : '',
    description: typeof input.description === 'string' ? input.description.trim() : '',
    owner: typeof input.owner === 'string' && input.owner.trim() ? input.owner.trim() : null,
    deadline: typeof input.deadline === 'string' && input.deadline.trim() ? input.deadline.trim() : null,
    status: ['todo', 'in-progress', 'completed'].includes(input.status) ? input.status : 'todo',
    sourceText: typeof input.sourceText === 'string' ? input.sourceText.trim() : '',
    createdAt: input.createdAt || new Date().toISOString(),
  };
}

// GET /api/tasks - Fetch all tasks
router.get('/', async (_req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks', details: error.message });
  }
});

// POST /api/tasks - Create one or multiple tasks
router.post('/', async (req, res) => {
  try {
    const payload = req.body;

    if (Array.isArray(payload)) {
      if (payload.length === 0) {
        return res.status(201).json([]);
      }
      const docs = payload.map(normalizeTaskInput);
      const created = await Task.insertMany(docs);
      return res.status(201).json(created);
    }

    if (payload && Array.isArray(payload.tasks)) {
      if (payload.tasks.length === 0) {
        return res.status(201).json([]);
      }
      const docs = payload.tasks.map(normalizeTaskInput);
      const created = await Task.insertMany(docs);
      return res.status(201).json(created);
    }

    const doc = normalizeTaskInput(payload);
    const created = await Task.create(doc);
    return res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create task(s)', details: error.message });
  }
});

// PATCH /api/tasks/:id - Update a task
router.patch('/:id', async (req, res) => {
  try {
    const allowedFields = ['title', 'description', 'owner', 'deadline', 'status', 'sourceText'];
    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const updated = await Task.findOneAndUpdate(
      { id: req.params.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update task', details: error.message });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Task.findOneAndDelete({ id: req.params.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task', details: error.message });
  }
});

// DELETE /api/tasks - Delete all tasks
router.delete('/', async (_req, res) => {
  try {
    await Task.deleteMany({});
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear tasks', details: error.message });
  }
});

module.exports = router;
