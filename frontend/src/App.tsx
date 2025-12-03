import React, { useMemo } from "react";
import { FaceUploader } from "./components/FaceUploader";
import { AudioRecorder } from "./components/AudioRecorder";
import { LipsyncPlayer } from "./components/LipsyncPlayer";
import { ProgressIndicator } from "./components/ProgressIndicator";
import { useLipsyncService } from "./hooks/useLipsyncService";

const App: React.FC = () => {
  const lipsync = useLipsyncService();

  const currentStep = useMemo(() => {
    if (!lipsync.faceId) return 1;
    if (!lipsync.audioId) return 2;
    return 3;
  }, [lipsync.faceId, lipsync.audioId]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <div className="app-title">
            <span className="logo-dot" />
            A2F Real-Time Lipsync
          </div>
          <div className="app-subtitle">
            Drive a high-fidelity digital face from a single image and voice.
          </div>
        </div>
      </header>

      <section className="app-steps">
        <div className={`step-pill ${currentStep === 1 ? "active" : ""}`}>
          <div className="step-index">1</div>
          <span>Upload static face</span>
        </div>
        <div className={`step-pill ${currentStep === 2 ? "active" : ""}`}>
          <div className="step-index">2</div>
          <span>Record / upload speech</span>
        </div>
        <div className={`step-pill ${currentStep === 3 ? "active" : ""}`}>
          <div className="step-index">3</div>
          <span>Generate & preview lipsync</span>
        </div>
      </section>

      <main className="app-main">
        <section className="card">
          <FaceUploader
            faceImageUrl={lipsync.faceImageUrl}
            isUploading={lipsync.isUploadingFace}
            onUpload={lipsync.uploadFaceFile}
          />
          <AudioRecorder
            onUploadReady={lipsync.uploadAudioFile}
            isUploading={lipsync.isUploadingAudio}
            audioReady={!!lipsync.audioId}
          />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            <button
              type="button"
              className="button-primary"
              onClick={lipsync.startLipsync}
              disabled={
                lipsync.isGenerating || !lipsync.faceId || !lipsync.audioId
              }
            >
              {lipsync.isGenerating ? "Generating…" : "Generate Lipsync"}
            </button>
            <button
              type="button"
              className="button-secondary"
              onClick={lipsync.reset}
            >
              Reset Session
            </button>
          </div>
          <div style={{ marginTop: 10 }}>
            <ProgressIndicator
              status={lipsync.jobStatus}
              progress={lipsync.progress}
              error={lipsync.error}
            />
          </div>
        </section>

        <section className="card">
          <LipsyncPlayer videoUrl={lipsync.resultVideoUrl} />
        </section>
      </main>
    </div>
  );
};

export default App;


