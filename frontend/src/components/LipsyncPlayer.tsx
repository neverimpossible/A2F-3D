import React from "react";

interface Props {
  videoUrl?: string;
}

export const LipsyncPlayer: React.FC<Props> = ({ videoUrl }) => {
  return (
    <div>
      <div className="card-header">
        <div>
          <div className="card-title">3. Preview</div>
          <div className="card-caption">
            Your face is driven by the audio in real time.
          </div>
        </div>
        <span className={`badge ${videoUrl ? "success" : ""}`}>
          {videoUrl ? "Ready to play" : "Waiting for result"}
        </span>
      </div>
      <div className="card-body">
        {videoUrl ? (
          <div className="video-frame">
            <video src={videoUrl} controls autoPlay loop />
          </div>
        ) : (
          <div className="helper-text">
            Once the GPU finishes rendering, your video will appear here.
          </div>
        )}
      </div>
    </div>
  );
};


