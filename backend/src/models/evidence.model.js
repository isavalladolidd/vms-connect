// documentation: docs/backend/models.md
// Evidencia fotográfica: el archivo se guarda en Supabase Storage (bucket
// privado) y la referencia en la tabla ticket_evidence.
import { fromDbError } from "../utils/errors.js";

export const BUCKET = "ticket-evidence";
export const SIGNED_URL_TTL_SECONDS = 60 * 60;

export async function uploadFile(db, path, buffer, contentType) {
  const { error } = await db.storage.from(BUCKET).upload(path, buffer, { contentType, upsert: false });
  if (error) {
    const err = new Error(`Storage upload failed: ${error.message}`);
    err.cause = error;
    throw err;
  }
  return path;
}

export async function removeFiles(db, paths) {
  if (!paths?.length) return;
  const { error } = await db.storage.from(BUCKET).remove(paths);
  if (error) {
    const err = new Error(`Storage remove failed: ${error.message}`);
    err.cause = error;
    throw err;
  }
}

export async function insert(db, { ticketId, storagePath, contentType, sizeBytes, caption, uploadedBy }) {
  const { data, error } = await db
    .from("ticket_evidence")
    .insert({
      ticket_id: ticketId,
      storage_path: storagePath,
      content_type: contentType,
      size_bytes: sizeBytes,
      caption,
      uploaded_by: uploadedBy,
    })
    .select("id")
    .single();
  if (error) throw fromDbError(error, "Evidence");
  return data.id;
}

// URLs firmadas y temporales: solo quien está autenticado puede pedirlas.
export async function signUrls(db, paths) {
  if (!paths?.length) return new Map();
  const { data, error } = await db.storage.from(BUCKET).createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
  if (error) {
    const err = new Error(`Storage signing failed: ${error.message}`);
    err.cause = error;
    throw err;
  }
  return new Map(data.filter((d) => !d.error).map((d) => [d.path, d.signedUrl]));
}
