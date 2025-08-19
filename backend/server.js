// Ocean Park Computer Service - Simple CBT Backend (Express + JSON file storage)
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({limit: '1mb'}));

const dataDir = path.join(__dirname, 'data');
const registrationsPath = path.join(dataDir, 'registrations.json');
const questionsPath = path.join(dataDir, 'questions.json');
const resultsPath = path.join(dataDir, 'results.json');

// Helpers
function ensureFile(filePath, defaultValue) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8') || 'null');
}

function saveFile(filePath, obj) {
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2));
}

// Boot
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, {recursive: true});
ensureFile(registrationsPath, { regs: [] });
ensureFile(questionsPath, { questions: [] });
ensureFile(resultsPath, { results: [] });

// Health
app.get('/api/health', (req, res) => res.json({ ok: true, service: 'Ocean Park CBT API' }));

/** ADMIN **/
// Create registration numbers
app.post('/api/admin/register', (req, res) => {
  const { count = 1, prefix = 'OP', length = 6 } = req.body || {};
  const store = ensureFile(registrationsPath, { regs: [] });
  const created = [];
  while (created.length < Number(count)) {
    const num = String(Math.floor(Math.random() * Math.pow(10, length))).padStart(length, '0');
    const reg = `${prefix}-${num}`;
    if (!store.regs.find(r => r.reg === reg)) {
      store.regs.push({ reg, used: false, createdAt: new Date().toISOString() });
      created.push(reg);
    }
  }
  saveFile(registrationsPath, store);
  res.json({ ok: true, created });
});

// List registrations
app.get('/api/admin/registrations', (req, res) => {
  const store = ensureFile(registrationsPath, { regs: [] });
  res.json({ ok: true, regs: store.regs });
});

// Reset a registration (mark unused)
app.post('/api/admin/reset', (req, res) => {
  const { reg } = req.body || {};
  const store = ensureFile(registrationsPath, { regs: [] });
  const item = store.regs.find(r => r.reg === reg);
  if (!item) return res.status(404).json({ ok: false, msg: 'Reg not found' });
  item.used = false;
  saveFile(registrationsPath, store);
  res.json({ ok: true });
});

// Upload/replace questions
app.post('/api/admin/questions', (req, res) => {
  const { questions } = req.body || {};
  if (!Array.isArray(questions)) return res.status(400).json({ ok:false, msg:'questions must be an array' });
  saveFile(questionsPath, { questions });
  res.json({ ok: true, count: questions.length });
});

// Get questions count
app.get('/api/admin/questions/count', (req, res) => {
  const q = ensureFile(questionsPath, { questions: [] });
  res.json({ ok: true, count: q.questions.length });
});

/** AUTH **/
app.post('/api/login', (req, res) => {
  const { reg } = req.body || {};
  if (!reg) return res.status(400).json({ ok:false, msg:'reg is required' });
  const store = ensureFile(registrationsPath, { regs: [] });
  const item = store.regs.find(r => r.reg === reg);
  if (!item) return res.status(404).json({ ok:false, msg:'Invalid registration number' });
  if (item.used) return res.status(400).json({ ok:false, msg:'This reg number has already been used' });
  item.used = true;
  saveFile(registrationsPath, store);
  res.json({ ok: true, reg });
});

/** EXAM **/
app.get('/api/exam/questions', (req, res) => {
  const count = Math.min( Number(req.query.count || 50), 100 );
  const q = ensureFile(questionsPath, { questions: [] }).questions;
  if (!q.length) return res.status(400).json({ ok:false, msg:'No questions loaded' });
  const shuffled = [...q].sort(() => Math.random() - 0.5).slice(0, count);
  res.json({ ok: true, questions: shuffled });
});

app.post('/api/exam/submit', (req, res) => {
  const { reg, answers } = req.body || {};
  if (!reg || !answers) return res.status(400).json({ ok:false, msg:'reg and answers are required' });

  const qStore = ensureFile(questionsPath, { questions: [] }).questions;
  const map = new Map(qStore.map(q => [q.id, q]));
  let correct = 0;
  for (const [qid, ans] of Object.entries(answers)) {
    const ref = map.get(qid);
    if (ref && String(ref.answer).toUpperCase() == String(ans).toUpperCase()) correct++;
  }
  const total = Object.keys(answers).length || qStore.length;
  const score = Math.round((correct / total) * 100);

  const r = ensureFile(resultsPath, { results: [] });
  r.results.push({ reg, score, correct, total, submittedAt: new Date().toISOString() });
  saveFile(resultsPath, r);
  res.json({ ok: true, score, correct, total });
});

app.get('/api/results/:reg', (req, res) => {
  const r = ensureFile(resultsPath, { results: [] });
  const list = r.results.filter(x => x.reg === req.params.reg);
  res.json({ ok: true, attempts: list });
});

app.listen(PORT, () => console.log(`Ocean Park CBT API running on http://localhost:${PORT}`));