const http = require('http');
// Data lives in memory: it resets when the server restarts.
const events = [
  { id: 1, title: 'Career Fair 2026', date: '2026-12-20', place: 'Main Hall', seats: 120 },
  { id: 2, title: 'Cloud Hackathon', date: '2026-12-27', place: 'Innovation Lab', seats: 40 },
  { id: 3, title: 'Welcome Week Party', date: '2027-01-10', place: 'Campus Garden', seats: 200 }
];
const registrations = [];
const started = new Date();

function send(res, code, data) {
  res.writeHead(code, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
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
  if (req.method === 'GET' && url === '/registrations') return send(res, 200, registrations);

  if (req.method === 'POST' && url === '/register') return readBody(req, b => {
    if (!b) return send(res, 400, { error: 'Invalid JSON' });
    const name = text(b.name, 80), email = text(b.email, 120), studentId = text(b.studentId, 30);
    const ev = events.find(e => e.id === Number(b.eventId));
    if (!name || !email || !studentId || !/^\S+@\S+\.\S+$/.test(email)) return send(res, 400, { error: 'Name, a valid email and student ID are required' });
    if (!ev) return send(res, 404, { error: 'Event not found' });
    if (registrations.some(r => r.eventId === ev.id && r.studentId === studentId)) return send(res, 409, { error: 'This student ID is already registered for this event' });
    if (withCount(ev).registered >= ev.seats) return send(res, 409, { error: 'This event is full' });
    const reg = { id: registrations.length + 1, eventId: ev.id, event: ev.title, name, email, studentId, at: new Date() };
    registrations.push(reg);
    send(res, 201, { message: 'Registered for ' + ev.title, registration: reg });
  });

  if (req.method === 'POST' && url === '/events') return readBody(req, b => {
    if (!b) return send(res, 400, { error: 'Invalid JSON' });
    const title = text(b.title, 80), date = text(b.date, 20), place = text(b.place, 80), seats = Number(b.seats);
    if (!title || !date || !place || !(seats > 0 && seats <= 5000)) return send(res, 400, { error: 'Title, date, place and seats (1-5000) are required' });
    const ev = { id: events.length ? Math.max(...events.map(e => e.id)) + 1 : 1, title, date, place, seats };
    events.push(ev);
    send(res, 201, { message: 'Event created', event: ev });
  });

  send(res, 404, { error: 'Not found' });
});

server.listen(3000, '0.0.0.0', () => console.log('CampusConnect API running on port 3000'));
