import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;

before(async () => {
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns structured public status payload', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  const body = await res.json();
  assert.ok([200, 503].includes(res.status));
  assert.equal(body.service, 'HomeSync API');
  assert.equal(typeof body.geminiConfigured, 'boolean');
  assert.equal(typeof body.database, 'string');
});

test('Unknown API route returns 404 JSON error', async () => {
  const res = await fetch(`${baseUrl}/api/does-not-exist`);
  const body = await res.json();
  assert.equal(res.status, 404);
  assert.equal(body.success, false);
  assert.match(body.message, /Route not found/);
});

test('POST /api/auth/register validates name, email, and password', async () => {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' }),
  });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Validation failed');
  assert.ok(Array.isArray(body.details) && body.details.length >= 3);
});

test('POST /api/auth/login validates required email and password', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'bad', password: '' }),
  });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.success, false);
});

test('GET /api/auth/me rejects missing Bearer token with 401', async () => {
  const res = await fetch(`${baseUrl}/api/auth/me`);
  const body = await res.json();
  assert.equal(res.status, 401);
  assert.equal(body.success, false);
  assert.match(body.message, /Authentication required/);
});

test('Protected household routes reject unauthenticated requests with 401', async () => {
  const endpoints = [
    '/api/dashboard/summary',
    '/api/inventory',
    '/api/expenses',
    '/api/shopping',
    '/api/recipes/context',
    '/api/reminders',
    '/api/settings',
  ];

  for (const path of endpoints) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 401, `Expected 401 for ${path}`);
  }
});

test('Protected routes reject invalid or forged JWT tokens with 401', async () => {
  const forgedToken = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, 'wrong-secret');
  const res = await fetch(`${baseUrl}/api/inventory`, {
    headers: { Authorization: `Bearer ${forgedToken}` },
  });
  const body = await res.json();
  assert.equal(res.status, 401);
  assert.equal(body.success, false);
  assert.match(body.message, /invalid token/i);
});

test('Expired JWT token returns 401', async () => {
  const expiredToken = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, env.jwtSecret, {
    expiresIn: '-1s',
  });
  const res = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${expiredToken}` },
  });
  assert.equal(res.status, 401);
});

test('Malformed JSON request body returns clean 400 response', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.success, false);
  assert.match(body.message, /Malformed JSON/);
});
