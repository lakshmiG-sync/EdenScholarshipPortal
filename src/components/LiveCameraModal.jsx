import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, CheckCircle2, AlertCircle, X } from 'lucide-react';
import studentService from '../services/studentService';

const LiveCameraModal = ({ onSelfieUploaded, onClose }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [cameraLoading, setCameraLoading] = useState(true);

  const [capturedImage, setCapturedImage] = useState(null); // Data URL for preview
  const [capturedFile, setCapturedFile] = useState(null);   // File object for upload
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Start Browser Camera Feed
  const startCamera = async () => {
    setCameraLoading(true);
    setCameraError('');
    setCapturedImage(null);
    setCapturedFile(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API is not supported by your browser. Please use Chrome, Edge, or Firefox.');
      setCameraLoading(false);
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera access denied. Please allow camera permissions in your browser settings to take a live selfie.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera/webcam device was found on your system.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setCameraError('Camera is already in use by another application.');
      } else {
        setCameraError(`Camera Error: ${err.message || 'Unable to access live webcam.'}`);
      }
    } finally {
      setCameraLoading(false);
    }
  };

  // Stop camera tracks helper
  const stopCameraStream = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  useEffect(() => {
    startCamera();

    return () => {
      stopCameraStream();
    };
  }, []);

  // Capture Photo Snapshot from Video Element
  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setCapturedImage(dataUrl);

    // Convert Data URL to Blob / File
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `live_selfie_${Date.now()}.jpg`, { type: 'image/jpeg' });
          setCapturedFile(file);
        }
      },
      'image/jpeg',
      0.92
    );

    // Immediately stop camera stream after capture
    stopCameraStream();
  };

  // Retake Photo: Restart Camera Stream
  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedFile(null);
    startCamera();
  };

  // Confirm & Upload Captured Photo
  const handleUsePhoto = async () => {
    if (!capturedFile) return;

    setUploading(true);
    setUploadError('');

    try {
      const result = await studentService.uploadSelfie(capturedFile);
      if (onSelfieUploaded) {
        onSelfieUploaded(result);
      }
      onClose();
    } catch (err) {
      setUploadError(err.message || 'Failed to upload selfie to backend.');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    stopCameraStream();
    onClose();
  };

  return (
    <div className="modal-backdrop animate-fade-in" style={{ zIndex: 1100 }}>
      <div className="modal-card p-24" style={{ maxWidth: '640px', width: '90%' }}>
        <div className="flex-between mb-16">
          <div className="flex-items-center gap-8">
            <Camera size={22} color="#564468" />
            <h3 className="section-title text-xl font-bold" style={{ margin: 0 }}>
              Live Camera Photo Capture
            </h3>
          </div>
          <button type="button" onClick={handleClose} className="icon-action-btn" aria-label="Close camera modal">
            <X size={18} />
          </button>
        </div>

        {cameraError && (
          <div className="auth-error-alert mb-16 flex-items-center gap-8">
            <AlertCircle size={18} />
            <span>{cameraError}</span>
          </div>
        )}

        {uploadError && (
          <div className="auth-error-alert mb-16">
            {uploadError}
          </div>
        )}

        {/* Hidden Canvas for Drawing Frame */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Live Video Preview OR Captured Snapshot Preview */}
        <div
          className="camera-view-container mb-20 relative bg-black rounded-lg overflow-hidden flex items-center justify-center"
          style={{ minHeight: '340px', width: '100%', position: 'relative' }}
        >
          {cameraLoading && (
            <div className="text-white text-sm">Requesting camera access...</div>
          )}

          {!capturedImage && !cameraError && (
            <div className="relative w-full h-full flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', maxHeight: '420px', objectFit: 'cover' }}
              />
              {/* Face Frame Guide Overlay */}
              <div
                className="absolute inset-0 border-2 border-dashed border-white/60 rounded-full mx-auto my-auto pointer-events-none"
                style={{ width: '220px', height: '280px', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
              />
            </div>
          )}

          {capturedImage && (
            <img
              src={capturedImage}
              alt="Captured Live Selfie"
              style={{ width: '100%', maxHeight: '420px', objectFit: 'cover' }}
            />
          )}
        </div>

        {/* Action Controls */}
        <div className="flex-between flex-wrap gap-12 mt-16">
          {!capturedImage ? (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="btn-wizard-cancel"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCapture}
                className="btn-create-sch flex-items-center gap-8"
                disabled={cameraLoading || Boolean(cameraError)}
              >
                <Camera size={16} /> Capture Live Photo
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="btn-still-ticket flex-items-center gap-8"
                disabled={uploading}
              >
                <RefreshCw size={16} /> Retake
              </button>
              <button
                type="button"
                onClick={handleUsePhoto}
                className="btn-create-sch flex-items-center gap-8"
                disabled={uploading}
              >
                <CheckCircle2 size={16} /> {uploading ? 'Uploading Selfie...' : 'Use Photo & Upload'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveCameraModal;
