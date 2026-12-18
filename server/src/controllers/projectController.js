const mongoose = require('mongoose');
const Project = require('../models/Project');
const { Task } = require('../models/Task');

async function getProjects(req, res, next) {
  try {
    const [projects, taskStats] = await Promise.all([
      Project.find().sort({ createdAt: -1 }).lean(),
      Task.aggregate([
        {
          $group: {
            _id: '$project',
            totalTasks: { $sum: 1 },
            completedTasks: {
              $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const statsMap = new Map(
      taskStats.map((s) => [
        String(s._id),
        { totalTasks: s.totalTasks, completedTasks: s.completedTasks },
      ])
    );

    const enriched = projects.map((project) => {
      const stats = statsMap.get(String(project._id)) || {
        totalTasks: 0,
        completedTasks: 0,
      };
      const progress =
        stats.totalTasks > 0
          ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
          : 0;
      return {
        ...project,
        totalTasks: stats.totalTasks,
        completedTasks: stats.completedTasks,
        progress,
      };
    });

    res.json({ projects: enriched });
  } catch (error) {
    next(error);
  }
}

async function getProjectById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const project = await Project.findById(id).lean();
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const tasks = await Task.find({ project: id }).sort({ createdAt: -1 }).lean();
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      project: {
        ...project,
        totalTasks,
        completedTasks,
        progress,
      },
      tasks,
    });
  } catch (error) {
    next(error);
  }
}

async function createProject(req, res, next) {
  try {
    const { name, description } = req.body;
    const project = await Project.create({ name, description });
    res.status(201).json({
      project: {
        ...project.toObject(),
        totalTasks: 0,
        completedTasks: 0,
        progress: 0,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function updateProject(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.description !== undefined) updates.description = req.body.description;

    const project = await Project.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    res.json({ project });
  } catch (error) {
    next(error);
  }
}

async function deleteProject(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    // Cascade delete associated tasks to prevent orphaned task records
    const deletedTasksResult = await Task.deleteMany({ project: id });

    res.json({
      message: 'Project and associated tasks deleted.',
      deletedTasksCount: deletedTasksResult.deletedCount,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
