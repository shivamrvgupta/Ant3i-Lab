const mongoose = require('mongoose');

const changeSchema = new mongoose.Schema({
  field: String,
  from:  String,
  to:    String,
}, { _id: false });

const auditLogSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName:    String,
  role:        String,
  action:      String,   // e.g. "Updated", "Created", "Accepted"
  entity:      String,   // e.g. "Report", "Booking request"
  entityId:    String,
  entityLabel: String,   // e.g. report number
  changes:     [changeSchema],
  details:     String,   // sanitised request body (no passwords)
  method:      String,
  path:        String,
  ip:          String,
}, { timestamps: { createdAt: true, updatedAt: false } });

auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
