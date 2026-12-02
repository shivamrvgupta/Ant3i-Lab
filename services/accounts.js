// Sales / payment figures, computed from accepted booking requests.
const TestRequest = require('../models/TestRequest');

const TZ = 'Asia/Kolkata';
const ymd = d => {
  const p = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return p.toISOString().slice(0, 10);
};

const PRESETS = [
  ['today', 'Today'], ['week', 'This week'], ['month', 'This month'],
  ['year', 'This year'], ['fy', 'Financial year'], ['all', 'All time'], ['custom', 'Custom range'],
];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Resolve ?range=… (or custom from/to) into concrete from/to dates.
// Weeks start on Monday; the financial year runs 1 Apr – 31 Mar (India).
async function parseRange(q = {}) {
  const now = new Date();
  const today = ymd(now);
  const payment = ['paid', 'unpaid'].includes(q.payment) ? q.payment : '';
  let range = PRESETS.some(p => p[0] === q.range) ? q.range : (DATE_RE.test(q.from || '') || DATE_RE.test(q.to || '') ? 'custom' : 'month');
  let from, to = today;

  if (range === 'today') {
    from = today;
  } else if (range === 'week') {
    from = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)));
  } else if (range === 'month') {
    from = ymd(new Date(now.getFullYear(), now.getMonth(), 1));
  } else if (range === 'year') {
    from = ymd(new Date(now.getFullYear(), 0, 1));
  } else if (range === 'fy') {
    const y = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    from = ymd(new Date(y, 3, 1));
    to = ymd(new Date(y + 1, 2, 31));
  } else if (range === 'all') {
    const first = await TestRequest.findOne({ status: 'accepted' }).sort({ createdAt: 1 }).select('createdAt').lean();
    from = first ? ymd(first.createdAt) : today;
  } else {
    from = DATE_RE.test(q.from || '') ? q.from : ymd(new Date(now.getTime() - 29 * 86400000));
    to   = DATE_RE.test(q.to   || '') ? q.to   : today;
    if (from > to) [from, to] = [to, from];
  }
  return { range, from, to, payment };
}

function matchFor({ from, to, payment }) {
  const m = {
    status: 'accepted',
    createdAt: { $gte: new Date(from + 'T00:00:00'), $lte: new Date(to + 'T23:59:59.999') },
  };
  if (payment) m.paymentStatus = payment;
  return m;
}

async function getAccounts(filters) {
  const match = matchFor(filters);
  const days = Math.round((new Date(filters.to) - new Date(filters.from)) / 86400000) + 1;
  const unit = days > 1100 ? 'year' : days > 92 ? 'month' : 'day';
  const monthly = unit !== 'day';
  const fmt = unit === 'year' ? '%Y' : unit === 'month' ? '%Y-%m' : '%Y-%m-%d';

  const [byPay, series, topCustomers, topTests, pending] = await Promise.all([
    TestRequest.aggregate([{ $match: match }, { $group: {
      _id: '$paymentStatus', total: { $sum: '$totalAmount' }, gst: { $sum: '$gstAmount' }, subtotal: { $sum: '$subtotal' }, n: { $sum: 1 } } }]),
    TestRequest.aggregate([{ $match: match }, { $group: {
      _id: { d: { $dateToString: { format: fmt, date: '$createdAt', timezone: TZ } }, p: '$paymentStatus' },
      total: { $sum: '$totalAmount' } } }]),
    TestRequest.aggregate([{ $match: match }, { $group: {
      _id: { $cond: [{ $gt: [{ $strLenCP: { $ifNull: ['$company', ''] } }, 0] }, '$company', '$name'] },
      total: { $sum: '$totalAmount' },
      unpaid: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'unpaid'] }, '$totalAmount', 0] } },
      n: { $sum: 1 } } }, { $sort: { total: -1 } }, { $limit: 8 }]),
    TestRequest.aggregate([{ $match: match }, { $unwind: '$selectedTests' }, { $group: {
      _id: '$selectedTests.name', total: { $sum: '$selectedTests.rate' }, n: { $sum: 1 } } }, { $sort: { total: -1 } }, { $limit: 8 }]),
    TestRequest.aggregate([{ $match: { status: 'pending', createdAt: match.createdAt } }, { $group: { _id: null, total: { $sum: '$totalAmount' }, n: { $sum: 1 } } }]),
  ]);

  const get = k => byPay.find(x => x._id === k) || { total: 0, gst: 0, subtotal: 0, n: 0 };
  const paid = get('paid'), unpaid = get('unpaid');
  const count = paid.n + unpaid.n;
  const kpi = {
    total: paid.total + unpaid.total, paid: paid.total, unpaid: unpaid.total,
    gst: paid.gst + unpaid.gst, subtotal: paid.subtotal + unpaid.subtotal,
    count, paidCount: paid.n, unpaidCount: unpaid.n,
    avg: count ? Math.round((paid.total + unpaid.total) / count) : 0,
    collectedPct: paid.total + unpaid.total ? Math.round(paid.total * 100 / (paid.total + unpaid.total)) : 0,
    pendingAmount: pending[0]?.total || 0, pendingCount: pending[0]?.n || 0,
  };

  // Gap-filled labels
  const labels = [];
  if (unit === 'year') {
    for (let y = +filters.from.slice(0, 4); y <= +filters.to.slice(0, 4); y++) labels.push(String(y));
  } else if (unit === 'month') {
    const d = new Date(filters.from + 'T00:00:00'); d.setDate(1);
    const end = new Date(filters.to + 'T00:00:00');
    while (d <= end) { labels.push(ymd(d).slice(0, 7)); d.setMonth(d.getMonth() + 1); }
  } else {
    for (let i = 0; i < days; i++) labels.push(ymd(new Date(new Date(filters.from + 'T00:00:00').getTime() + i * 86400000)));
  }
  const pick = p => labels.map(l => (series.find(s => s._id.d === l && s._id.p === p) || {}).total || 0);

  return {
    filters, kpi, monthly, unit,
    series: { labels, paid: pick('paid'), unpaid: pick('unpaid') },
    topCustomers: topCustomers.map(c => ({ name: c._id, total: c.total, unpaid: c.unpaid, n: c.n })),
    topTests: topTests.map(t => ({ name: t._id, total: t.total, n: t.n })),
  };
}

module.exports = { parseRange, matchFor, getAccounts, PRESETS };
