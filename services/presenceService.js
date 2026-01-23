
// Simple in-memory store for presence (for MVP)
// In production, use Redis.

const activeUsers = {}; // { documentId: { socketId: { userId, username, cursor: {x, y, index} } } }

export const addUserToDocument = (documentId, socketId, user) => {
    if (!activeUsers[documentId]) {
        activeUsers[documentId] = {};
    }
    activeUsers[documentId][socketId] = {
        userId: user._id, // or just user.id
        username: user.username,
        cursor: null
    };
    return Object.values(activeUsers[documentId]);
};

export const removeUserFromDocument = (documentId, socketId) => {
    if (activeUsers[documentId]) {
        delete activeUsers[documentId][socketId];
        if (Object.keys(activeUsers[documentId]).length === 0) {
            delete activeUsers[documentId];
        }
    }
    // Return remaining users or empty list
    return activeUsers[documentId] ? Object.values(activeUsers[documentId]) : [];
};

export const updateCursor = (documentId, socketId, cursorData) => {
    if (activeUsers[documentId] && activeUsers[documentId][socketId]) {
        activeUsers[documentId][socketId].cursor = cursorData;
    }
    return activeUsers[documentId] ? Object.values(activeUsers[documentId]) : [];
};

export const getDocumentUsers = (documentId) => {
    return activeUsers[documentId] ? Object.values(activeUsers[documentId]) : [];
};
