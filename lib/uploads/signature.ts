type Detected = { mimeType: "image/jpeg" | "image/png" | "image/webp" | "image/avif"; extension: string };

/** Identifies an image from its leading bytes, ignoring the claimed type and filename. */
export function detectImage(data: Uint8Array): Detected | null {
  if (data.length < 16) return null;
  const ascii = (start: number, end: number) => String.fromCharCode(...data.subarray(start, end));
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return { mimeType: "image/jpeg", extension: "jpg" };
  if (data[0] === 0x89 && ascii(1, 4) === "PNG" && data[4] === 0x0d && data[5] === 0x0a) {
    return { mimeType: "image/png", extension: "png" };
  }
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { mimeType: "image/webp", extension: "webp" };
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) {
    return { mimeType: "image/avif", extension: "avif" };
  }
  return null;
}
