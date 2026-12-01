// Shared helpers for list search/filter forms (reports, requests).
const escRe = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function dateRange(from, to) {
  const r = {};
  if (from) r.$gte = new Date(from);
  if (to)   { const d = new Date(to); d.setHours(23, 59, 59, 999); r.$lte = d; }
  return Object.keys(r).length ? r : null;
}

const keepQuery = q => Object.entries(q)
  .filter(([k, v]) => k !== 'page' && v)
  .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');

module.exports = { escRe, dateRange, keepQuery };
