import api from './api';

export const documentService = {
  // Upload document via MultipartFile
  async uploadDocument(documentType, documentName, file) {
    const formData = new FormData();
    formData.append('documentType', documentType);
    if (documentName) formData.append('documentName', documentName);
    formData.append('file', file);

    try {
      const res = await api.post('/students/me/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data;
    } catch (err) {
      console.error('Document upload failed:', err);
      throw new Error(err.response?.data?.message || 'Failed to upload document.');
    }
  },

  // Get list of uploaded documents
  async getDocuments() {
    try {
      const res = await api.get('/students/me/documents');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch documents:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch uploaded documents.');
    }
  },

  // Delete document by ID
  async deleteDocument(id) {
    try {
      await api.delete(`/students/me/documents/${id}`);
    } catch (err) {
      console.error('Failed to delete document:', err);
      throw new Error(err.response?.data?.message || 'Failed to delete document.');
    }
  }
};

export default documentService;
