export type ReportLanguage = "en" | "sw";

type UploadResult = {
  id: string;
};

export type DemoReport = {
  detection_id: string;
  mode: string;
  crop: string;
  language: ReportLanguage;
  summary: string;
};

const baseUrl = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export async function uploadPhoto(photo: File): Promise<UploadResult> {
  const form = new FormData();
  form.append("photo", photo);
  form.append("crop", "maize");
  form.append("farm_id", "demo-farm-001");

  const response = await fetch(`${baseUrl}/detections`, {
    method: "POST",
    body: form,
  });

  if (response.status === 413) {
    throw new Error("Choose a photo of 2 MB or less.");
  }
  if (response.status === 422) {
    throw new Error("Choose a JPEG photo (.jpg or .jpeg).");
  }
  if (!response.ok) {
    throw new Error(`Photo upload failed (${response.status}). Please try again.`);
  }

  return response.json();
}

export async function getReport(
  detectionId: string,
  language: ReportLanguage,
): Promise<DemoReport> {
  const response = await fetch(`${baseUrl}/detections/${detectionId}/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language }),
  });

  if (!response.ok) {
    throw new Error(`Could not load the report (${response.status}). Please try again.`);
  }

  return response.json();
}