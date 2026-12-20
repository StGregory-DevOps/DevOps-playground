import { jest } from '@jest/globals';
import express from 'express';
import request from 'supertest';

// upload.js при импорте создаёт папку, в CI нет прав на /data
process.env.UPLOAD_DIR = '/tmp/uploads-test';

const query = jest.fn();
jest.unstable_mockModule('../src/db.js', () => ({ pool: { query } }));

const { imagesRouter } = await import('../src/routes/images.js');

const app = express();
app.use('/images', imagesRouter);

describe('images router', () => {
  it('POST без файла возвращает 400', async () => {
    const res = await request(app).post('/images');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Поле image обязательно');
  });

  it('GET /:id возвращает 404, если записи нет', async () => {
    query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/images/999');
    expect(res.status).toBe(404);
  });
});