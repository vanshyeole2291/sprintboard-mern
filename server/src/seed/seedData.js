require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Project = require('./models/Project');
const { Task } = require('./models/Task');

async function seed() {
  try {
    await connectDB(process.env.MONGODB_URI);

    const existingProjects = await Project.countDocuments();
    if (existingProjects > 0) {
      console.log('Database already contains projects. Skipping seed to avoid duplicates.');
      await mongoose.disconnect();
      return;
    }

    const projects = await Project.insertMany([
      {
        name: 'Cloud Migration Q4',
        description: 'Migrate core microservices and databases to managed cloud infrastructure.',
      },
      {
        name: 'Customer Portal v2',
        description: 'Redesign self-service billing, usage analytics, and support ticket workflows.',
      },
      {
        name: 'Internal DevOps Tooling',
        description: 'Automate CI/CD pipelines, environment provisioning, and alerting.',
      },
    ]);

    const now = new Date();
    const day = 24 * 60 * 60 * 1000;

    await Task.insertMany([
      {
        title: 'Audit production VPC subnets',
        description: 'Review CIDR blocks and security group rules before cutover.',
        project: projects[0]._id,
        status: 'Completed',
        priority: 'High',
        dueDate: new Date(now.getTime() - 2 * day),
      },
      {
        title: 'Set up automated MongoDB backups',
        description: 'Configure daily snapshots and verify restore procedure.',
        project: projects[0]._id,
        status: 'In Progress',
        priority: 'High',
        dueDate: new Date(now.getTime() + 3 * day),
      },
      {
        title: 'Document rollback runbook',
        description: 'Write step-by-step DNS and traffic rollback instructions.',
        project: projects[0]._id,
        status: 'To Do',
        priority: 'Medium',
        dueDate: new Date(now.getTime() - 1 * day), // Overdue example
      },
      {
        title: 'Implement invoice PDF export',
        description: 'Add downloadable monthly invoice endpoint and UI button.',
        project: projects[1]._id,
        status: 'Completed',
        priority: 'Medium',
        dueDate: new Date(now.getTime() - 4 * day),
      },
      {
        title: 'Build usage quota progress bar',
        description: 'Display API call consumption against plan limits.',
        project: projects[1]._id,
        status: 'In Progress',
        priority: 'Low',
        dueDate: new Date(now.getTime() + 5 * day),
      },
      {
        title: 'Add GitHub Actions test workflow',
        description: 'Run backend and frontend Vitest suites on every pull request.',
        project: projects[2]._id,
        status: 'To Do',
        priority: 'High',
        dueDate: new Date(now.getTime() + 2 * day),
      },
    ]);

    console.log('Seeded 3 projects and 6 tasks successfully.');
    await mongoose.disconnect();
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

seed();
