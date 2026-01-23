import * as documentService from '../services/documentService.js';
import { HTTP_STATUS, SOCKET_EVENTS } from '../config/constants.js';

export const createDocument = async (req, res) => {
  try {
    const document = await documentService.createDocument(req.file, req.user?._id);

    const io = req.app.get('socketio');
    if (io) {
      const populated = await document.populate('owner', 'username');
      io.emit(SOCKET_EVENTS.DOC_CREATED, populated);
    }

    res.status(HTTP_STATUS.CREATED).json(document);
  } catch (error) {
    const status = error.message.includes('No document') || error.message.includes('Unsupported')
      ? HTTP_STATUS.BAD_REQUEST
      : HTTP_STATUS.SERVER_ERROR;
    res.status(status).json({ message: error.message || 'Server error during document upload.' });
  }
};

export const getDocuments = async (req, res) => {
  try {
    const documents = await documentService.getAllDocuments();
    res.status(HTTP_STATUS.OK).json(documents);
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ message: 'Server error during documents fetch.' });
  }
};

export const deleteAllDocuments = async (req, res) => {
  try {
    const result = await documentService.deleteAllDocuments(req.user?._id);

    const io = req.app.get('socketio');
    if (io) {
      io.emit(SOCKET_EVENTS.DOCS_CLEARED);
    }

    res.status(HTTP_STATUS.OK).json({
      message: `${result.deletedCount} documents and their annotations deleted successfully.`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(HTTP_STATUS.SERVER_ERROR).json({ message: 'Server error during document deletion.' });
  }
};

export const getDocumentById = async (req, res) => {
  try {
    const document = await documentService.getDocumentById(req.params.id);
    res.status(HTTP_STATUS.OK).json(document);
  } catch (error) {
    const status = error.message === 'Document not found.' ? HTTP_STATUS.NOT_FOUND : HTTP_STATUS.SERVER_ERROR;
    res.status(status).json({ message: error.message });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    await documentService.deleteDocument(req.params.id, req.user?._id);

    const io = req.app.get('socketio');
    if (io) {
      io.emit(SOCKET_EVENTS.DOC_DELETED, { documentId: req.params.id });
    }

    res.status(HTTP_STATUS.OK).json({ message: 'Document and its annotations deleted successfully.' });
  } catch (error) {
    let status = HTTP_STATUS.SERVER_ERROR;
    if (error.message === 'Document not found.') status = HTTP_STATUS.NOT_FOUND;
    else if (error.message.includes('Only the document owner')) status = HTTP_STATUS.FORBIDDEN;

    res.status(status).json({ message: error.message });
  }
};