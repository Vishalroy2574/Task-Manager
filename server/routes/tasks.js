const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticate, authorize, adminOnly } = require('../middleware/auth');

router.get('/dashboard/stats', authenticate, authorize(['admin']), taskController.getDashboardStats);
router.get('/my', authenticate, authorize(['member']), taskController.getMyTasks);
router.get('/', authenticate, authorize(['admin']), taskController.getAllTasks);
router.post('/', authenticate, authorize(['admin']), taskController.createTask);
router.post('/:projectId/tasks', authenticate, adminOnly, taskController.createTask);
router.get('/:projectId/tasks', authenticate, taskController.getProjectTasks);
router.get('/task/:taskId', authenticate, taskController.getTaskById);
router.put('/task/:taskId', authenticate, taskController.updateTask);
router.patch('/task/:taskId/status', authenticate, taskController.updateTaskStatus);
router.patch('/:taskId/status', authenticate, authorize(['member']), taskController.updateTaskStatus);
router.delete('/task/:taskId', authenticate, adminOnly, taskController.deleteTask);

module.exports = router;
