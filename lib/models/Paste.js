import mongoose from "mongoose";

const PasteSchema = new mongoose.Schema({
  pasteId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  content: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    // Remove index: true from here
  },
  expiresAt: {
    type: Date,
    default: null,
    // Remove index: true from here
  },
  maxViews: {
    type: Number,
    default: null,
  },
  remainingViews: {
    type: Number,
    default: null,
  },
});

// TTL Index for automatic deletion of expired pastes
// Only define indexes using schema.index() to avoid duplicates
PasteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Delete if no expiresAt or maxViews (keep for 30 days by default)
PasteSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 }); // 30 days

export default mongoose.models.Paste || mongoose.model("Paste", PasteSchema);
