const http = require('http');
const fs = require('fs');
const crypto = require('crypto');
// Data lives in memory: it resets when the server restarts.
// Sample events are demo content for the class project (CampusConnect is fictional).
const events = [
  { id: 1, title: 'CV & LinkedIn Clinic', category: 'Workshops', date: '2026-12-17', start: '13:00', end: '15:00', place: 'Room B204', host: 'Career Services', seats: 30,
    description: 'Bring your CV and leave with a sharper one. Advisors review it with you line by line and help you rewrite your LinkedIn headline and summary.' },
  { id: 2, title: 'Career Fair 2026', category: 'Careers', date: '2026-12-20', start: '10:00', end: '16:00', place: 'Main Hall', host: 'Career Services', seats: 120,
    description: 'Meet recruiters from banking, consulting, FMCG and tech in one afternoon. Internship and graduate roles. Dress business casual and bring printed CVs.' },
  { id: 3, title: 'Winter Football Cup', category: 'Sports', date: '2026-12-22', start: '15:00', end: '19:00', place: 'Sports Field', host: 'Sports Club', seats: 64,
    description: 'Five-a-side knockout tournament. Register individually and we will form mixed teams on the day. Trainers required, water provided.' },
  { id: 4, title: 'Cloud Hackathon', category: 'Tech', date: '2026-12-27', start: '09:00', end: '21:00', place: 'Innovation Lab', host: 'Tech Society', seats: 40,
    description: 'Twelve hours to build and deploy a working app on AWS in teams of four. Mentors on site all day, lunch and dinner included, demo pitches at 19:00.' },
  { id: 5, title: 'Welcome Week Party', category: 'Social', date: '2027-01-10', start: '18:00', end: '23:00', place: 'Campus Garden', host: 'Student Union', seats: 200,
    description: 'Kick off the spring term with music, food stalls and games on the lawn. Open to all students; bring your student ID at the gate.' },
  { id: 6, title: 'Founders Talk: Starting Up in Egypt', category: 'Careers', date: '2027-01-14', start: '17:00', end: '18:30', place: 'Auditorium', host: 'Entrepreneurship Club', seats: 150,
    description: 'Three alumni founders on funding, first hires and what they would do differently. Forty minutes of talks, then open Q&A and networking.' },
  { id: 7, title: 'Python for Business Analytics', category: 'Workshops', date: '2027-01-19', start: '14:00', end: '16:30', place: 'Computer Lab 2', host: 'Tech Society', seats: 25,
    description: 'A hands-on beginner session: load a sales dataset, clean it and build your first charts. Laptops provided; no coding experience needed.' },
  { id: 8, title: 'Open Mic Night', category: 'Culture', date: '2027-01-23', start: '19:00', end: '22:00', place: 'Student Lounge', host: 'Arts & Culture Club', seats: 80,
    description: 'Music, poetry and stand-up from fellow students. Sign up to perform at the door or just come to listen. Hot drinks on the house.' }
];
const registrations = [];

// Demo accounts for the class presentation (passwords are deliberately simple; demo only).
const users = [
  { login: 'mohab.hassan24d@eslsca.edu.eg', password: '123', role: 'student', name: 'Mohab Hassan', email: 'Mohab.Hassan24d@eslsca.edu.eg' },
  { login: 'admin', password: '123', role: 'admin', name: 'CampusConnect Admin', email: 'admin' }
];
const sessions = new Map(); // token -> user

// Registrations and new events are saved to data.json next to this file, so a server restart keeps them.
const DATA = __dirname + '/data.json';
try { const d = JSON.parse(fs.readFileSync(DATA, 'utf8')); registrations.push(...(d.registrations || [])); (d.extraEvents || []).forEach(e => events.push(e)); } catch (e) {}
const baseIds = new Set(events.filter(e => e.id <= 8).map(e => e.id));
function save() { fs.writeFile(DATA, JSON.stringify({ registrations, extraEvents: events.filter(e => !baseIds.has(e.id)) }, null, 2), () => {}); }
function auth(req) { const m = /^Bearer (\S+)$/.exec(req.headers.authorization || ''); return m ? sessions.get(m[1]) : null; }
const started = new Date();

function send(res, code, data) {
  res.writeHead(code, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json'
  });
  res.end(JSON.stringify(data, null, 2));
}

function readBody(req, done) {
  let body = '';
  req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
  req.on('end', () => { try { done(JSON.parse(body || '{}')); } catch (e) { done(null); } });
}

const text = (v, max) => typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null;
const withCount = e => ({ ...e, registered: registrations.filter(r => r.eventId === e.id).length });

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'OPTIONS') return send(res, 204, {});

  if (req.method === 'GET' && url === '/') return send(res, 200, {
    project: 'CampusConnect - ESLSCA Cloud Group Project',
    status: 'Backend Connected Successfully!',
    server: 'Amazon EC2 (Node.js ' + process.version + ')',
    events: events.length,
    registrations: registrations.length,
    uptimeSeconds: Math.round((Date.now() - started) / 1000),
    timestamp: new Date()
  });

  if (req.method === 'GET' && url === '/events') return send(res, 200, events.map(withCount));
  if (req.method === 'POST' && url === '/login') return readBody(req, b => {
    const u = b && users.find(x => x.login === String(b.login || '').trim().toLowerCase() && x.password === String(b.password || ''));
    if (!u) return send(res, 401, { error: 'Wrong email or password' });
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, u);
    console.log(new Date().toISOString() + ' LOGIN ' + u.role + ' ' + u.email);
    send(res, 200, { token, user: { name: u.name, email: u.email, role: u.role } });
  });

  if (req.method === 'GET' && url === '/me/registrations') {
    const u = auth(req); if (!u) return send(res, 401, { error: 'Please sign in' });
    return send(res, 200, registrations.filter(r => r.email.toLowerCase() === u.email.toLowerCase()));
  }

  if (req.method === 'GET' && url === '/registrations') {
    const u = auth(req); if (!u || u.role !== 'admin') return send(res, 403, { error: 'Admins only' });
    return send(res, 200, registrations);
  }

  if (req.method === 'POST' && url === '/register') return readBody(req, b => {
    if (!b) return send(res, 400, { error: 'Invalid JSON' });
    const name = text(b.name, 80), email = text(b.email, 120), studentId = text(b.studentId, 30);
    const ev = events.find(e => e.id === Number(b.eventId));
    if (!name || !email || !studentId || !/^\S+@\S+\.\S+$/.test(email)) return send(res, 400, { error: 'Name, a valid email and student ID are required' });
    if (!ev) return send(res, 404, { error: 'Event not found' });
    if (registrations.some(r => r.eventId === ev.id && r.studentId === studentId)) return send(res, 409, { error: 'This student ID is already registered for this event' });
    if (withCount(ev).registered >= ev.seats) return send(res, 409, { error: 'This event is full' });
    const reg = { id: registrations.length + 1, eventId: ev.id, event: ev.title, name, email, studentId, at: new Date() };
    registrations.push(reg); save();
    console.log(reg.at.toISOString() + ' REGISTER #' + reg.id + ' ' + name + ' (' + studentId + ') -> ' + ev.title);
    send(res, 201, { message: 'Registered for ' + ev.title, registration: reg });
  });

  if (req.method === 'POST' && url === '/events') return readBody(req, b => {
    const u = auth(req); if (!u || u.role !== 'admin') return send(res, 403, { error: 'Admins only' });
    if (!b) return send(res, 400, { error: 'Invalid JSON' });
    const title = text(b.title, 80), date = text(b.date, 20), place = text(b.place, 80), seats = Number(b.seats);
    if (!title || !date || !place || !(seats > 0 && seats <= 5000)) return send(res, 400, { error: 'Title, date, place and seats (1-5000) are required' });
    const ev = { id: events.length ? Math.max(...events.map(e => e.id)) + 1 : 1, title, date, place, seats,
      category: text(b.category, 30) || 'Social', start: text(b.start, 5) || '', end: text(b.end, 5) || '',
      host: text(b.host, 80) || 'CampusConnect', description: text(b.description, 400) || '' };
    events.push(ev); save();
    console.log(new Date().toISOString() + ' NEW EVENT ' + ev.title);
    send(res, 201, { message: 'Event created', event: ev });
  });

  send(res, 404, { error: 'Not found' });
});

server.listen(3000, '0.0.0.0', () => console.log('CampusConnect API running on port 3000'));
