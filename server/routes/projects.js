const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/', authenticate, adminOnly, projectController.createProject);
router.get('/', authenticate, projectController.getProjects);
router.get('/:id', authenticate, projectController.getProjectById);
router.put('/:id', authenticate, adminOnly, projectController.updateProject);
router.delete('/:id', authenticate, adminOnly, projectController.deleteProject);
router.post('/:id/members', authenticate, adminOnly, projectController.addMember);
router.delete('/:id/members', authenticate, adminOnly, projectController.removeMember);

module.exports = router;
