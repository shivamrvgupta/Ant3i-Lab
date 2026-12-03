// Activity log: records every write (POST) made by admins and employees.
const AuditLog    = require('../models/AuditLog');
const Report      = require('../models/Report');
const TestRequest = require('../models/TestRequest');
const User        = require('../models/User');
const logger      = require('../config/logger');

const ENTITIES = {
  reports:      'Report',
  requests:     'Booking request',
  employees:    'Employee',
  catalog:      'Test catalog',
  'fuel-types': 'Fuel type',
  customers:    'Customer',
};
const VERBS = {
  edit: 'Updated', accept: 'Accepted', reject: 'Rejected', send: 'Sent',
  toggle: 'Toggled', 'payment-toggle': 'Toggled payment', merge: 'Merged',
  tests: 'Edited tests', 'resend-invoice': 'Resent invoice',
};
const SECRET = /pass|token|secret/i;

function sanitiseBody(body) {
  if (!body || typeof body !== 'object') return '';
  const out = {};
  for (const [k, v] of Object.entries(body)) {
    if (SECRET.test(k)) continue;
    out[k] = typeof v === 'string' && v.length > 200 ? v.slice(0, 200) + '…' : v;
  }
  const s = JSON.stringify(out);
  return s.length > 2000 ? s.slice(0, 2000) + '…' : s;
}

async function labelFor(entity, id) {
  if (!id) return '';
  try {
    if (entity === 'Report')          return (await Report.findById(id, 'reportNo').lean())?.reportNo || id;
    if (entity === 'Booking request') return (await TestRequest.findById(id, 'requestNo').lean())?.requestNo || id;
    if (entity === 'Employee')        return (await User.findById(id, 'name').lean())?.name || id;
  } catch (_) { /* fall through */ }
  return id;
}

// Express middleware — mount after verifyJWT so req.user exists.
function auditWrites(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  const path = req.originalUrl.split('?')[0];
  res.on('finish', async () => {
    if (res.statusCode >= 400 || !req.user) return;
    try {
      const m = path.replace(/^\/(admin|employee)/, '').match(/^\/([\w-]+)(?:\/([a-f0-9]{24}))?(?:\/([\w-]+))?\/?$/);
      const seg = m ? m[1] : '';
      const id  = m ? m[2] : '';
      const verb = m ? m[3] : '';
      const entity = ENTITIES[seg] || seg || 'System';
      const action = VERBS[verb] || (verb ? verb.charAt(0).toUpperCase() + verb.slice(1) : (id ? 'Updated' : 'Created'));
      await AuditLog.create({
        user: req.user.id,
        userName: req.user.name,
        role: req.user.role,
        action, entity,
        entityId: id || '',
        entityLabel: await labelFor(entity, id),
        changes: req.auditChanges || [],
        details: sanitiseBody(req.body),
        method: req.method,
        path,
        ip: req.ip,
      });
    } catch (err) {
      logger.error(`audit log failed: ${err.message}`);
    }
  });
  next();
}

// ── Report diff ──────────────────────────────────────────────────────────────
const dateStr = d => (d ? new Date(d).toISOString().slice(0, 10) : '');
const SCALARS = [
  ['customer', 'Customer'], ['sampleName', 'Sample name'], ['fuelType', 'Fuel type'],
  ['sampleId', 'Sample ID'], ['packingCondition', 'Packing condition'], ['specStd', 'Specification'],
  ['overallStatus', 'Overall status'],
];
function diffReport(before, after) {
  const changes = [];
  const push = (field, from, to) => { if (String(from ?? '') !== String(to ?? '')) changes.push({ field, from: String(from ?? ''), to: String(to ?? '') }); };
  SCALARS.forEach(([k, label]) => push(label, before[k], after[k]));
  push('Report date', dateStr(before.reportDate), dateStr(after.reportDate));
  push('Date received', dateStr(before.dateReceived), dateStr(after.dateReceived));
  const val = p => (p.display != null && p.display !== '' ? p.display : (p.value ?? ''));
  const b = new Map((before.params || []).map(p => [p.name, val(p)]));
  const a = new Map((after.params || []).map(p => [p.name, val(p)]));
  for (const name of new Set([...b.keys(), ...a.keys()])) {
    if (!b.has(name)) push(name, '(not present)', a.get(name));
    else if (!a.has(name)) push(name, b.get(name), '(removed)');
    else push(name, b.get(name), a.get(name));
  }
  return changes;
}

module.exports = { auditWrites, diffReport };
