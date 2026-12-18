import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import createApp from '../src/app';
import Project from '../src/models/Project';
import { Task } from '../src/models/Task';

let mongoServer;
const app = createApp();

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Task.deleteMany({});
  await Project.deleteMany({});
});

describe('SprintBoard API', () => {
  it('GET /api/health returns ok status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('POST /api/projects creates a project and rejects invalid input', async () => {
    const invalid = await request(app).post('/api/projects').send({ name: 'A' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.errors).toBeDefined();

    const valid = await request(app)
      .post('/api/projects')
      .send({ name: 'Cloud Migration', description: 'Move services to cloud' });
    expect(valid.status).toBe(201);
    expect(valid.body.project.name).toBe('Cloud Migration');
  });

  it('POST /api/tasks creates a task and rejects invalid input', async () => {
    const projectRes = await request(app)
      .post('/api/projects')
      .send({ name: 'Backend API' });
    const projectId = projectRes.body.project._id;

    const invalid = await request(app).post('/api/tasks').send({ title: '' });
    expect(invalid.status).toBe(400);

    const valid = await request(app).post('/api/tasks').send({
      title: 'Write unit tests',
      project: projectId,
      priority: 'High',
      status: 'To Do',
    });
    expect(valid.status).toBe(201);
    expect(valid.body.task.title).toBe('Write unit tests');
    expect(valid.body.task.priority).toBe('High');
  });

  it('PATCH /api/tasks/:id updates task status and handles missing records', async () => {
    const projectRes = await request(app)
      .post('/api/projects')
      .send({ name: 'Portal v2' });
    const taskRes = await request(app).post('/api/tasks').send({
      title: 'Build navbar',
      project: projectRes.body.project._id,
    });

    const updated = await request(app)
      .patch(`/api/tasks/${taskRes.body.task._id}`)
      .send({ status: 'Completed' });
    expect(updated.status).toBe(200);
    expect(updated.body.task.status).toBe('Completed');

    const missingId = new mongoose.Types.ObjectId();
    const notFound = await request(app)
      .patch(`/api/tasks/${missingId}`)
      .send({ status: 'In Progress' });
    expect(notFound.status).toBe(404);
  });

  it('GET /api/tasks filters by status and search title', async () => {
    const projectRes = await request(app)
      .post('/api/projects')
      .send({ name: 'Ops' });
    const projectId = projectRes.body.project._id;

    await request(app).post('/api/tasks').send({
      title: 'Deploy staging',
      project: projectId,
      status: 'In Progress',
    });
    await request(app).post('/api/tasks').send({
      title: 'Audit logs',
      project: projectId,
      status: 'To Do',
    });

    const filtered = await request(app).get('/api/tasks?status=In%20Progress&search=Deploy');
    expect(filtered.status).toBe(200);
    expect(filtered.body.tasks).toHaveLength(1);
    expect(filtered.body.tasks[0].title).toBe('Deploy staging');
  });

  it('DELETE /api/tasks/:id deletes a task and DELETE /api/projects/:id cascades', async () => {
    const projectRes = await request(app)
      .post('/api/projects')
      .send({ name: 'Cascade Test' });
    const projectId = projectRes.body.project._id;

    const t1 = await request(app).post('/api/tasks').send({
      title: 'Task 1',
      project: projectId,
    });
    await request(app).post('/api/tasks').send({
      title: 'Task 2',
      project: projectId,
    });

    const delTask = await request(app).delete(`/api/tasks/${t1.body.task._id}`);
    expect(delTask.status).toBe(200);

    const delProject = await request(app).delete(`/api/projects/${projectId}`);
    expect(delProject.status).toBe(200);
    expect(delProject.body.deletedTasksCount).toBe(1);
  });
});
