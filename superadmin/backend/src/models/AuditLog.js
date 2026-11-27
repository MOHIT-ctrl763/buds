import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: String, required: true },
    action: { type: String, required: true },
    target: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('AuditLog', auditLogSchema);
