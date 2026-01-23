import mongoose from 'mongoose';

const annotationSchema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  comment: { type: String, required: true },
  startIndex: { type: Number, required: true },
  endIndex: { type: Number, required: true },
  selectedText: { type: String, required: true }, // The actual text that was highlighted
}, { timestamps: true });

// A user cannot create the exact same annotation on the same text range twice.
annotationSchema.index({ documentId: 1, userId: 1, startIndex: 1, endIndex: 1 }, { unique: true });

export default mongoose.model('Annotation', annotationSchema);
