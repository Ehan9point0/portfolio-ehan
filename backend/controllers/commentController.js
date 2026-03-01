const db = require('../config/db');

async function getByProjectId(req, res) {
  try {
    const [rows] = await db.execute(
      'SELECT id, project_id, visitor_name, content, created_at FROM comments WHERE project_id = ? ORDER BY created_at DESC',
      [req.params.projectId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

async function create(req, res) {
  try {
    const { project_id, visitor_name, content } = req.body;
    const [check] = await db.execute('SELECT id FROM projects WHERE id = ?', [project_id]);
    if (check.length === 0) {
      return res.status(404).json({ success: false, message: 'Project tidak ditemukan.' });
    }
    const [result] = await db.execute(
      'INSERT INTO comments (project_id, visitor_name, content) VALUES (?, ?, ?)',
      [project_id, visitor_name, content]
    );
    res.status(201).json({ success: true, id: result.insertId, message: 'Komentar berhasil ditambah.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

async function getAll(req, res) {
  try {
    const [rows] = await db.execute(
      `SELECT c.id, c.project_id, c.visitor_name, c.content, c.created_at, p.title AS project_title 
       FROM comments c LEFT JOIN projects p ON c.project_id = p.id ORDER BY c.created_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

async function remove(req, res) {
  try {
    const [result] = await db.execute('DELETE FROM comments WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Komentar tidak ditemukan.' });
    }
    res.json({ success: true, message: 'Komentar berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
}

module.exports = { getByProjectId, create, getAll, remove };
