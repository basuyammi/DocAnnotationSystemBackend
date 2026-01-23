
import Annotation from '../models/Annotation.js';

export const createAnnotation = async (data) => {
    const { documentId, userId, startIndex, endIndex, selectedText, comment } = data;
    // Basic validation could go here
    const annotation = new Annotation({
        documentId,
        userId,
        startIndex,
        endIndex,
        selectedText,
        comment
    });
    return await annotation.save();
};

export const getAnnotationsByDocument = async (documentId) => {
    return await Annotation.find({ documentId })
        .populate('userId', 'username')
        .sort({ createdAt: -1 });
};

export const deleteAnnotation = async (annotationId, userId) => {
    const annotation = await Annotation.findById(annotationId);
    if (!annotation) {
        return null;
    }

    // Check ownership
    // Assuming userId is passed. 
    if (annotation.userId.toString() !== userId.toString()) {
        throw new Error('Not authorized to delete this annotation');
    }

    const documentId = annotation.documentId;
    await Annotation.findByIdAndDelete(annotationId);
    return documentId;
};
