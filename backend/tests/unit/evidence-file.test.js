// Validación de la imagen de evidencia antes de subirla a Storage.
import { parseImageDataUrl, MAX_EVIDENCE_BYTES } from "../../src/services/evidence-file.js";

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

describe("parseImageDataUrl", () => {
  test("convierte un data URL PNG en buffer con tipo y extensión", () => {
    const file = parseImageDataUrl(PNG);
    expect(file.contentType).toBe("image/png");
    expect(file.ext).toBe("png");
    expect(file.sizeBytes).toBe(file.buffer.length);
    expect(file.sizeBytes).toBeGreaterThan(0);
  });

  test("rechaza texto que no es data URL (400)", () => {
    expect(() => parseImageDataUrl("https://ejemplo.com/foto.png")).toThrow(expect.objectContaining({ status: 400 }));
  });

  test("rechaza tipos que no son imagen (400)", () => {
    expect(() => parseImageDataUrl("data:application/pdf;base64,JVBERi0=")).toThrow(/Unsupported image type/);
  });

  test("rechaza archivos de más de 5 MB (413)", () => {
    const big = Buffer.alloc(MAX_EVIDENCE_BYTES + 1).toString("base64");
    expect(() => parseImageDataUrl(`data:image/jpeg;base64,${big}`)).toThrow(expect.objectContaining({ status: 413 }));
  });
});
