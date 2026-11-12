// api/images.ts
import api from "./axios";

export async function uploadEventImage(
  file: File,
  path: string
): Promise<{ key: string; url: string }> {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("path", path);

  const response = await api.post<{ key: string; url: string }>("/image", formData);
  return response.data;
}

export async function deleteEventImage(key: string): Promise<void> {
  await api.delete("/image", { params: { key } });
}