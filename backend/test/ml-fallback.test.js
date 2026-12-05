const request = require('supertest');
const os = require('os');
const path = require('path');
const fs = require('fs');

process.env.ML_SERVICE_URL = 'http://127.0.0.1:1';

let dbModule;
let app;

beforeAll(() => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'studyflow-ml-'));
  process.env.STUDYFLOW_DB = path.join(tmp, 'test.db');
  jest.resetModules();
  dbModule = require('../src/db');
  dbModule.init();
  app = require('../src/app').createApp();
});

afterAll(() => {
  fs.rmSync(path.dirname(dbModule.DB_PATH), { recursive: true, force: true });
});

describe('ML service fallback', () => {
  const auth = (t) => ({ Authorization: `Bearer ${t}` });

  it('predictProductiveHours returns the fallback hours when the ML service is unreachable', async () => {
    const { predictProductiveHours } = require('../src/mlClient');
    const samples = [];
    for (let day = 0; day < 7; day += 1) {
      for (let hour = 8; hour < 22; hour += 1) {
        samples.push({ day_of_week: day, hour, completed: hour > 12 });
      }
    }
    const result = await predictProductiveHours(samples, [9, 15]);
    expect(result.source).toBe('fallback');
    expect(result.bestHours).toEqual([9, 15]);
    expect(result.reason).toBeDefined();
  });

  it('predictProductiveHours uses default hours when no fallback is provided', async () => {
    const { predictProductiveHours } = require('../src/mlClient');
    const result = await predictProductiveHours([]);
    expect(result.source).toBe('default');
    expect(result.bestHours).toEqual([18, 19, 20]);
  });

  it('dashboard stays functional with an unreachable ML service', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ email: 'ml@fallback.test', name: 'Ml Fallback', password: 'secret123' });
    const token = reg.body.token;

    const course = await request(app).post('/api/courses').set(auth(token)).send({ name: 'Resilience 101' });
    const courseId = course.body.id;

    for (let day = 0; day < 6; day += 1) {
      await request(app)
        .post('/api/slots')
        .set(auth(token))
        .send({ day_of_week: day, start_minute: 600, end_minute: 630, label: 'half hour' });
    }
    await request(app)
      .post('/api/tasks')
      .set(auth(token))
      .send({ course_id: courseId, title: 'Behavioural logging', estimated_hours: 3, deadline: '2031-01-01', priority: 2, difficulty: 3 });

    const res = await request(app).get('/api/dashboard').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.productiveHours.source).toBe('fallback');
    expect(res.body.productiveHours.bestHours).toEqual([18, 19, 20]);
    expect(Array.isArray(res.body.todaySessions)).toBe(true);
    expect(res.body.badges.length).toBeGreaterThan(0);
  });

  it('insights stay functional with an unreachable ML service', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'ml@fallback.test', password: 'secret123' });
    const res = await request(app).get('/api/insights').set(auth(login.body.token));
    expect(res.status).toBe(200);
    expect(res.body.productiveHours.source).toBe('fallback');
    expect(res.body.bestHoursLabel.length).toBeGreaterThan(0);
  });
});
