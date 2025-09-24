const request = require('supertest');
const app = require('../src/app');

function makeEmail() {
  return `user_${Date.now()}_${Math.floor(Math.random()*1000)}@example.com`;
}

describe('API smoke tests', () => {
  it('health endpoint works', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('registers and logs in a user', async () => {
    const email = makeEmail();
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email,
      password: 'Secret123!'
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.email).toBe(email);
    expect(reg.body.token).toBeTruthy();

    const login = await request(app).post('/api/auth/login').send({ email, password: 'Secret123!' });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe(email);
    expect(login.body.token).toBeTruthy();
  });
});
