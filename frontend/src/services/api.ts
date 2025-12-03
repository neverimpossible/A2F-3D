import axios from "axios";
import {
  UploadFaceResponse,
  ProcessAudioResponse,
  GenerateLipsyncResponse,
  JobStatusResponse
} from "../types";

const api = axios.create({
  baseURL: "/api",
  timeout: 60000
});

export async function uploadFace(file: File): Promise<UploadFaceResponse> {
  const form = new FormData();
  form.append("file", file);

  const { data } = await api.post<UploadFaceResponse>("/upload-face", form, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function uploadAudio(file: File): Promise<ProcessAudioResponse> {
  const form = new FormData();
  form.append("file", file);

  const { data } = await api.post<ProcessAudioResponse>("/process-audio", form, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function generateLipsync(
  faceId: string,
  audioId: string
): Promise<GenerateLipsyncResponse> {
  const { data } = await api.post<GenerateLipsyncResponse>(
    "/generate-lipsync",
    {
      face_id: faceId,
      audio_id: audioId
    }
  );
  return data;
}

export async function fetchJobStatus(jobId: string): Promise<JobStatusResponse> {
  const { data } = await api.get<JobStatusResponse>(`/result/${jobId}`);
  return data;
}


