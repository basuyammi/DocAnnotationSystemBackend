import mammoth from 'mammoth';

/**
 * Document conversion service.
 * DOCX is converted to HTML for easier inline editing/annotation.
 * PDF is passed as Base64 for high-fidelity frontend rendering via PDF.js.
 */
export const convertToHtml = async (buffer, mimetype) => {
    if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const result = await mammoth.convertToHtml({ buffer });
        return {
            content: result.value,
            storedAs: 'html'
        };
    } else if (mimetype === 'application/pdf') {
        return {
            content: buffer.toString('base64'),
            storedAs: 'pdf'
        };
    } else if (mimetype === 'text/plain') {
        return {
            content: buffer.toString('utf8'),
            storedAs: 'text'
        };
    } else {
        throw new Error(`Unsupported document type: ${mimetype}`);
    }
};
