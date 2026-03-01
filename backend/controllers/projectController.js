const db = require('../config/db');
const path = require('path');
const fs = require('fs');

async function getAll(req, res) {
  try {
    const [rows] = await db.execute(
      'SELECT id, title, description, media_type, media_path, created_at FROM projects ORDER BY created_at DESC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

async function getById(req, res) {
  try {
    const [rows] = await db.execute(
      'SELECT id, title, description, media_type, media_path, created_at FROM projects WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Project tidak ditemukan.' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

async function create(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File media wajib diupload.' });
    }
    const { title, description, media_type } = req.body;
    const media_path = '/uploads/' + req.file.filename;
    const [result] = await db.execute(
      'INSERT INTO projects (title, description, media_type, media_path) VALUES (?, ?, ?, ?)',
      [title, description || '', media_type || 'image', media_path]
    );
    res.status(201).json({ success: true, id: result.insertId, message: 'Project berhasil ditambah.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    const { title, description, media_type } = req.body;
    let media_path = null;

    const [existing] = await db.execute('SELECT media_path FROM projects WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Project tidak ditemukan.' });
    }

    if (req.file) {
      media_path = '/uploads/' + req.file.filename;
      const oldPath = path.join(__dirname, '..', 'uploads', path.basename(existing[0].media_path));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    } else {
      media_path = existing[0].media_path;
    }

    await db.execute(
      'UPDATE projects SET title = ?, description = ?, media_type = ?, media_path = ? WHERE id = ?',
      [title, description || '', media_type || 'image', media_path, id]
    );
    res.json({ success: true, message: 'Project berhasil diupdate.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

async function remove(req, res) {
  try {
    const [rows] = await db.execute('SELECT media_path FROM projects WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Project tidak ditemukan.' });
    }
    await db.execute('DELETE FROM projects WHERE id = ?', [req.params.id]);
    const filePath = path.join(__dirname, '..', 'uploads', path.basename(rows[0].media_path));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.json({ success: true, message: 'Project berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { getAll, getById, create, update, remove };
