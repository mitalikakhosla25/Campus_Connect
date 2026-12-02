
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { pool } from '../db/pool.js';

// Test users
const stamp = Date.now();
const password = 'password123';

const studentEmail = `test-student-${stamp}@example.com`;
const adminEmail = `test-admin-${stamp}@example.com`;

let studentToken;
let adminToken;

// Add authentication token to requests
const asStudent = (req) => req.set('Authorization', `Bearer ${studentToken}`);
const asAdmin = (req) => req.set('Authorization', `Bearer ${adminToken}`);

// Common event data
const newEvent = {
  title: 'TEST Flow Event',
  club: 'Test Club',
  category: 'Tech',
  date: '2026-12-31',
  seats: 2
};

// Create test accounts before running tests
beforeAll(async () => {
  const student = await request(app)
    .post('/auth/register')
    .send({ name: 'Test Student', email: studentEmail, password });

  expect(student.status).toBe(201);
  studentToken = student.body.token;

  await request(app)
    .post('/auth/register')
    .send({ name: 'Test Admin', email: adminEmail, password });

  // Give the second account admin role
  await pool.query(
    "UPDATE users SET role = 'admin' WHERE email = $1",
    [adminEmail]
  );

  const admin = await request(app)
    .post('/auth/login')
    .send({ email: adminEmail, password });

  expect(admin.status).toBe(200);
  adminToken = admin.body.token;
});

// Delete test data after all tests
afterAll(async () => {
  await pool.query("DELETE FROM events WHERE title LIKE 'TEST %'");
  await pool.query("DELETE FROM users WHERE email LIKE 'test-%@example.com'");
  await pool.end();
});

// PUBLIC ROUTES
describe('public routes', () => {

  it('checks whether API is running', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/running/);
  });

  it('checks database connection', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('returns all events', async () => {
    const res = await request(app).get('/events');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('title');
    expect(res.body[0]).toHaveProperty('registered');
  });

  it('filters Tech events', async () => {
    const res = await request(app).get('/events?category=Tech');

    expect(res.status).toBe(200);
    res.body.forEach(event => expect(event.category).toBe('Tech'));
  });

  it('returns 404 for an event that does not exist', async () => {
    const res = await request(app).get('/events/999999');

    expect(res.status).toBe(404);
  });

  it('returns 404 for an invalid event ID', async () => {
    const res = await request(app).get('/events/abc');

    expect(res.status).toBe(404);
  });

  it('returns 404 for an unknown route', async () => {
    const res = await request(app).get('/nothing-here');

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });

});

// PAGINATION AND CACHING
describe('pagination and caching', () => {

  it('limits events and returns total count', async () => {
    const res = await request(app).get('/events?page=1&limit=2');

    expect(res.status).toBe(200);
    expect(res.body.length).toBeLessThanOrEqual(2);
    expect(Number(res.headers['x-total-count'])).toBeGreaterThanOrEqual(res.body.length);
  });

  it('returns cached data on the second request', async () => {
    await request(app).get('/events?category=Sports');

    const res = await request(app).get('/events?category=Sports');

    expect(res.status).toBe(200);
    expect(res.headers['x-cache']).toBe('HIT');
  });

});

// AUTHENTICATION
describe('authentication', () => {

  it('rejects duplicate email', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ name: 'Again', email: studentEmail, password });

    expect(res.status).toBe(409);
  });

  it('rejects short passwords', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({
        name: 'Short',
        email: `test-short-${stamp}@example.com`,
        password: '123'
      });

    expect(res.status).toBe(400);
  });

  it('rejects incorrect passwords', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: studentEmail, password: 'wrong-password' });

    expect(res.status).toBe(401);
  });

  it('requires a token to access profile', async () => {
    const res = await request(app).get('/auth/me');

    expect(res.status).toBe(401);
  });

  it('returns logged-in student details', async () => {
    const res = await asStudent(request(app).get('/auth/me'));

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(studentEmail);
    expect(res.body.role).toBe('student');
  });

});

// AUTHORIZATION
describe('authorization', () => {

  it('blocks event creation without a token', async () => {
    const res = await request(app).post('/events').send(newEvent);

    expect(res.status).toBe(401);
  });

  it('blocks students from creating events', async () => {
    const res = await asStudent(request(app).post('/events')).send(newEvent);

    expect(res.status).toBe(403);
  });

  it('blocks students from deleting events', async () => {
    const res = await asStudent(request(app).delete('/events/1'));

    expect(res.status).toBe(403);
  });

  it('blocks students from listing users', async () => {
    const res = await asStudent(request(app).get('/users'));

    expect(res.status).toBe(403);
  });

  it('allows admins to list users', async () => {
    const res = await asAdmin(request(app).get('/users'));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

});

// COMPLETE EVENT FLOW
describe('event registration flow', () => {

  it('creates, registers, cancels and deletes an event', async () => {

    // 1. Admin creates event
    const created = await asAdmin(request(app).post('/events')).send(newEvent);

    expect(created.status).toBe(201);
    expect(created.body.registered).toBe(0);

    const id = created.body.id;

    // 2. Student registers for event
    const rsvp = await asStudent(request(app).post(`/events/${id}/rsvp`));

    expect(rsvp.status).toBe(200);
    expect(rsvp.body.registered).toBe(1);

    // 3. Prevent duplicate registration
    const again = await asStudent(request(app).post(`/events/${id}/rsvp`));

    expect(again.status).toBe(409);

    // 4. Check student's registered events
    const mine = await asStudent(request(app).get('/users/me/rsvps'));

    expect(mine.status).toBe(200);
    expect(mine.body.map(event => event.id)).toContain(id);

    // 5. Student cancels registration
    const cancel = await asStudent(request(app).delete(`/events/${id}/rsvp`));

    expect(cancel.status).toBe(200);
    expect(cancel.body.registered).toBe(0);

    // 6. Admin deletes event
    const removed = await asAdmin(request(app).delete(`/events/${id}`));

    expect(removed.status).toBe(200);

    // 7. Confirm event is deleted
    const gone = await request(app).get(`/events/${id}`);

    expect(gone.status).toBe(404);
  });

});
