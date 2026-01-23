import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  contentType: { type: String, required: true }, // 'text/plain' or 'application/pdf'
  content: { type: String }, // For text files. For PDFs, might store a reference to storage.
  storedAs: { type: String, required: true, enum: ['text', 'pdf', 'html'] },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

// Indexing for faster history lookups and soft-delete filtering
documentSchema.index({ owner: 1, deletedAt: 1 });
documentSchema.index({ filename: 1 });

export default mongoose.model('Document', documentSchema);
