import { createDocument } from '../controllers/documentController.js';

describe('Document Controller', () => {
  it('should have a createDocument function', () => {
    expect(createDocument).toBeDefined();
  });
});
