const express = require('express');
const { body } = require('express-validator');
const commentController = require('../controllers/commentController');
const { authMiddleware } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

// Public: komentar per project & tambah komentar
router.get('/project/:projectId', commentController.getByProjectId);
router.post(
  '/',
  [
    body('project_id').isInt().withMessage('project_id harus number'),
    body('visitor_name').trim().notEmpty().withMessage('Nama wajib diisi').isLength({ max: 100 }),
    body('content').trim().notEmpty().withMessage('Komentar wajib diisi'),
  ],
  validate,
  commentController.create
);

// Admin: semua komentar & hapus
router.get('/admin/all', authMiddleware, commentController.getAll);
router.delete('/:id', authMiddleware, commentController.remove);

module.exports = router;
