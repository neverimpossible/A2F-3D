import { useCallback, useEffect, useRef, useState } from "react";
import {
  uploadFace,
  uploadAudio,
  generateLipsync,
  fetchJobStatus
} from "../services/api";
import { JobStatus, JobStatusResponse } from "../types";

interface UseLipsyncServiceState {
  faceId?: string;
  faceImageUrl?: string;
  audioId?: string;
  audioUrl?: string;
  jobId?: string;
  jobStatus?: JobStatus;
  progress: number;
  resultVideoUrl?: string;
  isUploadingFace: boolean;
  isUploadingAudio: boolean;
  isGenerating: boolean;
  error?: string;
}

interface UseLipsyncServiceApi extends UseLipsyncServiceState {
  uploadFaceFile: (file: File) => Promise<void>;
  uploadAudioFile: (file: File) => Promise<void>;
  startLipsync: () => Promise<void>;
  reset: () => void;
}

export function useLipsyncService(): UseLipsyncServiceApi {
  const [state, setState] = useState<UseLipsyncServiceState>({
    progress: 0,
    isUploadingFace: false,
    isUploadingAudio: false,
    isGenerating: false
  });

  const pollingRef = useRef<number | null>(null);

  const clearPolling = useCallback(() => {
    if (pollingRef.current !== null) {
      window.clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  const pollStatus = useCallback(
    (jobId: string) => {
      clearPolling();
      pollingRef.current = window.setInterval(async () => {
        try {
          const res: JobStatusResponse = await fetchJobStatus(jobId);
          setState((prev) => ({
            ...prev,
            jobStatus: res.status,
            progress: res.progress,
            resultVideoUrl: res.result_video_url ?? prev.resultVideoUrl
          }));
          if (res.status === "COMPLETED" || res.status === "FAILED") {
            clearPolling();
            setState((prev) => ({
              ...prev,
              isGenerating: false,
              error: res.status === "FAILED" ? res.message ?? "Job failed." : prev.error
            }));
          }
        } catch (err) {
          console.error(err);
          clearPolling();
          setState((prev) => ({
            ...prev,
            isGenerating: false,
            error: "Failed to poll job status."
          }));
        }
      }, 1800);
    },
    [clearPolling]
  );

  const uploadFaceFile = useCallback(async (file: File) => {
    setState((prev) => ({
      ...prev,
      isUploadingFace: true,
      error: undefined
    }));
    try {
      const res = await uploadFace(file);
      setState((prev) => ({
        ...prev,
        isUploadingFace: false,
        faceId: res.face_id,
        faceImageUrl: res.image_url
      }));
    } catch (err) {
      console.error(err);
      setState((prev) => ({
        ...prev,
        isUploadingFace: false,
        error: "Failed to upload face image."
      }));
    }
  }, []);

  const uploadAudioFile = useCallback(async (file: File) => {
    setState((prev) => ({
      ...prev,
      isUploadingAudio: true,
      error: undefined
    }));
    try {
      const res = await uploadAudio(file);
      setState((prev) => ({
        ...prev,
        isUploadingAudio: false,
        audioId: res.audio_id,
        audioUrl: res.audio_url
      }));
    } catch (err) {
      console.error(err);
      setState((prev) => ({
        ...prev,
        isUploadingAudio: false,
        error: "Failed to upload audio."
      }));
    }
  }, []);

  const startLipsync = useCallback(async () => {
    setState((prev) => ({ ...prev, error: undefined }));
    if (!state.faceId || !state.audioId) {
      setState((prev) => ({
        ...prev,
        error: "Please upload both a face image and an audio clip."
      }));
      return;
    }
    setState((prev) => ({
      ...prev,
      isGenerating: true,
      progress: 0,
      jobStatus: "PENDING",
      resultVideoUrl: undefined
    }));
    try {
      const res = await generateLipsync(state.faceId, state.audioId);
      setState((prev) => ({
        ...prev,
        jobId: res.job_id,
        jobStatus: "PENDING"
      }));
      pollStatus(res.job_id);
    } catch (err) {
      console.error(err);
      setState((prev) => ({
        ...prev,
        isGenerating: false,
        error: "Failed to start lip-sync generation."
      }));
    }
  }, [state.faceId, state.audioId, pollStatus]);

  const reset = useCallback(() => {
    clearPolling();
    setState({
      progress: 0,
      isUploadingFace: false,
      isUploadingAudio: false,
      isGenerating: false
    });
  }, [clearPolling]);

  useEffect(() => {
    return () => clearPolling();
  }, [clearPolling]);

  return {
    ...state,
    uploadFaceFile,
    uploadAudioFile,
    startLipsync,
    reset
  };
}


