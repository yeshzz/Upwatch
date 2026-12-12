import mongoose from 'mongoose';

const siteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    url: { type: String, required: true, unique: true, maxlength: 500 },
    // Latest result, stored here so the list page needs only one query
    status: { type: String, enum: ['pending', 'up', 'down'], default: 'pending' },
    statusCode: { type: Number, default: null },
    responseTimeMs: { type: Number, default: null },
    error: { type: String, default: null },
    lastCheckedAt: { type: Date, default: null },
    sslExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const Site = mongoose.model('Site', siteSchema);
