import React from 'react';
import { X, FileText, ShieldCheck } from 'lucide-react';

const DocumentPreviewModal = ({ docTitle, fileName, onClose }) => {
  if (!docTitle && !fileName) return null;

  const isImage = fileName && (fileName.endsWith('.jpg') || fileName.endsWith('.jpeg') || fileName.endsWith('.png'));

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div className="modal-content max-w-600" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header flex-between flex-items-center p-16 border-b">
          <div className="flex-items-center gap-8">
            <FileText size={20} color="#6B21A8" />
            <h3 className="font-bold text-dark text-base">{docTitle || 'Document Preview'}</h3>
          </div>
          <button type="button" onClick={onClose} className="btn-close hover:bg-gray-100 p-6 rounded-full">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body p-24 text-center">
          <div className="p-12 mb-16 bg-purple-50 rounded-lg text-xs text-purple flex-between">
            <span className="font-semibold">{fileName}</span>
            <span className="flex-items-center gap-4 text-xs font-bold text-purple-700">
              <ShieldCheck size={14} /> Ready for Automated OCR Verification
            </span>
          </div>

          <div className="preview-canvas border rounded-lg bg-gray-50 min-h-250 flex-center flex-column p-20">
            {isImage ? (
              <div className="py-20 text-center">
                <FileText size={48} color="#6B21A8" className="mx-auto mb-12" />
                <p className="text-sm font-medium text-dark">{fileName}</p>
                <span className="text-xs text-muted block mt-4">Attached Image File</span>
              </div>
            ) : (
              <div className="py-20 text-center">
                <FileText size={48} color="#6B21A8" className="mx-auto mb-12" />
                <p className="text-sm font-medium text-dark">{fileName}</p>
                <span className="text-xs text-muted block mt-4">Attached Document (PDF Format)</span>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer flex-end gap-12 p-16 border-t bg-gray-50">
          <button type="button" onClick={onClose} className="btn-secondary-purple py-8 px-16 text-sm">
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentPreviewModal;
