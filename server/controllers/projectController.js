const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const Joi = require('joi');

const projectSchema = Joi.object({
  name: Joi.string().required().max(100),
  description: Joi.string().max(500),
  color: Joi.string()
});

const hasMember = (project, userId) =>
  project.members.some((member) => member.toString() === userId.toString());

const isAdminUser = (req) => req.userObj?.role === 'admin';

exports.createProject = async (req, res) => {
  try {
    const { error, value } = projectSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const project = new Project({
      ...value,
      admin: req.user.id,
      members: [req.user.id]
    });

    await project.save();
    await project.populate(['admin', 'members']);

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjects = async (req, res) => {
  try {
    let projects;

    if (isAdminUser(req)) {
      projects = await Project.find({}).populate(['admin', 'members']);
    } else {
      const assignedProjectIds = await Task.find({ assignedTo: req.user.id }).distinct('project');

      projects = await Project.find({
        $or: [
          { members: req.user.id },
          { _id: { $in: assignedProjectIds } }
        ]
      }).populate(['admin', 'members']);
    }

    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate(['admin', 'members']);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (isAdminUser(req)) {
      return res.status(200).json(project);
    }

    const assignedTask = await Task.findOne({
      project: req.params.id,
      assignedTo: req.user.id
    }).select('_id');

    if (
      project.admin._id.toString() !== req.user.id &&
      !project.members.some((member) => member._id.toString() === req.user.id) &&
      !assignedTask
    ) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!isAdminUser(req)) {
      return res.status(403).json({ message: 'Only admin can update project' });
    }

    const { error, value } = projectSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    Object.assign(project, value);
    project.updatedAt = Date.now();
    await project.save();
    await project.populate(['admin', 'members']);

    res.status(200).json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!isAdminUser(req)) {
      return res.status(403).json({ message: 'Only admin can delete project' });
    }

    await Project.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!isAdminUser(req)) {
      return res.status(403).json({ message: 'Only admin can add members' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (hasMember(project, user._id)) {
      return res.status(400).json({ message: 'User already in project' });
    }

    project.members.push(user._id);
    await project.save();
    await project.populate(['admin', 'members']);

    res.status(200).json({
      message: 'Member added successfully',
      project
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    
    if (!memberId) {
      return res.status(400).json({ message: 'Member ID is required' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!isAdminUser(req)) {
      return res.status(403).json({ message: 'Only admin can remove members' });
    }

    if (project.admin.toString() === memberId) {
      return res.status(400).json({ message: 'Project admin cannot be removed' });
    }

    project.members = project.members.filter(m => m.toString() !== memberId);
    await project.save();
    await project.populate(['admin', 'members']);

    res.status(200).json({
      message: 'Member removed successfully',
      project
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
