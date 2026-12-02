const request = require('supertest');

jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: jest.fn().mockResolvedValue({
        response: {
          text: () =>
            JSON.stringify({
              score: 88,
              summary: 'Good structure with a small improvement.',
              language: 'javascript',
              issues: [
                {
                  severity: 'warning',
                  line: 2,
                  title: 'Missing semicolon',
                  explanation: 'Consistent formatting helps maintainability.',
                  suggestedFix: 'Add a semicolon.'
                }
              ],
              improvedCode: 'const value = 1;'
            })
        }
      })
    })
  }))
}));

const app = require('../src/app');
const Chat = require('../src/models/Chat');

<<<<<<< HEAD
const signup = async (email = 'user@example.com') =>
=======
const signup = (email = 'user@example.com') =>
>>>>>>> secondcommit
  request(app)
    .post('/api/v1/auth/signup')
    .send({ name: 'Test User', email, password: 'Password1' });

describe('auth flow', () => {
  test('signs up, restores current user, and logs out', async () => {
    const agent = request.agent(app);

    const created = await agent
      .post('/api/v1/auth/signup')
      .send({ name: 'Test User', email: 'person@example.com', password: 'Password1' })
      .expect(201);

    expect(created.body.data.user.email).toBe('person@example.com');

    const me = await agent.get('/api/v1/auth/me').expect(200);
    expect(me.body.data.user.name).toBe('Test User');

    await agent.post('/api/v1/auth/logout').expect(200);
    await agent.get('/api/v1/auth/me').expect(401);
  });

  test('rejects duplicate email', async () => {
    await signup('dupe@example.com').expect(201);
    const response = await signup('dupe@example.com').expect(409);
    expect(response.body.code).toBe('EMAIL_EXISTS');
  });

  test('validates weak passwords', async () => {
    const response = await request(app)
      .post('/api/v1/auth/signup')
      .send({ name: 'Weak User', email: 'weak@example.com', password: 'password' })
      .expect(400);

    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  test('logs in with valid credentials and rejects invalid credentials', async () => {
    await signup('login@example.com').expect(201);

    await request(app).post('/api/v1/auth/login').send({ email: 'login@example.com', password: 'Password1' }).expect(200);
    const failed = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'login@example.com', password: 'Wrongpass1' })
      .expect(401);

    expect(failed.body.code).toBe('INVALID_CREDENTIALS');
  });
<<<<<<< HEAD
=======

  test('rotates refresh tokens and preserves the authenticated session', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/v1/auth/signup')
      .send({ name: 'Refresh User', email: 'refresh@example.com', password: 'Password1' })
      .expect(201);

    await agent.post('/api/v1/auth/refresh').expect(200);
    const current = await agent.get('/api/v1/auth/me').expect(200);
    expect(current.body.data.user.email).toBe('refresh@example.com');
  });
>>>>>>> secondcommit
});

describe('chat ownership', () => {
  test('requires auth for chat list', async () => {
    await request(app).get('/api/v1/chats').expect(401);
  });

  test('creates, lists, renames, and deletes owned chats', async () => {
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/signup').send({ name: 'Owner', email: 'owner@example.com', password: 'Password1' });

    const created = await agent.post('/api/v1/chats').send({ title: 'Initial' }).expect(201);
    const chatId = created.body.data.chat._id;

    const list = await agent.get('/api/v1/chats').expect(200);
    expect(list.body.data.chats).toHaveLength(1);

<<<<<<< HEAD
=======
    const fetched = await agent.get(`/api/v1/chats/${chatId}`).expect(200);
    expect(fetched.body.data.chat.title).toBe('Initial');

>>>>>>> secondcommit
    const renamed = await agent.patch(`/api/v1/chats/${chatId}`).send({ title: 'Renamed' }).expect(200);
    expect(renamed.body.data.chat.title).toBe('Renamed');

    await agent.delete(`/api/v1/chats/${chatId}`).expect(200);
    const empty = await agent.get('/api/v1/chats').expect(200);
    expect(empty.body.data.chats).toHaveLength(0);
  });

  test('blocks another user from reading a chat', async () => {
    const owner = request.agent(app);
    const other = request.agent(app);
    await owner.post('/api/v1/auth/signup').send({ name: 'Owner', email: 'owner2@example.com', password: 'Password1' });
    await other.post('/api/v1/auth/signup').send({ name: 'Other', email: 'other@example.com', password: 'Password1' });
    const created = await owner.post('/api/v1/chats').send({ title: 'Private' });

    await other.get(`/api/v1/chats/${created.body.data.chat._id}`).expect(404);
  });
});

describe('reviews', () => {
  test('creates a review, stores messages, and returns cache header', async () => {
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/signup').send({ name: 'Reviewer', email: 'reviewer@example.com', password: 'Password1' });

    const response = await agent
      .post('/api/v1/reviews')
      .send({ code: 'const value = 1', language: 'javascript', mode: 'general' })
      .expect(201);

    expect(response.headers['x-cache']).toBe('MISS');
    expect(response.body.data.result.score).toBe(88);

    const messages = await agent.get(`/api/v1/chats/${response.body.data.chat._id}/messages`).expect(200);
    expect(messages.body.data.messages).toHaveLength(2);
  });

<<<<<<< HEAD
=======
  test('streams a completed review over server-sent events', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/v1/auth/signup')
      .send({ name: 'Stream Reviewer', email: 'stream@example.com', password: 'Password1' })
      .expect(201);

    const response = await agent
      .post('/api/v1/reviews/stream')
      .send({ code: 'const value = 1', language: 'javascript', mode: 'general' })
      .expect(200);

    expect(response.headers['content-type']).toMatch(/text\/event-stream/);
    expect(response.text).toContain('event: complete');
  });

>>>>>>> secondcommit
  test('rejects empty review input', async () => {
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/signup').send({ name: 'Bad Input', email: 'bad@example.com', password: 'Password1' });

    const response = await agent
      .post('/api/v1/reviews')
      .send({ code: '', language: 'javascript', mode: 'general' })
      .expect(400);

    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  test('shares and revokes public review links', async () => {
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/signup').send({ name: 'Sharer', email: 'share@example.com', password: 'Password1' });
    const created = await agent
      .post('/api/v1/reviews')
      .send({ code: 'const value = 1', language: 'javascript', mode: 'general' });

    const shared = await agent.post(`/api/v1/reviews/${created.body.data.review._id}/share`).expect(200);
    await request(app).get(`/api/v1/public/reviews/${shared.body.data.shareId}`).expect(200);
    await agent.delete(`/api/v1/reviews/${created.body.data.review._id}/share`).expect(200);
    await request(app).get(`/api/v1/public/reviews/${shared.body.data.shareId}`).expect(404);
  });

  test('does not allow sharing another user review', async () => {
    const owner = request.agent(app);
    const other = request.agent(app);
    await owner.post('/api/v1/auth/signup').send({ name: 'Owner', email: 'review-owner@example.com', password: 'Password1' });
    await other.post('/api/v1/auth/signup').send({ name: 'Other', email: 'review-other@example.com', password: 'Password1' });
    const created = await owner
      .post('/api/v1/reviews')
      .send({ code: 'const value = 1', language: 'javascript', mode: 'general' });

    await other.post(`/api/v1/reviews/${created.body.data.review._id}/share`).expect(404);
  });
});

describe('health and limits', () => {
<<<<<<< HEAD
=======
  test('allows the Vite fallback origin to make credentialed API requests', async () => {
    const response = await request(app)
      .options('/api/v1/auth/signup')
      .set('Origin', 'http://localhost:5174')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type')
      .expect(204);

    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5174');
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });

>>>>>>> secondcommit
  test('returns health status', async () => {
    const response = await request(app).get('/api/health').expect(200);
    expect(response.body.data.db).toBe('connected');
  });

  test('returns consistent not found errors', async () => {
    const response = await request(app).get('/api/v1/missing').expect(404);
    expect(response.body).toMatchObject({ success: false, code: 'NOT_FOUND' });
  });

  test('auth rate limit eventually returns 429', async () => {
    const agent = request.agent(app);
    let last;
    for (let index = 0; index < 12; index += 1) {
      last = await agent
        .post('/api/v1/auth/login')
        .set('x-test-rate-limit', '1')
        .send({ email: 'none@example.com', password: 'Password1' });
    }
    expect(last.status).toBe(429);
    expect(last.headers['retry-after']).toBeDefined();
  });

  test('review rate limit eventually returns 429', async () => {
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/signup').send({ name: 'Limiter', email: 'limit@example.com', password: 'Password1' });
    let last;
    for (let index = 0; index < 22; index += 1) {
      last = await agent
        .post('/api/v1/reviews')
        .set('x-test-rate-limit', '1')
        .send({ code: `const value = ${index}`, language: 'javascript', mode: 'general' });
    }
    expect(last.status).toBe(429);
  });

  test('chat search filters by title', async () => {
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/signup').send({ name: 'Search', email: 'search@example.com', password: 'Password1' });
    await Chat.create({ user: (await agent.get('/api/v1/auth/me')).body.data.user.id, title: 'Security audit' });
    await Chat.create({ user: (await agent.get('/api/v1/auth/me')).body.data.user.id, title: 'Performance pass' });

    const response = await agent.get('/api/v1/chats?search=security').expect(200);
    expect(response.body.data.chats).toHaveLength(1);
  });
});
