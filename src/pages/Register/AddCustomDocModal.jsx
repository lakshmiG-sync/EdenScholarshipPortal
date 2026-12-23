import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import InputField from '../../components/InputField';
import documentService from '../../services/documentService';

const AddCustomDocModal = ({ onSave, onClose }) => {
  const [formData, setFormData] = useState({
    docName: '',
    description: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.docName.trim() || !selectedFile) {
      setError('Please provide Document Name and choose a file to upload.');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      const uploaded = await documentService.uploadDocument('CUSTOM', formData.docName, selectedFile);
      onSave({
        id: uploaded.id,
        name: uploaded.documentName || formData.docName,
        description: formData.description,
        fileName: uploaded.originalFilename || selectedFile.name,
        status: 'Uploaded',
        size: `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`,
        uploadDate: new Date().toLocaleDateString()
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to upload custom document to backend.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="modal-backdrop animate-fade-in">
      <div className="modal-card" style={{ maxWidth: '520px' }}>
        <div className="flex-between mb-16">
          <h3 className="card-sub-title">Add Additional Supporting Document</h3>
          <button onClick={onClose} className="icon-action-btn"><X size={16} /></button>
        </div>

        {error && <div className="auth-error-alert mb-12">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <InputField
            label="Document Name *"
            placeholder="e.g. Sports Certificate / Bonafide / Internship Cert"
            value={formData.docName}
            onChange={(e) => setFormData({ ...formData, docName: e.target.value })}
            required
          />

          <div className="input-group-field">
            <label className="input-label">Description (Optional)</label>
            <textarea
              className="custom-textarea"
              rows={3}
              placeholder="Brief description of this supporting document..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            ></textarea>
          </div>

          <div className="input-group-field mt-12">
            <label className="input-label">Upload File (PDF, PNG, JPG, Max 10MB) *</label>
            <input
              type="file"
              className="file-chooser-input"
              onChange={(e) => setSelectedFile(e.target.files[0] || null)}
            />
          </div>

          <div className="flex-between mt-20">
            <button type="button" onClick={onClose} className="btn-wizard-cancel" disabled={isUploading}>Cancel</button>
            <button type="submit" className="btn-create-sch" disabled={isUploading}>
              <Check size={16} /> {isUploading ? 'Uploading...' : 'Save Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCustomDocModal;
