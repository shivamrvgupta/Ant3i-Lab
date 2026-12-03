// Replaces the test list on a booking request and recalculates its totals.
// Rules:
//  - rejected requests cannot be edited
//  - requests that already have a lab report cannot be edited here (the report
//    was built from the old test list; it must be changed through the report)
//  - codes must exist in the active test catalog
// Totals use catalog rates from the database, with the same GST rule as booking.

const TestCatalog = require('../models/TestCatalog');
const { GST_RATE } = require('./testCatalog');

async function replaceRequestTests(request, codes) {
  if (request.status === 'rejected') {
    return { error: 'Rejected requests cannot be edited.' };
  }
  if (request.reportId) {
    return { error: 'A lab report already exists for this request. Change the tests on the report instead.' };
  }

  const uniqueCodes = [...new Set((codes || []).map(c => String(c).trim()).filter(Boolean))];
  if (!uniqueCodes.length) {
    return { error: 'Select at least one test.' };
  }

  const found = await TestCatalog.find({ code: { $in: uniqueCodes }, isActive: true }).sort({ code: 1 }).lean();
  if (found.length !== uniqueCodes.length) {
    const known = new Set(found.map(t => t.code));
    const missing = uniqueCodes.filter(c => !known.has(c));
    return { error: `Unknown or inactive test code(s): ${missing.join(', ')}` };
  }

  const before = {
    names:  (request.selectedTests || []).map(t => t.name),
    total:  request.totalAmount || 0,
  };

  const selectedTests = found.map(t => ({ code: t.code, name: t.name, method: t.method, rate: t.rate }));
  const subtotal    = selectedTests.reduce((s, t) => s + t.rate, 0);
  const gstAmount   = Math.round(subtotal * GST_RATE);
  const totalAmount = subtotal + gstAmount;

  const after = { names: selectedTests.map(t => t.name), total: totalAmount };
  const changes = [];
  if (before.names.join('|') !== after.names.join('|')) {
    changes.push({ field: 'Tests', from: before.names.join(', '), to: after.names.join(', ') });
  }
  if (before.total !== after.total) {
    changes.push({ field: 'Total (incl. GST)', from: String(before.total), to: String(after.total) });
  }

  request.selectedTests = selectedTests;
  request.subtotal      = subtotal;
  request.gstAmount     = gstAmount;
  request.totalAmount   = totalAmount;
  if (changes.length) {
    request.revisionCount = (request.revisionCount || 0) + 1;
    request.lastRevisedAt = new Date();
  }
  await request.save();

  return { changes };
}

module.exports = { replaceRequestTests };
