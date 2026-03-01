const express = require('express');
const { body } = require('express-validator');
const projectController = require('../controllers/projectController');
const { authMiddleware } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { upload } = require('../middleware/upload');

const router = express.Router();

// Public
router.get('/', projectController.getAll);
router.get('/:id', projectController.getById);

// Admin only (CRUD)
router.post(
  '/',
  authMiddleware,
  upload.single('media'),
  [
    body('title').trim().notEmpty().withMessage('Judul wajib diisi').isLength({ max: 200 }),
    body('description').optional().trim(),
    body('media_type').optional().isIn(['image', 'video', 'audio']),
  ],
  validate,
  projectController.create
);

router.put(
  '/:id',
  authMiddleware,
  upload.single('media'),
  [
    body('title').trim().notEmpty().withMessage('Judul wajib diisi').isLength({ max: 200 }),
    body('description').optional().trim(),
    body('media_type').optional().isIn(['image', 'video', 'audio']),
  ],
  validate,
  projectController.update
);

router.delete('/:id', authMiddleware, projectController.remove);

module.exports = router;
