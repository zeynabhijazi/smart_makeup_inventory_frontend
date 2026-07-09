import React, { useState, useRef } from "react";
import "../styles/Style.css";

export default function UploadCard({ 
  preview, 
  onFileSelect, 
  onRemovePreview, 
  onUpload, 
  isProcessing, 
  processingStep 
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type client-side
      const acceptedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/avif',
        'image/heic',
        'image/heif'
      ];
      
      // Also check by extension as fallback
      const fileExt = file.name.toLowerCase().split('.').pop();
      const validExtensions = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic', 'heif'];
      
      if (!acceptedTypes.includes(file.type) && !validExtensions.includes(fileExt)) {
        alert(`Please select a supported image format (JPEG, PNG, WebP, AVIF, HEIC). Selected: ${file.type || file.name}`);
        return;
      }
      
      onFileSelect(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    
    if (file) {
      // Validate file type for drag & drop
      const acceptedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/avif',
        'image/heic',
        'image/heif'
      ];
      
      const fileExt = file.name.toLowerCase().split('.').pop();
      const validExtensions = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic', 'heif'];
      
      if (!acceptedTypes.includes(file.type) && !validExtensions.includes(fileExt)) {
        alert(`Please drag a supported image format (JPEG, PNG, WebP, AVIF, HEIC). Selected: ${file.type || file.name}`);
        return;
      }
      
      if (file && (file.type.startsWith('image/') || validExtensions.includes(fileExt))) {
        onFileSelect(file);
      }
    }
  };

  const handleRemoveClick = () => {
    // Reset the file input value when removing
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onRemovePreview();
  };

  const handleLabelClick = (e) => {
    // When clicking on the preview to select a new file
    if (preview && fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  return (
    <div className="upload-card glass-card">
      <h2>Upload Product Image</h2>
    

      <div 
        className={`upload-box ${isDragging ? 'dragging' : ''} ${preview ? 'has-preview' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          accept=".jpg,.jpeg,.png,.webp,.avif,.heic,.heif,image/jpeg,image/jpg,image/png,image/webp,image/avif,image/heic,image/heif"
          onChange={handleSelect}
          id="file-input"
          disabled={isProcessing}
          style={{ display: 'none' }}
        />
        
        {preview ? (
          // Show preview inside the upload box
          <div className="preview-container">
            <img src={preview} alt="preview" className="preview-img" />
            {!isProcessing && (
              <button 
                type="button" 
                className="remove-btn" 
                onClick={handleRemoveClick}
              >
                ✕
              </button>
            )}
            
            {/* Clickable overlay for re-uploading */}
            {!isProcessing && (
              <div 
                className="reupload-overlay"
                onClick={handleLabelClick}
                title="Click to upload a different image"
              >
     
              </div>
            )}
          </div>
        ) : (
          // Show upload instructions when no preview
          <label htmlFor="file-input" className="upload-label">
            <div className="upload-instructions">
              <div className="upload-icon">📷</div>
              <p>Drag & drop or click to upload</p>
              <span className="file-types">JPEG, PNG, WebP, AVIF, HEIC up to 30MB</span>
            </div>
          </label>
        )}

        {/* Processing overlay */}
        {isProcessing && (
          <div className="processing-overlay">
            <div className="processing-spinner-small"></div>
            
          </div>
        )}
      </div>

      <button 
        className="upload-btn" 
        onClick={onUpload} 
        disabled={!preview || isProcessing}
      >
        {isProcessing ? (
          <>
            <span>Processing...</span>
            <div className="processing-spinner-btn"></div>
          </>
        ) : (
          <>
            <span>Upload Product</span>
            <span className="btn-icon">→</span>
          </>
        )}
      </button>
    </div>
  );
}