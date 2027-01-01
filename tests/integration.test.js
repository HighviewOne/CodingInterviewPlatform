const request = require('supertest');
const WebSocket = require('ws');
const { app, server } = require('../backend/server');

describe('Coding Interview Platform Integration Tests', () => {
  let sessionId;

  afterAll((done) => {
    server.close(done);
  });

  describe('Session Management', () => {
    test('should create a new session', async () => {
      const response = await request(app)
        .post('/api/sessions')
        .expect(200);

      expect(response.body).toHaveProperty('sessionId');
      expect(response.body.sessionId).toBeTruthy();
      sessionId = response.body.sessionId;
    });

    test('should retrieve an existing session', async () => {
      const response = await request(app)
        .get(`/api/sessions/${sessionId}`)
        .expect(200);

      expect(response.body).toHaveProperty('sessionId', sessionId);
      expect(response.body).toHaveProperty('code');
      expect(response.body).toHaveProperty('language');
    });

    test('should return 404 for non-existent session', async () => {
      const response = await request(app)
        .get('/api/sessions/invalid-id')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    test('should check health endpoint', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
    });
  });

  describe('WebSocket Communication', () => {
    let ws1, ws2;

    beforeEach(async () => {
      // Create a new session for WebSocket tests
      const response = await request(app).post('/api/sessions');
      sessionId = response.body.sessionId;
    });

    afterEach(() => {
      if (ws1) ws1.close();
      if (ws2) ws2.close();
    });

    test('should establish WebSocket connection', (done) => {
      ws1 = new WebSocket('ws://localhost:3001');

      ws1.on('open', () => {
        expect(ws1.readyState).toBe(WebSocket.OPEN);
        done();
      });
    });

    test('should join session and receive initial state', (done) => {
      ws1 = new WebSocket('ws://localhost:3001');

      ws1.on('open', () => {
        ws1.send(JSON.stringify({
          type: 'join',
          sessionId: sessionId
        }));
      });

      ws1.on('message', (data) => {
        const message = JSON.parse(data);
        expect(message.type).toBe('init');
        expect(message).toHaveProperty('code');
        expect(message).toHaveProperty('language');
        done();
      });
    });

    // Opens a socket, joins the session and resolves once the server has confirmed it
    const join = () =>
      new Promise((resolve, reject) => {
        const ws = new WebSocket('ws://localhost:3001');
        ws.on('error', reject);
        ws.on('open', () => ws.send(JSON.stringify({ type: 'join', sessionId })));
        ws.once('message', () => resolve(ws));
      });

    const nextMessage = (ws) =>
      new Promise((resolve) => ws.once('message', (data) => resolve(JSON.parse(data))));

    test('should broadcast code changes to other clients', async () => {
      const testCode = 'console.log("Hello World");';
      [ws1, ws2] = await Promise.all([join(), join()]);

      const received = nextMessage(ws2);
      ws1.send(JSON.stringify({ type: 'code_change', code: testCode }));

      expect(await received).toEqual({ type: 'code_update', code: testCode });
    });

    test('should broadcast language changes', async () => {
      [ws1, ws2] = await Promise.all([join(), join()]);

      const received = nextMessage(ws2);
      ws1.send(JSON.stringify({ type: 'language_change', language: 'python' }));

      expect(await received).toEqual({ type: 'language_update', language: 'python' });
    });
  });
});
