import mongoose from 'mongoose';

// One incident = one continuous period of downtime
const incidentSchema = new mongoose.Schema({
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
  reason: { type: String, required: true },
  startedAt: { type: Date, required: true },
  endedAt: { type: Date, default: null },
});

incidentSchema.index({ site: 1, startedAt: -1 });

export const Incident = mongoose.model('Incident', incidentSchema);
