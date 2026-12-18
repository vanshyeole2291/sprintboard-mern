const Project = require('../models/Project');
const { Task } = require('../models/Task');

async function getDashboard(req, res, next) {
  try {
    const now = new Date();

    const [
      totalProjects,
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      recentTasks,
      projects,
      taskCountsByProject,
    ] = await Promise.all([
      Project.countDocuments(),
      Task.countDocuments(),
      Task.countDocuments({ status: 'Completed' }),
      Task.countDocuments({ status: 'In Progress' }),
      Task.countDocuments({
        status: { $ne: 'Completed' },
        dueDate: { $ne: null, $lt: now },
      }),
      Task.find()
        .populate('project', 'name')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Project.find().sort({ createdAt: -1 }).lean(),
      Task.aggregate([
        {
          $group: {
            _id: '$project',
            total: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const countsMap = new Map(
      taskCountsByProject.map((item) => [
        String(item._id),
        { total: item.total, completed: item.completed },
      ])
    );

    const projectProgress = projects.map((proj) => {
      const stats = countsMap.get(String(proj._id)) || { total: 0, completed: 0 };
      const progress = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
      return {
        _id: proj._id,
        name: proj.name,
        totalTasks: stats.total,
        completedTasks: stats.completed,
        progress,
      };
    });

    res.json({
      summary: {
        totalProjects,
        totalTasks,
        completedTasks,
        inProgressTasks,
        overdueTasks,
      },
      recentTasks,
      projectProgress,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboard };
