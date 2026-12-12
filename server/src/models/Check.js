import mongoose from 'mongoose';

const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60;

const checkSchema = new mongoose.Schema({
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
  status: { type: String, enum: ['up', 'down'], required: true },
  statusCode: Number,
  responseTimeMs: Number,
  error: String,
  // MongoDB deletes old checks automatically, so the collection cannot grow forever
  checkedAt: { type: Date, default: Date.now, expires: SEVEN_DAYS_IN_SECONDS },
});

checkSchema.index({ site: 1, checkedAt: -1 });

export const Check = mongoose.model('Check', checkSchema);
