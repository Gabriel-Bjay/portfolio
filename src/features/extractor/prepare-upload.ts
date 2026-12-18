import { ACCEPTED_TYPES, LIMITS, type AcceptedType } from "./config";
import { fitWithin } from "./image";

export type Prepared = { mimeType: AcceptedType; base64: string };
export type PrepareResult = { ok: true; value: Prepared } | { ok: false; error: string };

/** Checks a chosen file before anything is read. Pure, so it can be unit-tested. */
export function checkFile(file: { name: string; type: string; size: number }): string | null {
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    return "PDFs aren't supported in this demo yet. Take a screenshot or photo of the page and upload that.";
  }
  if (!(ACCEPTED_TYPES as readonly string[]).includes(file.type)) return "Please choose a JPG, PNG or WebP image.";
  if (file.size > LIMITS.maxUploadBytes) return "That file is over 15 MB. Try a smaller photo or a screenshot.";
  return null;
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Shrinks the image in the browser and re-encodes it as JPEG, so a 12 MP phone photo becomes a
 *  few hundred KB: well under the host's upload limit, and quicker for the AI to read. */
export async function prepareUpload(file: File): Promise<PrepareResult> {
  const problem = checkFile(file);
  if (problem) return { ok: false, error: problem };

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { ok: false, error: "That image couldn't be opened. Try another file." };
  }
  const size = fitWithin(bitmap.width, bitmap.height, LIMITS.maxImageSide);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d");
  if (!context) return { ok: false, error: "Your browser couldn't prepare the image. Try another browser." };
  // JPEG has no transparency; a white page keeps a transparent PNG readable.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size.width, size.height);
  context.drawImage(bitmap, 0, 0, size.width, size.height);
  bitmap.close();

  for (const quality of [0.85, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= LIMITS.maxImageBytes) return { ok: true, value: { mimeType: "image/jpeg", base64: await toBase64(blob) } };
  }
  return { ok: false, error: "That image is too detailed to send. Try a screenshot of just the document." };
}
