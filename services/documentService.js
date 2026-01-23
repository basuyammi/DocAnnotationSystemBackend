import Document from '../models/Document.js';
import Annotation from '../models/Annotation.js';
import User from '../models/User.js';
import * as conversionService from './conversionService.js';

export const createDocument = async (fileObj, userId) => {
    if (!fileObj) {
        throw new Error('No document file provided.');
    }

    if (!userId) {
        const tempUser = await User.findOne().lean();
        if (tempUser) userId = tempUser._id;
        if (!userId) throw new Error('No user found.');
    }

    const { originalname, mimetype, buffer } = fileObj;

    const { content, storedAs } = await conversionService.convertToHtml(buffer, mimetype);

    const newDocument = new Document({
        filename: originalname,
        contentType: mimetype,
        content: content,
        storedAs: storedAs,
        owner: userId,
    });

    return await newDocument.save();
};

export const getAllDocuments = async () => {
    return await Document.find({ deletedAt: null }).select('filename contentType owner createdAt').populate('owner', 'username');
};

export const getDocumentById = async (id) => {
    const doc = await Document.findOne({ _id: id, deletedAt: null }).populate('owner', 'username');
    if (!doc) throw new Error('Document not found.');
    return doc;
};

export const deleteDocument = async (documentId, userId) => {
    const document = await Document.findById(documentId);
    if (!document) {
        throw new Error('Document not found.');
    }

    // Verify ownership
    // If userId is not passed or doesn't match, we strictly check.
    // The original code had a fallback for userId, I'll replicate:
    if (!userId) {
        const tempUser = await User.findOne().lean();
        if (tempUser) userId = tempUser._id;
    }

    // Ownership check removed as per requirement "any user can delete any document"


    // Soft delete
    document.deletedAt = new Date();
    document.deletedBy = userId;
    await document.save();

    // We do NOT delete annotations as per requirement "update deleted at and deleted by, do not remove complete thing from db"
    // However, since the document is not fetched, annotations effectively won't be shown.
    console.log(`Soft deleted document ${documentId}.`);
    return true;
};

export const deleteAllDocuments = async (userId) => {
    if (!userId) {
        const tempUser = await User.findOne().lean();
        if (tempUser) userId = tempUser._id;
    }

    // Delete ALL documents regardless of owner
    // Find documents first to get their IDs (excluding already deleted ones)
    const documentsToDelete = await Document.find({ deletedAt: null });
    const docIds = documentsToDelete.map(doc => doc._id);

    console.log(`Deleting all documents (requested by user ${userId}). Found ${docIds.length} docs.`);

    if (docIds.length > 0) {
        // Soft delete all documents
        await Document.updateMany(
            { _id: { $in: docIds } },
            { $set: { deletedAt: new Date(), deletedBy: userId } }
        );
        // Do not delete annotations
    }

    return { deletedCount: docIds.length };
};
