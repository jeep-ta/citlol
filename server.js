const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const { connectDatabase } = require('./database');
const {
  initStorage,
  readData,
  writeData,
  resetData,
  validateAdmin,
  logAdminAction
} = require('./storage');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const activeSessions = {};

function summarizeTeamSections(team) {
  const sections = [...new Set((team.members || []).map(member => member.section).filter(Boolean))];
  return sections.length ? sections.join(', ') : (team.section || 'No section');
}

function isValidLogoDataUrl(value) {
  if (!value) return true;
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value) && value.length <= 950000;
}

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

app.post('/api/login', asyncRoute(async (req, res) => {
  const { username, password } = req.body;

  if (await validateAdmin(username, password)) {
    const token = crypto.randomBytes(16).toString('hex');
    activeSessions[token] = username;
    await logAdminAction(username, 'Logged in to admin panel');
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid username or password' });
  }
}));

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const username = activeSessions[token];
    if (username) {
      req.adminUser = username;
      return next();
    }
  }
  res.status(401).json({ error: 'Unauthorized' });
}

app.get('/api/teams', asyncRoute(async (req, res) => {
  const data = await readData();
  res.json(data.teams);
}));

app.get('/api/teams/:id', asyncRoute(async (req, res) => {
  const data = await readData();
  const team = data.teams.find(t => t.id === parseInt(req.params.id, 10));
  if (!team) return res.status(404).json({ error: 'Team not found' });
  res.json(team);
}));

app.post('/api/teams', asyncRoute(async (req, res) => {
  const data = await readData();
  const { name, section, members, logoDataUrl } = req.body;

  if (!name || !members || members.length < 5) {
    return res.status(400).json({ error: 'Team name and at least 5 members required' });
  }
  if (members.some(member => !member.name || !member.ign || !member.section)) {
    return res.status(400).json({ error: 'Each player must include name, IGN, and section' });
  }
  if (!isValidLogoDataUrl(logoDataUrl)) {
    return res.status(400).json({ error: 'Team logo must be a PNG, JPG, or WebP image under 700 KB' });
  }
  if (data.teams.find(t => t.name.toLowerCase() === name.toLowerCase())) {
    return res.status(409).json({ error: 'A team with that name already exists' });
  }

  const fallbackSection = section || [...new Set(members.map(member => member.section).filter(Boolean))].join(', ');
  const team = {
    id: data.settings.nextId.teams++,
    name,
    section: fallbackSection,
    members,
    logoDataUrl: logoDataUrl || '',
    status: 'registered',
    createdAt: new Date().toISOString()
  };

  data.teams.push(team);
  await writeData(data);
  await logAdminAction(req.adminUser, `Added new team: ${name}`);
  res.status(201).json(team);
}));

app.put('/api/teams/:id', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const idx = data.teams.findIndex(t => t.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ error: 'Team not found' });

  const { name, section, members, status, logoDataUrl } = req.body;
  if (name) data.teams[idx].name = name;
  if (section) data.teams[idx].section = section;
  if (members) data.teams[idx].members = members;
  if (status) data.teams[idx].status = status;
  if (logoDataUrl !== undefined) {
    if (!isValidLogoDataUrl(logoDataUrl)) {
      return res.status(400).json({ error: 'Team logo must be a PNG, JPG, or WebP image under 700 KB' });
    }
    data.teams[idx].logoDataUrl = logoDataUrl;
  }

  await writeData(data);
  await logAdminAction(req.adminUser, `Updated team #${req.params.id} (${data.teams[idx].name}) details`);
  res.json(data.teams[idx]);
}));

app.delete('/api/teams/:id', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const idx = data.teams.findIndex(t => t.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ error: 'Team not found' });

  const teamName = data.teams[idx].name;
  data.teams.splice(idx, 1);
  await writeData(data);
  await logAdminAction(req.adminUser, `Deleted team #${req.params.id} (${teamName})`);
  res.json({ success: true });
}));

app.get('/api/matches', asyncRoute(async (req, res) => {
  const data = await readData();
  const teams = data.teams;
  const teamById = id => teams.find(t => t.id === id);
  const enriched = data.matches.map(m => ({
    ...m,
    team1Name: teamById(m.team1Id)?.name || 'TBD',
    team2Name: teamById(m.team2Id)?.name || 'TBD',
    team1Logo: teamById(m.team1Id)?.logoDataUrl || '',
    team2Logo: teamById(m.team2Id)?.logoDataUrl || ''
  }));
  res.json(enriched);
}));

app.post('/api/matches', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const { day, date, time, team1Id, team2Id, status } = req.body;

  const match = {
    id: data.settings.nextId.matches++,
    day: day || 1,
    date: date || new Date().toISOString().split('T')[0],
    time: time || '01:00 PM',
    team1Id: team1Id || null,
    team2Id: team2Id || null,
    score1: null,
    score2: null,
    status: status || 'upcoming'
  };

  data.matches.push(match);
  await writeData(data);
  await logAdminAction(req.adminUser, `Added new match #${match.id}`);
  res.status(201).json(match);
}));

app.put('/api/matches/:id', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const idx = data.matches.findIndex(m => m.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ error: 'Match not found' });

  Object.assign(data.matches[idx], req.body);
  await writeData(data);
  await logAdminAction(req.adminUser, `Updated details for match #${req.params.id}`);
  res.json(data.matches[idx]);
}));

app.put('/api/matches/:id/score', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const idx = data.matches.findIndex(m => m.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ error: 'Match not found' });

  const { score1, score2 } = req.body;
  data.matches[idx].score1 = score1;
  data.matches[idx].score2 = score2;
  data.matches[idx].status = 'done';
  await writeData(data);
  await logAdminAction(req.adminUser, `Entered score for match #${req.params.id} (${score1}-${score2})`);
  res.json(data.matches[idx]);
}));

app.delete('/api/matches/:id', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  const idx = data.matches.findIndex(m => m.id === parseInt(req.params.id, 10));
  if (idx === -1) return res.status(404).json({ error: 'Match not found' });

  data.matches.splice(idx, 1);
  await writeData(data);
  await logAdminAction(req.adminUser, `Deleted match #${req.params.id}`);
  res.json({ success: true });
}));

app.get('/api/standings', asyncRoute(async (req, res) => {
  const data = await readData();
  const standings = {};

  data.teams.forEach(t => {
    standings[t.id] = { id: t.id, name: t.name, section: summarizeTeamSections(t), w: 0, l: 0, gw: 0, gl: 0, pts: 0 };
  });

  data.matches.filter(m => m.status === 'done' && m.team1Id && m.team2Id).forEach(m => {
    if (standings[m.team1Id] && standings[m.team2Id]) {
      standings[m.team1Id].gw += (m.score1 || 0);
      standings[m.team1Id].gl += (m.score2 || 0);
      standings[m.team2Id].gw += (m.score2 || 0);
      standings[m.team2Id].gl += (m.score1 || 0);

      if (m.score1 > m.score2) {
        standings[m.team1Id].w++;
        standings[m.team2Id].l++;
        standings[m.team1Id].pts += 3;
      } else if (m.score2 > m.score1) {
        standings[m.team2Id].w++;
        standings[m.team1Id].l++;
        standings[m.team2Id].pts += 3;
      }
    }
  });

  const sorted = Object.values(standings).sort((a, b) => b.pts - a.pts || (b.gw - b.gl) - (a.gw - a.gl));
  sorted.forEach((s, i) => s.rank = i + 1);
  res.json(sorted);
}));

app.get('/api/settings', asyncRoute(async (req, res) => {
  const data = await readData();
  res.json(data.settings);
}));

app.put('/api/settings', requireAuth, asyncRoute(async (req, res) => {
  const data = await readData();
  Object.assign(data.settings, req.body);
  await writeData(data);

  if (req.body.format) await logAdminAction(req.adminUser, `Updated tournament format to ${req.body.format}`);
  else if (req.body.bracketData) await logAdminAction(req.adminUser, 'Updated visual bracket');
  else await logAdminAction(req.adminUser, 'Updated tournament settings');

  res.json(data.settings);
}));

app.post('/api/reset', requireAuth, asyncRoute(async (req, res) => {
  await resetData();
  await logAdminAction(req.adminUser, 'Reset ALL tournament data to defaults');
  res.json({ success: true, message: 'Tournament data reset to defaults' });
}));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

async function startServer() {
  try {
    await connectDatabase();
    await initStorage();

    app.listen(PORT, () => {
      console.log('\n  CIT Rift Games Tournament Server');
      console.log('  --------------------------------');
      console.log(`  Running at  http://localhost:${PORT}`);
      console.log(`  Admin panel http://localhost:${PORT}/admin.html\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
