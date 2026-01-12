const express = require('express');
const db = require('../config/database');
const { authenticateToken, isSupervisor } = require('../middleware/auth');
const router = express.Router();

// Submit a new form
router.post('/', authenticateToken, (req, res) => {
  const { title, description, fields } = req.body;
  const user_id = req.user.id;
  const supervisor_id = req.user.supervisor_id;

  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  if (!supervisor_id) {
    return res.status(400).json({ error: 'No supervisor assigned to your account' });
  }

  db.run(
    'INSERT INTO forms (title, description, user_id, supervisor_id) VALUES (?, ?, ?, ?)',
    [title, description, user_id, supervisor_id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to submit form' });
      }

      const form_id = this.lastID;

      // Insert custom fields if provided
      if (fields && Array.isArray(fields)) {
        const stmt = db.prepare('INSERT INTO form_fields (form_id, field_name, field_value) VALUES (?, ?, ?)');
        fields.forEach(field => {
          stmt.run(form_id, field.name, field.value);
        });
        stmt.finalize();
      }

      res.status(201).json({ message: 'Form submitted successfully', formId: form_id });
    }
  );
});

// Get user's own forms
router.get('/my-forms', authenticateToken, (req, res) => {
  db.all(
    `SELECT f.*, u.username as supervisor_name
     FROM forms f
     LEFT JOIN users u ON f.supervisor_id = u.id
     WHERE f.user_id = ?
     ORDER BY f.submitted_at DESC`,
    [req.user.id],
    (err, forms) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      res.json(forms);
    }
  );
});

// Get forms pending approval (for supervisors)
router.get('/pending', authenticateToken, isSupervisor, (req, res) => {
  db.all(
    `SELECT f.*, u.username as submitter_name, u.email as submitter_email
     FROM forms f
     JOIN users u ON f.user_id = u.id
     WHERE f.supervisor_id = ? AND f.status = 'pending'
     ORDER BY f.submitted_at DESC`,
    [req.user.id],
    (err, forms) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      res.json(forms);
    }
  );
});

// Get all forms for supervisor (with filter)
router.get('/supervised', authenticateToken, isSupervisor, (req, res) => {
  const status = req.query.status;
  let query = `
    SELECT f.*, u.username as submitter_name, u.email as submitter_email
    FROM forms f
    JOIN users u ON f.user_id = u.id
    WHERE f.supervisor_id = ?
  `;
  const params = [req.user.id];

  if (status) {
    query += ' AND f.status = ?';
    params.push(status);
  }

  query += ' ORDER BY f.submitted_at DESC';

  db.all(query, params, (err, forms) => {
    if (err) {
      return res.status(500).json({ error: 'Server error' });
    }
    res.json(forms);
  });
});

// Get form details with fields
router.get('/:id', authenticateToken, (req, res) => {
  const formId = req.params.id;

  db.get(
    `SELECT f.*,
            u1.username as submitter_name, u1.email as submitter_email,
            u2.username as supervisor_name, u2.email as supervisor_email
     FROM forms f
     JOIN users u1 ON f.user_id = u1.id
     JOIN users u2 ON f.supervisor_id = u2.id
     WHERE f.id = ?`,
    [formId],
    (err, form) => {
      if (err || !form) {
        return res.status(404).json({ error: 'Form not found' });
      }

      // Check if user has permission to view this form
      if (form.user_id !== req.user.id && form.supervisor_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Get custom fields
      db.all('SELECT field_name, field_value FROM form_fields WHERE form_id = ?', [formId], (err, fields) => {
        if (err) {
          return res.status(500).json({ error: 'Server error' });
        }
        form.fields = fields;
        res.json(form);
      });
    }
  );
});

// Approve form
router.post('/:id/approve', authenticateToken, isSupervisor, (req, res) => {
  const formId = req.params.id;

  db.run(
    'UPDATE forms SET status = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ? AND supervisor_id = ? AND status = ?',
    ['approved', formId, req.user.id, 'pending'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Form not found or already reviewed' });
      }
      res.json({ message: 'Form approved successfully' });
    }
  );
});

// Reject form
router.post('/:id/reject', authenticateToken, isSupervisor, (req, res) => {
  const formId = req.params.id;
  const { reason } = req.body;

  db.run(
    'UPDATE forms SET status = ?, rejection_reason = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ? AND supervisor_id = ? AND status = ?',
    ['rejected', reason || 'No reason provided', formId, req.user.id, 'pending'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Form not found or already reviewed' });
      }
      res.json({ message: 'Form rejected successfully' });
    }
  );
});

module.exports = router;
