import { jest } from '@jest/globals';

// processor.js при импорте создаёт PROCESSED_DIR, а в CI нет прав на /data
process.env.PROCESSED_DIR = '/tmp/processed-test';
const { claimNextJob } = await import('../src/processor.js');

describe('claimNextJob', () => {
  it('возвращает null, если pending-задач нет', async () => {
    const client = { query: jest.fn().mockResolvedValue({ rows: [] }) };
    expect(await claimNextJob(client)).toBeNull();
    expect(client.query).toHaveBeenCalledTimes(1);
  });

  it('помечает найденную задачу как processing', async () => {
    const job = { id: 7, stored_filename: 'a.png' };
    const client = {
      query: jest.fn()
        .mockResolvedValueOnce({ rows: [job] })
        .mockResolvedValueOnce({ rows: [] }),
    };
    expect(await claimNextJob(client)).toEqual(job);
    expect(client.query.mock.calls[1][1]).toEqual([7]);
  });
});