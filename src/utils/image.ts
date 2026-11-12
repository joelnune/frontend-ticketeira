// utils/image.ts
export function extractImageKeyFromUrl(imageUrl: string): string {
  const url = new URL(imageUrl);
  const segments = url.pathname.split("/").filter(Boolean); // ["images", "events", "uuid.jpg"]
  const [, ...keyParts] = segments; // remove o nome do bucket
  return keyParts.join("/");
}