// documentation: docs/backend/services.md
// Convierte el data URL que manda el frontend en un archivo listo para Storage.
import { PayloadTooLargeError, ValidationError } from "../utils/errors.js";

export const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024;

const EXTENSIONS = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function parseImageDataUrl(dataUrl) {
  if (typeof dataUrl !== "string") {
    throw new ValidationError("dataUrl (photo evidence) is required");
  }
  const match = dataUrl.match(/^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) {
    throw new ValidationError("dataUrl must be a base64 data URL (data:image/...;base64,...)");
  }
  const contentType = match[1].toLowerCase();
  const ext = EXTENSIONS[contentType];
  if (!ext) {
    throw new ValidationError(`Unsupported image type. Allowed: ${Object.keys(EXTENSIONS).join(", ")}`);
  }
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0) {
    throw new ValidationError("Evidence file is empty");
  }
  if (buffer.length > MAX_EVIDENCE_BYTES) {
    throw new PayloadTooLargeError("Evidence file exceeds 5 MB");
  }
  return { buffer, contentType, ext, sizeBytes: buffer.length };
}
