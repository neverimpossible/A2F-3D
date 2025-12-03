import React, { ChangeEvent, useRef } from "react";

interface Props {
  faceImageUrl?: string;
  isUploading: boolean;
  onUpload: (file: File) => void;
}

export const FaceUploader: React.FC<Props> = ({
  faceImageUrl,
  isUploading,
  onUpload
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
  };

  return (
    <div>
      <div className="card-header">
        <div>
          <div className="card-title">1. Upload Face</div>
          <div className="card-caption">
            High-resolution, front-facing portrait works best.
          </div>
        </div>
        <span className="badge">
          {faceImageUrl ? "Face locked in" : "Waiting for image"}
        </span>
      </div>
      <div className="card-body">
        <div className="input-file">
          <div className="input-file-drop" onClick={() => inputRef.current?.click()}>
            {!faceImageUrl ? (
              <>
                <div style={{ fontSize: 13, fontWeight: 500 }}>
                  Drop your face image or click to browse
                </div>
                <div className="helper-text">
                  JPEG / PNG / WebP • Ideally 1024px or larger
                </div>
              </>
            ) : (
              <>
                <img src={faceImageUrl} alt="Uploaded face" className="preview-face" />
                <div className="helper-text">
                  Your face is ready. You can replace it at any time.
                </div>
              </>
            )}
          </div>
          <button
            type="button"
            className="button-secondary"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
          >
            {isUploading ? "Uploading..." : faceImageUrl ? "Replace Image" : "Choose Image"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>
      </div>
    </div>
  );
};


