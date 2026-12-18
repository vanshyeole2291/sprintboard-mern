const mongoose = require('mongoose');
const Project = require('../models/Project');
const { Task } = require('../models/Task');

async function getTasks(req, res, next) {
  try {
    const { search, project, status, priority, sortBy } = req.query;
    const filter = {};

    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }

    if (project) {
      if (!mongoose.Types.ObjectId.isValid(project)) {
        return res.status(400).json({ message: 'Invalid project filter ID.' });
      }
      filter.project = project;
    }

    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    let sort = { createdAt: -1 };
    if (sortBy === 'dueDateAsc') {
      sort = { dueDate: 1, createdAt: -1 };
    } else if (sortBy === 'dueDateDesc') {
      sort = { dueDate: -1, createdAt: -1 };
    }

    const tasks = await Task.find(filter)
      .populate('project', 'name')
      .sort(sort)
      .lean();

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
}

async function getTaskById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid task ID.' });
    }

    const task = await Task.findById(id).populate('project', 'name').lean();
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  try {
    const { title, description, project, status, priority, dueDate } = req.body;

    if (!mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const existingProject = await Project.findById(project);
    if (!existingProject) {
      return res.status(404).json({ message: 'Referenced project not found.' });
    }

    const task = await Task.create({
      title,
      description,
      project,
      status,
      priority,
      dueDate: dueDate || null,
    });

    const populated = await Task.findById(task._id).populate('project', 'name').lean();
    res.status(201).json({ task: populated });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid task ID.' });
    }

    const updates = {};
    const allowedFields = ['title', 'description', 'project', 'status', 'priority', 'dueDate'];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.project !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(updates.project)) {
        return res.status(400).json({ message: 'Invalid project ID.' });
      }
      const existingProject = await Project.findById(updates.project);
      if (!existingProject) {
        return res.status(404).json({ message: 'Referenced project not found.' });
      }
    }

    if (updates.dueDate === '') {
      updates.dueDate = null;
    }

    const task = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('project', 'name')
      .lean();

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid task ID.' });
    }

    const task = await Task.findByIdAndDelete(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    res.json({ message: 'Task deleted.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
