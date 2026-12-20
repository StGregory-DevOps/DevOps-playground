import { jest } from '@jest/globals';
import express from 'express';

// upload.js при импорте создаёт папку, в CI нет прав на /data
process.env.UPLOAD_DIR = '/tmp/uploads-test';

const query = jest.fn();
jest.unstable_mockModule('../src/db.js', () => ({ pool: { query } }));

const { imagesRouter } = await import('../src/routes/images.js');

const app = express();
app.use('/images', imagesRouter);

let server;
let base;

beforeAll(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

afterAll(() => new Promise((resolve) => server.close(resolve)));

describe('images router', () => {
  it('POST без файла возвращает 400', async () => {
    const res = await fetch(`${base}/images`, { method: 'POST' });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Поле image обязательно');
  });

  it('GET /:id возвращает 404, если записи нет', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    const res = await fetch(`${base}/images/999`);
    expect(res.status).toBe(404);
  });
});