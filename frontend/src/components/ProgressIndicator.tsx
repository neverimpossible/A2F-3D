import React from "react";
import { JobStatus } from "../types";

interface Props {
  status?: JobStatus;
  progress: number;
  error?: string;
}

export const ProgressIndicator: React.FC<Props> = ({ status, progress, error }) => {
  const label =
    status === "COMPLETED"
      ? "Render complete"
      : status === "FAILED"
      ? "Job failed"
      : status === "PROCESSING"
      ? "GPU pipeline running"
      : status === "PENDING"
      ? "Queued"
      : "Idle";

  return (
    <div className="progress-root">
      <div className="progress-label-row">
        <span className="progress-status">{label}</span>
        <span className="progress-percent">{progress}%</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      {error && <div style={{ fontSize: 11, color: "var(--danger)" }}>{error}</div>}
    </div>
  );
};


