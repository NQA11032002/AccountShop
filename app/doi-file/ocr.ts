import type { Worker as OcrWorker } from "tesseract.js";
import { ConversionError } from "./formats";

export type Language = "vie" | "eng" | "vie+eng";
export type Scanner = ReturnType<typeof createScanner>;

// The worker, its WebAssembly runtime and trained language files stay on this origin.
async function loadWorker(language: Language, signal: AbortSignal, progress: (percent: number) => void) {
  const { createWorker } = await import("tesseract.js");
  signal.throwIfAborted();
  return new Promise<OcrWorker>((resolve, reject) => {
    createWorker(language, 1, {
      langPath: "/doi-file/ocr",
      workerPath: new URL("tesseract.js/dist/worker.min.js", import.meta.url).href,
      corePath: new URL("tesseract.js-core/tesseract-core-lstm.wasm.js", import.meta.url).href,
      workerBlobURL: false,
      cacheMethod: "none",
      logger: event => {
        if (event.status === "recognizing text") progress(Math.round(event.progress * 100));
      },
      errorHandler: reject,
    }).then(resolve, reject);
  });
}

export function createScanner(language: Language = "vie+eng", force = false, report: (message: string) => void = () => {}) {
  const controller = new AbortController();
  const { signal } = controller;
  let worker: OcrWorker | undefined;
  let current = "";
  async function recognize(canvas: HTMLCanvasElement, page = "") {
    current = page;
    signal.throwIfAborted();
    let onCancel: () => void;
    const cancelled = new Promise<never>((_, reject) => {
      onCancel = () => reject(signal.reason);
      signal.addEventListener("abort", onCancel, { once: true });
    });
    try {
      if (!worker) {
        report(page + "Đang tải bộ nhận diện chữ…");
        const pending = loadWorker(language, signal, percent => report(current + "Nhận diện chữ " + percent + "%"));
        pending.then(late => { if (signal.aborted) void late.terminate(); }, () => {});
        worker = await Promise.race([pending, cancelled]);
      }
      report(page + "Đang nhận diện chữ…");
      const result = await Promise.race([worker.recognize(canvas), cancelled]);
      return result.data.text.normalize("NFC").trim();
    } catch (error) {
      signal.throwIfAborted();
      if (error instanceof ConversionError) throw error;
      throw new ConversionError("Không thể nhận diện chữ. Hãy kiểm tra kết nối khi tải OCR hoặc thử ảnh rõ hơn.");
    } finally {
      signal.removeEventListener("abort", onCancel!);
    }
  }
  function close() {
    controller.abort();
    if (worker) void worker.terminate();
    worker = undefined;
  }
  return { recognize, close, signal, report, force, emptyPages: [] as number[] };
}
