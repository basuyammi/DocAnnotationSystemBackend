
import * as annotationService from '../services/annotationService.js';
import { HTTP_STATUS, SOCKET_EVENTS, SOCKET_ROOMS } from '../config/constants.js';

export const createAnnotation = async (req, res) => {
  try {
    const { documentId, startIndex, endIndex, selectedText, comment } = req.body;
    const userId = req.user._id;

    if (!documentId || startIndex === undefined || endIndex === undefined || !selectedText) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ message: 'Missing required fields.' });
    }

    const newAnnotation = await annotationService.createAnnotation({
      documentId,
      userId,
      startIndex,
      endIndex,
      selectedText,
      comment
    });

    const io = req.app.get('socketio');
    if (io) {
      const populated = await newAnnotation.populate('userId', 'username');
      io.to(`${SOCKET_ROOMS.DOCUMENT_PREFIX}${documentId}`).emit(SOCKET_EVENTS.ANN_NEW, populated);
    }

    res.status(HTTP_STATUS.CREATED).json(newAnnotation);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ message: 'Duplicate annotation on the same text selection.' });
    }
    res.status(HTTP_STATUS.SERVER_ERROR).json({ message: 'Server error creating annotation.' });
  }
};

export const getAnnotations = async (req, res) => {
  try {
    const { documentId } = req.params;
    const annotations = await annotationService.getAnnotationsByDocument(documentId);
    res.status(HTTP_STATUS.OK).json(annotations);
  } catch (error) {
    res.status(HTTP_STATUS.SERVER_ERROR).json({ message: 'Server error fetching annotations.' });
  }
};

export const deleteAnnotation = async (req, res) => {
  try {
    const documentId = await annotationService.deleteAnnotation(req.params.id, req.user._id);

    if (documentId) {
      const io = req.app.get('socketio');
      if (io) {
        io.to(`${SOCKET_ROOMS.DOCUMENT_PREFIX}${documentId}`).emit(SOCKET_EVENTS.ANN_DELETED, {
          annotationId: req.params.id,
          documentId
        });
      }
    }

    res.status(HTTP_STATUS.OK).json({ message: 'Annotation deleted successfully.' });
  } catch (error) {
    let status = HTTP_STATUS.SERVER_ERROR;
    if (error.message === 'Not authorized to delete this annotation') status = HTTP_STATUS.FORBIDDEN;
    if (error.message === 'Annotation not found') status = HTTP_STATUS.NOT_FOUND;
    res.status(status).json({ message: error.message });
  }
};
