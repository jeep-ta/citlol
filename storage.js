const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const { getDefaultData } = require('./defaultData');
const TournamentState = require('./models/TournamentState');
const Admin = require('./models/Admin');
const AdminLog = require('./models/AdminLog');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'tournament.json');
const ADMINS_FILE = path.join(DATA_DIR, 'admins.json');
const LOGS_FILE = path.join(DATA_DIR, 'admin_logs.txt');

function usingDatabase() {
  return mongoose.connection.readyState === 1;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJsonFile(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJsonFile(file, data) {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, passwordHash) {
  const [salt, storedHash] = passwordHash.split(':');
  if (!salt || !storedHash) return false;

  const hash = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHash, 'hex');
  return stored.length === hash.length && crypto.timingSafeEqual(stored, hash);
}

async function seedAdmins() {
  const adminCount = await Admin.countDocuments();
  if (adminCount > 0) return;

  const admins = readJsonFile(ADMINS_FILE, { admin: 'admin' });
  const docs = Object.entries(admins).map(([username, password]) => ({
    username,
    passwordHash: hashPassword(password)
  }));

  if (docs.length > 0) await Admin.insertMany(docs);
}

async function seedTournamentState() {
  const existing = await TournamentState.findOne({ key: 'main' });
  if (existing) return;

  const data = readJsonFile(DATA_FILE, getDefaultData());
  await TournamentState.create({ key: 'main', ...data });
}

async function initStorage() {
  if (!usingDatabase()) {
    ensureDataDir();
    if (!fs.existsSync(DATA_FILE)) writeJsonFile(DATA_FILE, getDefaultData());
    if (!fs.existsSync(ADMINS_FILE)) writeJsonFile(ADMINS_FILE, { admin: 'admin' });
    return;
  }

  await seedTournamentState();
  await seedAdmins();
}

async function readData() {
  if (!usingDatabase()) {
    ensureDataDir();
    const data = readJsonFile(DATA_FILE, null);
    if (data) return data;

    const defaults = getDefaultData();
    writeJsonFile(DATA_FILE, defaults);
    return defaults;
  }

  const state = await TournamentState.findOne({ key: 'main' }).lean();
  if (state) {
    return {
      teams: clone(state.teams),
      matches: clone(state.matches),
      settings: clone(state.settings)
    };
  }

  const defaults = getDefaultData();
  await TournamentState.create({ key: 'main', ...defaults });
  return defaults;
}

async function writeData(data) {
  if (!usingDatabase()) {
    writeJsonFile(DATA_FILE, data);
    return;
  }

  await TournamentState.findOneAndUpdate(
    { key: 'main' },
    { teams: data.teams, matches: data.matches, settings: data.settings },
    { upsert: true, new: true }
  );
}

async function resetData() {
  const defaults = getDefaultData();
  await writeData(defaults);
  return defaults;
}

async function validateAdmin(username, password) {
  if (!usingDatabase()) {
    ensureDataDir();
    if (!fs.existsSync(ADMINS_FILE)) writeJsonFile(ADMINS_FILE, { admin: 'admin' });
    const admins = readJsonFile(ADMINS_FILE, {});
    return Boolean(admins[username] && admins[username] === password);
  }

  const admin = await Admin.findOne({ username });
  return Boolean(admin && verifyPassword(password, admin.passwordHash));
}

async function logAdminAction(username, action) {
  const safeUsername = username || 'public';

  if (!usingDatabase()) {
    ensureDataDir();
    const timestamp = new Date().toISOString();
    fs.appendFileSync(LOGS_FILE, `[${timestamp}] ${safeUsername} - ${action}\n`);
    return;
  }

  await AdminLog.create({ username: safeUsername, action });
}

module.exports = {
  initStorage,
  readData,
  writeData,
  resetData,
  validateAdmin,
  logAdminAction
};
