import React, { useEffect, useRef, useState } from "react";

interface Props {
  onUploadReady: (file: File) => void;
  isUploading: boolean;
  audioReady: boolean;
}

type RecorderState = "idle" | "recording" | "recorded";

export const AudioRecorder: React.FC<Props> = ({
  onUploadReady,
  isUploading,
  audioReady
}) => {
  const [recState, setRecState] = useState<RecorderState>("idle");
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | undefined>();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const startTimer = () => {
    setDuration(0);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    timerRef.current = window.setInterval(() => {
      setDuration((d) => d + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRecording = async () => {
    setError(undefined);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });
      const recorder = new MediaRecorder(stream, {
        mimeType: "audio/webm"
      });
      chunksRef.current = [];
      recorder.ondataavailable = (e: BlobEvent) => {
        chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stopTimer();
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], "recording.webm", { type: "audio/webm" });
        onUploadReady(file);
        stream.getTracks().forEach((t) => t.stop());
        setRecState("recorded");
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecState("recording");
      startTimer();
    } catch (err) {
      console.error(err);
      setError("Unable to access microphone. Check browser permissions.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
  };

  useEffect(() => {
    return () => {
      stopTimer();
      mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const formattedDuration = `${String(Math.floor(duration / 60)).padStart(
    2,
    "0"
  )}:${String(duration % 60).padStart(2, "0")}`;

  return (
    <div>
      <div className="card-header">
        <div>
          <div className="card-title">2. Record or Upload Audio</div>
          <div className="card-caption">
            Speak naturally; the model will match your timing and prosody.
          </div>
        </div>
        <span className={`badge ${audioReady ? "success" : ""}`}>
          {audioReady ? "Audio locked in" : "No audio yet"}
        </span>
      </div>
      <div className="card-body">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="audio-wave">
            <div className="audio-wave-bar" />
          </div>
          <div className="audio-meta">
            <span>{formattedDuration}</span>
            <span>{recState === "recording" ? "Recording…" : "Ready"}</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {recState !== "recording" ? (
              <button
                type="button"
                className="button-primary"
                onClick={startRecording}
                disabled={isUploading}
              >
                {recState === "recorded" ? "Re-record" : "Record"}
              </button>
            ) : (
              <button type="button" className="button-secondary" onClick={stopRecording}>
                Stop
              </button>
            )}
          </div>
          {error && (
            <div className="helper-text" style={{ color: "var(--danger)" }}>
              {error}
            </div>
          )}
          <div className="helper-text">
            The recording is uploaded automatically when you stop. You can re-record at
            any time.
          </div>
        </div>
      </div>
    </div>
  );
};


