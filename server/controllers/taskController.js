const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const Joi = require('joi');

const taskCreateSchema = Joi.object({
  title: Joi.string().required().max(200),
  description: Joi.string().required().max(1000),
  assignedTo: Joi.string().required(),
  dueDate: Joi.date().required(),
  priority: Joi.string().valid('low', 'medium', 'high').default('medium'),
  status: Joi.string().valid('todo', 'in-progress', 'completed').default('todo'),
  projectId: Joi.string()
});

const taskUpdateSchema = Joi.object({
  title: Joi.string().max(200),
  description: Joi.string().allow('').max(1000),
  assignedTo: Joi.string().allow(''),
  dueDate: Joi.date(),
  priority: Joi.string().valid('low', 'medium', 'high'),
  status: Joi.string().valid('todo', 'in-progress', 'completed')
});

const statusUpdateSchema = Joi.object({
  status: Joi.string().valid('todo', 'in-progress', 'completed').required()
});

const isProjectMember = (project, userId) =>
  project.admin.toString() === userId ||
  project.members.some((member) => member.toString() === userId);

const isAdminUser = (req) => req.userObj?.role === 'admin';

const getProjectIdFromRequest = (req, payload = {}) => req.params.projectId || payload.projectId;

const getProjectForTask = async (req, payload = {}) => {
  const projectId = getProjectIdFromRequest(req, payload);

  if (!projectId) {
    return { error: 'Project ID is required' };
  }

  const project = await Project.findById(projectId);
  if (!project) {
    return { error: 'Project not found' };
  }

  return { project, projectId };
};

const resolveAssignedMember = async (project, assignedTo) => {
  if (!assignedTo) {
    return { member: null };
  }

  const member = await User.findById(assignedTo);
  if (!member) {
    return { error: 'Assigned member not found' };
  }

  const canAssignToUser =
    member.role === 'member' &&
    project.members.some((memberId) => memberId.toString() === assignedTo.toString());

  if (!canAssignToUser) {
    return { error: 'Assigned user must be a team member of this project' };
  }

  return { member };
};

exports.createTask = async (req, res) => {
  try {
    const { error, value } = taskCreateSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    if (!isAdminUser(req)) {
      return res.status(403).json({ message: 'Only admin can create tasks' });
    }

    const projectResult = await getProjectForTask(req, value);
    if (projectResult.error) {
      return res.status(projectResult.error === 'Project not found' ? 404 : 400).json({
        message: projectResult.error
      });
    }

    const assignmentResult = await resolveAssignedMember(projectResult.project, value.assignedTo);
    if (assignmentResult.error) {
      return res.status(400).json({ message: assignmentResult.error });
    }

    const task = new Task({
      title: value.title,
      description: value.description,
      assignedTo: value.assignedTo,
      createdBy: req.user.id,
      status: value.status,
      dueDate: value.dueDate,
      priority: value.priority,
      project: projectResult.projectId
    });

    await task.save();
    await task.populate(['assignedTo', 'createdBy', 'project']);

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find({})
      .populate(['assignedTo', 'createdBy', 'project'])
      .sort({ dueDate: 1, createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id })
      .populate(['assignedTo', 'createdBy', 'project'])
      .sort({ dueDate: 1, createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectTasks = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!isAdminUser(req) && !isProjectMember(project, req.user.id)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const taskQuery = { project: req.params.projectId };
    if (!isAdminUser(req)) {
      taskQuery.assignedTo = req.user.id;
    }

    const tasks = await Task.find(taskQuery)
      .populate(['assignedTo', 'createdBy', 'project'])
      .sort({ dueDate: 1, createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId).populate(['assignedTo', 'createdBy', 'project']);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (isAdminUser(req)) {
      return res.status(200).json(task);
    }

    if (task.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Members can only view their assigned tasks' });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (!isAdminUser(req)) {
      return res.status(403).json({ message: 'Only admin can edit task details' });
    }

    const { error, value } = taskUpdateSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const project = await Project.findById(task.project);
    const assignmentResult = await resolveAssignedMember(project, value.assignedTo);
    if (assignmentResult.error) {
      return res.status(400).json({ message: assignmentResult.error });
    }

    if (value.title !== undefined) task.title = value.title;
    if (value.description !== undefined) task.description = value.description;
    if (value.priority !== undefined) task.priority = value.priority;
    if (value.status !== undefined) task.status = value.status;
    if (value.dueDate !== undefined) task.dueDate = value.dueDate;
    if (value.assignedTo !== undefined) task.assignedTo = value.assignedTo || null;

    task.updatedAt = Date.now();
    await task.save();
    await task.populate(['assignedTo', 'createdBy', 'project']);

    res.status(200).json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { error, value } = statusUpdateSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Only the assigned user can update status
    if (task.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the assigned member can update task status' });
    }

    task.status = value.status;
    task.updatedAt = Date.now();
    await task.save();
    await task.populate(['assignedTo', 'createdBy', 'project']);

    res.status(200).json({
      message: 'Task status updated',
      task
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (!isAdminUser(req)) {
      return res.status(403).json({ message: 'Only admin can delete tasks' });
    }

    await Task.findByIdAndDelete(req.params.taskId);
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const tasks = await Task.find({});

    const stats = {
      totalTasks: tasks.length,
      completedTasks: tasks.filter((task) => task.status === 'completed').length,
      pendingTasks: tasks.filter((task) => task.status !== 'completed').length,
      overdueTasks: tasks.filter((task) => task.isOverdue && task.status !== 'completed').length,
      todoTasks: tasks.filter((task) => task.status === 'todo').length,
      inProgressTasks: tasks.filter((task) => task.status === 'in-progress').length,
      myTasks: tasks.filter((task) => task.assignedTo?.toString() === req.user.id).length,
      myOverdueTasks: tasks.filter((task) => task.assignedTo?.toString() === req.user.id && task.isOverdue && task.status !== 'completed').length
    };

    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
