import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app, createAdmin, loggedInAgent, resetDb } from './helpers.js';

beforeEach(async () => {
  await resetDb();
  await createAdmin();
});

const publicWords = async () => (await request(app).get('/api/public/page-text').expect(200)).body as Record<string, string>;

describe('page words', () => {
  it('saves words and shows them publicly', async () => {
    const admin = await loggedInAgent();
    await admin.put('/api/admin/page-text').send({ 'home.mission.heading': 'Our goal' }).expect(200);
    expect(await publicWords()).toEqual({ 'home.mission.heading': 'Our goal' });
    expect((await admin.get('/api/admin/page-text').expect(200)).body).toEqual({ 'home.mission.heading': 'Our goal' });
  });

  it('null or empty brings back the original', async () => {
    const admin = await loggedInAgent();
    await admin.put('/api/admin/page-text').send({ 'home.mission.heading': 'Our goal', 'home.news.all': 'Every story' }).expect(200);
    await admin.put('/api/admin/page-text').send({ 'home.mission.heading': null }).expect(200);
    await admin.put('/api/admin/page-text').send({ 'home.news.all': '   ' }).expect(200);
    expect(await publicWords()).toEqual({});
  });

  it('refuses unknown keys', async () => {
    const admin = await loggedInAgent();
    const res = await admin.put('/api/admin/page-text').send({ 'home.nope': 'x' });
    expect(res.status).toBe(400);
    expect(res.body.fields[0].path).toBe('home.nope');
  });

  it('keeps placeholders', async () => {
    const admin = await loggedInAgent();
    const bad = await admin.put('/api/admin/page-text').send({ 'home.vision.doneText': 'All done' });
    expect(bad.status).toBe(400);
    expect(bad.body.fields[0].path).toBe('home.vision.doneText');
    await admin.put('/api/admin/page-text').send({ 'home.vision.doneText': 'Done: {total}' }).expect(200);
  });

  it('rejects words that are too long', async () => {
    const admin = await loggedInAgent();
    expect((await admin.put('/api/admin/page-text').send({ 'home.mission.heading': 'x'.repeat(301) })).status).toBe(400);
    expect((await admin.put('/api/admin/page-text').send({ 'home.mission.button': 'x'.repeat(61) })).status).toBe(400);
    expect(await publicWords()).toEqual({});
  });

  it('stores html as plain text', async () => {
    const admin = await loggedInAgent();
    await admin.put('/api/admin/page-text').send({ 'home.mission.heading': '<b>x</b>' }).expect(200);
    expect((await publicWords())['home.mission.heading']).toBe('<b>x</b>');
  });

  it('is staff-only', async () => {
    await request(app).put('/api/admin/page-text').send({ 'home.mission.heading': 'x' }).expect(401);
  });
});
