export type JobStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

export interface UploadFaceResponse {
  face_id: string;
  image_url: string;
}

export interface ProcessAudioResponse {
  audio_id: string;
  audio_url: string;
}

export interface GenerateLipsyncResponse {
  job_id: string;
  status: JobStatus | string;
}

export interface JobStatusResponse {
  job_id: string;
  status: JobStatus;
  progress: number;
  message?: string;
  result_video_url?: string;
  created_at: string;
  updated_at: string;
}


