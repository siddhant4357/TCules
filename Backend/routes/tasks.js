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

// POST /api/tasks/extract - Extract action items from raw meeting notes using Groq AI
router.post('/extract', async (req, res) => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GROQ_API_KEY is not configured on the server',
    });
  }

  const notesText = typeof req.body?.notesText === 'string' ? req.body.notesText.trim() : '';
  if (!notesText) {
    return res.status(400).json({ error: 'notesText is required' });
  }

  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You extract actionable tasks from meeting notes. Respond ONLY with a JSON object of shape {"tasks":[{"title":string,"description":string,"owner":string|null,"deadline":string|null,"sourceText":string}]}. Rules: Extract every concrete action item or follow-up. Set owner to null if not explicitly assigned (never guess). Set deadline to null if not explicitly mentioned (never invent dates). Keep title concise and action-oriented. Put the matching original snippet in sourceText. Skip headers, attendee lists, and pure discussion points.',
          },
          {
            role: 'user',
            content: notesText,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      return res.status(502).json({
        error: `Groq API request failed (${response.status})`,
        details: errorText,
      });
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content;
    if (!rawContent) {
      return res.status(502).json({ error: 'Empty response from Groq API' });
    }

    const parsed = JSON.parse(rawContent);
    const rawTasks = Array.isArray(parsed) ? parsed : Array.isArray(parsed.tasks) ? parsed.tasks : [];
    const tasks = rawTasks
      .map((item) => normalizeTaskInput({ ...item, status: 'todo' }))
      .filter((task) => task.title.length > 0);

    return res.json({ tasks, model });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to extract tasks with Groq AI',
      details: error.message,
    });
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
