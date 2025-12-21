import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

import { prisma } from './prisma.js';
import { requireAuth, signAccessToken } from './auth.js';

dotenv.config();

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);

app.get('/', (req, res) => {
  res.type('text').send(
    [
      'Studia Backend API is running.',
      '',
      'Useful endpoints:',
      '  GET  /health',
      '  POST /auth/register',
      '  POST /auth/login',
      '  GET  /me   (Bearer token)',
      '  GET  /schedules (Bearer token)',
      '',
      'Tip: open /health for JSON status.',
    ].join('\n')
  );
});

app.get('/health', (req, res) => {
  res.json({ ok: true, name: 'studia-backend', time: new Date().toISOString() });
});

// --- AUTH ---
app.post('/auth/register', async (req, res) => {
  const { email, password, name } = req.body ?? {};
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'email, password, name are required' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ message: 'password must be at least 6 characters' });
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    // NOTE: Deadline mode — to be safe we should hash passwords.
    // We re-use bcryptjs from frontend deps? Prefer install in backend later.
    // For now we store plaintext? NO.
    // We'll hash using built-in crypto scrypt to avoid extra deps.
    const { scryptSync, randomBytes, timingSafeEqual } = await import('crypto');
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    const stored = `${salt}:${hash}`;

    const user = await prisma.user.create({
      data: { email, password: stored, name },
      select: { id: true, email: true, name: true, createdAt: true },
    });

    return res.status(201).json({ user });
  } catch (err) {
    return res.status(500).json({ message: 'Register failed', details: String(err?.message ?? err) });
  }
});

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const { scryptSync, timingSafeEqual } = await import('crypto');
    const [salt, hash] = (user.password || '').split(':');
    if (!salt || !hash) return res.status(401).json({ message: 'Invalid credentials' });
    const candidate = scryptSync(password, salt, 64).toString('hex');

    const ok = timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(candidate, 'hex'));
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ message: 'Server misconfigured: JWT_SECRET missing' });

    const token = signAccessToken({ sub: user.id, email: user.email, name: user.name }, secret);

    return res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed', details: String(err?.message ?? err) });
  }
});

app.get('/me', requireAuth, async (req, res) => {
  try {
    const userId = Number(req.user?.sub);
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load profile' });
  }
});

// --- SCHEDULES ---
app.get('/schedules', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const day = typeof req.query.day === 'string' ? req.query.day : undefined;

  try {
    const schedules = await prisma.schedule.findMany({
      where: {
        userId,
        ...(day ? { day } : {}),
      },
      orderBy: [{ day: 'asc' }, { startTime: 'asc' }],
    });

    return res.json({ schedules });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load schedules' });
  }
});

// --- SEARCH (minimal, schedules only) ---
// GET /search?q=...&type=Semua|Jadwal
app.get('/search', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const type = typeof req.query.type === 'string' ? req.query.type : 'Semua';

  // For now we only support searching schedules.
  if (type !== 'Semua' && type !== 'Jadwal') {
    return res.json({ results: [] });
  }

  try {
    const schedules = await prisma.schedule.findMany({
      where: {
        userId,
        ...(q
          ? {
              OR: [
                { subject: { contains: q, mode: 'insensitive' } },
                { day: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ day: 'asc' }, { startTime: 'asc' }],
    });

    const results = schedules.map((s) => ({
      type: 'Jadwal',
      title: `${s.day}: ${s.subject}`,
      desc: `${s.startTime} - ${s.endTime}`,
      id: `schedule:${s.id}`,
      scheduleId: s.id,
    }));

    return res.json({ results });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to search' });
  }
});

app.post('/schedules', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const { subject, day, startTime, endTime } = req.body ?? {};

  if (!subject || !day || !startTime || !endTime) {
    return res.status(400).json({ message: 'subject, day, startTime, endTime are required' });
  }

  try {
    const schedule = await prisma.schedule.create({
      data: { subject, day, startTime, endTime, userId },
    });
    return res.status(201).json({ schedule });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create schedule' });
  }
});

app.put('/schedules/:id', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const id = Number(req.params.id);
  const { subject, day, startTime, endTime } = req.body ?? {};

  try {
    const existing = await prisma.schedule.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    const schedule = await prisma.schedule.update({
      where: { id },
      data: {
        ...(subject ? { subject } : {}),
        ...(day ? { day } : {}),
        ...(startTime ? { startTime } : {}),
        ...(endTime ? { endTime } : {}),
      },
    });

    return res.json({ schedule });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update schedule' });
  }
});

app.delete('/schedules/:id', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const id = Number(req.params.id);

  try {
    const existing = await prisma.schedule.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    await prisma.schedule.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete schedule' });
  }
});

// --- STUDY SESSIONS + STATS ---
// POST /sessions  { minutes, startedAt? }
app.post('/sessions', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const { minutes, startedAt } = req.body ?? {};

  const m = Number(minutes);
  if (!Number.isFinite(m) || m <= 0) {
    return res.status(400).json({ message: 'minutes must be a positive number' });
  }

  let started = new Date();
  if (startedAt) {
    const d = new Date(startedAt);
    if (!Number.isNaN(d.getTime())) started = d;
  }

  try {
    const session = await prisma.studySession.create({
      data: {
        minutes: m,
        startedAt: started,
        userId,
      },
    });
    return res.status(201).json({ session });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create session' });
  }
});

// --- POMODORO SESSIONS (CRUD) ---
app.post('/pomodoro/sessions', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const { title, courseId, focusMinutes, breakMinutes } = req.body ?? {};

  if (!title || typeof title !== 'string') {
    return res.status(400).json({ message: 'title is required' });
  }

  const focus = Number.isFinite(Number(focusMinutes)) ? Number(focusMinutes) : 25;
  const brk = Number.isFinite(Number(breakMinutes)) ? Number(breakMinutes) : 5;

  try {
    const session = await prisma.pomodoroSession.create({
      data: {
        title,
        courseId: courseId || null,
        focusMinutes: focus,
        breakMinutes: brk,
        userId,
      },
      include: { tasks: { orderBy: { order: 'asc' } } },
    });
    return res.status(201).json({ session });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create pomodoro session' });
  }
});

app.get('/pomodoro/sessions', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  try {
    const sessions = await prisma.pomodoroSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { tasks: { orderBy: { order: 'asc' } } },
    });
    return res.json({ sessions });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load pomodoro sessions' });
  }
});

app.get('/pomodoro/sessions/:id', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const id = Number(req.params.id);
  try {
    const session = await prisma.pomodoroSession.findUnique({
      where: { id },
      include: { tasks: { orderBy: { order: 'asc' } } },
    });
    if (!session || session.userId !== userId) return res.status(404).json({ message: 'Not found' });
    return res.json({ session });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load session' });
  }
});

app.put('/pomodoro/sessions/:id', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const id = Number(req.params.id);
  const { title, status } = req.body ?? {};

  try {
    const existing = await prisma.pomodoroSession.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) return res.status(404).json({ message: 'Not found' });

    const session = await prisma.pomodoroSession.update({
      where: { id },
      data: {
        ...(title ? { title } : {}),
        ...(status ? { status } : {}),
      },
      include: { tasks: { orderBy: { order: 'asc' } } },
    });

    return res.json({ session });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update session' });
  }
});

app.delete('/pomodoro/sessions/:id', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const id = Number(req.params.id);
  try {
    const existing = await prisma.pomodoroSession.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) return res.status(404).json({ message: 'Not found' });
    await prisma.pomodoroSession.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete session' });
  }
});

// Add focus minutes when a focus cycle completes.
// POST /pomodoro/sessions/:id/complete-focus { minutes? }
app.post('/pomodoro/sessions/:id/complete-focus', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const id = Number(req.params.id);
  const m = Number(req.body?.minutes);

  try {
    const existing = await prisma.pomodoroSession.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) return res.status(404).json({ message: 'Not found' });

    const add = Number.isFinite(m) && m > 0 ? m : existing.focusMinutes;

    const session = await prisma.pomodoroSession.update({
      where: { id },
      data: { focusSpentMinutes: { increment: add } },
      include: { tasks: { orderBy: { order: 'asc' } } },
    });

    return res.json({ session });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to complete focus' });
  }
});

// --- POMODORO TASKS (CRUD) ---
app.post('/pomodoro/sessions/:id/tasks', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const sessionId = Number(req.params.id);
  const { title } = req.body ?? {};
  if (!title || typeof title !== 'string') return res.status(400).json({ message: 'title is required' });

  try {
    const session = await prisma.pomodoroSession.findUnique({ where: { id: sessionId } });
    if (!session || session.userId !== userId) return res.status(404).json({ message: 'Not found' });

    const count = await prisma.pomodoroTask.count({ where: { sessionId } });
    const task = await prisma.pomodoroTask.create({
      data: { title, sessionId, order: count },
    });
    return res.status(201).json({ task });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create task' });
  }
});

app.put('/pomodoro/tasks/:taskId', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const taskId = Number(req.params.taskId);
  const { title, isDone, order } = req.body ?? {};

  try {
    const task = await prisma.pomodoroTask.findUnique({ where: { id: taskId }, include: { session: true } });
    if (!task || task.session.userId !== userId) return res.status(404).json({ message: 'Not found' });

    const updated = await prisma.pomodoroTask.update({
      where: { id: taskId },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(isDone !== undefined ? { isDone: Boolean(isDone) } : {}),
        ...(order !== undefined ? { order: Number(order) } : {}),
      },
    });
    return res.json({ task: updated });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update task' });
  }
});

app.delete('/pomodoro/tasks/:taskId', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const taskId = Number(req.params.taskId);

  try {
    const task = await prisma.pomodoroTask.findUnique({ where: { id: taskId }, include: { session: true } });
    if (!task || task.session.userId !== userId) return res.status(404).json({ message: 'Not found' });
    await prisma.pomodoroTask.delete({ where: { id: taskId } });
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete task' });
  }
});

// Spent today (focus minutes only)
app.get('/pomodoro/spent-today', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  try {
    const sessions = await prisma.pomodoroSession.findMany({
      where: { userId, createdAt: { gte: start, lt: end } },
      select: { focusSpentMinutes: true },
    });
    const minutes = sessions.reduce((sum, s) => sum + (s.focusSpentMinutes || 0), 0);
    return res.json({ minutes });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load spent today' });
  }
});

// GET /stats/weekly -> array 7 hari (Sun..Sat) minutes
app.get('/stats/weekly', requireAuth, async (req, res) => {
  const userId = Number(req.user?.sub);

  const now = new Date();
  const start = new Date(now);
  // Start of week (Sunday)
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay());

  const end = new Date(start);
  end.setDate(end.getDate() + 7);

  try {
    // Aggregate from Pomodoro focus minutes (break is never counted).
    const sessions = await prisma.pomodoroSession.findMany({
      where: {
        userId,
        createdAt: { gte: start, lt: end },
      },
      select: { focusSpentMinutes: true, createdAt: true },
    });

    const minutesByDay = [0, 0, 0, 0, 0, 0, 0]; // Sun..Sat
    for (const s of sessions) {
      const d = new Date(s.createdAt);
      const idx = d.getDay();
      minutesByDay[idx] += s.focusSpentMinutes || 0;
    }

    const totalMinutes = minutesByDay.reduce((a, b) => a + b, 0);

    return res.json({
      start: start.toISOString(),
      end: end.toISOString(),
      minutesByDay,
      totalMinutes,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to compute weekly stats' });
  }
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Studia backend running on http://localhost:${port}`);
});
