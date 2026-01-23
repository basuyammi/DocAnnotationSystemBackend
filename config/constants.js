
// Room Names
export const SOCKET_ROOMS = {
    DOCUMENT_PREFIX: 'document-',
};

// Socket Events
export const SOCKET_EVENTS = {
    DOC_JOIN: 'document:join',
    DOC_LEAVE: 'document:leave',
    DOC_CREATED: 'document:created',
    DOC_DELETED: 'document:deleted',
    DOCS_CLEARED: 'documents:cleared',
    ANN_NEW: 'annotation:new',
    ANN_DELETED: 'annotation:deleted',
};

// HTTP Status Codes
export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    SERVER_ERROR: 500,
};

// Config Defaults
export const DEFAULTS = {
    PORT: 5000,
    JWT_SECRET: 'your_super_secret_key_for_dev_change_me_in_production',
};
