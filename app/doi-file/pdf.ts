import { ConversionError, type Format, type Result } from "./formats";
import type { Scanner } from "./ocr";

const maxPixels = 24_000_000;

function canvasFor(width: number, height: number) {
  if (!width || !height || width * height > maxPixels || Math.max(width, height) > 16384) {
    throw new ConversionError("Kích thước ảnh quá lớn. Vui lòng dùng ảnh dưới 24 megapixel.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ConversionError("Thiết bị không đủ bộ nhớ để vẽ ảnh.");
  return ctx;
}

function encode(canvas: HTMLCanvasElement, format: Format) {
  const type = format === "jpg" ? "image/jpeg" : "image/" + format;
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      canvas.width = canvas.height = 0;
      if (blob && blob.type === type) resolve(blob);
      else reject(new ConversionError("Trình duyệt không xuất được ảnh này. Hãy thử PNG hoặc JPG."));
    }, type, 0.92);
  });
}

export async function convertImage(file: File, target: Format) {
  const image = await createImageBitmap(file);
  try {
    const { width, height } = image;
    const ctx = canvasFor(width, height);
    if (target === "jpg" || target === "pdf") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(image, 0, 0);
    if (target !== "pdf") return encode(ctx.canvas, target);
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const pic = await pdf.embedJpg(await (await encode(ctx.canvas, "jpg")).arrayBuffer());
    const factor = Math.min(0.75, 842 / Math.max(width, height));
    const size = pic.scale(factor);
    pdf.addPage([size.width, size.height]).drawImage(pic, size);
    return new Blob([Uint8Array.from(await pdf.save())], { type: "application/pdf" });
  } finally {
    image.close();
  }
}

async function printablePDF(size: number, width: number) {
  const [{ PDFDocument }, { default: fontkit }, response] = await Promise.all([
    import("pdf-lib"), import("@pdf-lib/fontkit"),
    fetch(new URL("dejavu-fonts-ttf/ttf/DejaVuSans.ttf", import.meta.url)),
  ]);
  if (!response.ok) throw new ConversionError("Không tải được phông chữ để tạo PDF.");
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(await response.arrayBuffer(), { subset: true });
  const supported = new Set(font.getCharacterSet());
  const widths = new Map<string, number>();
  function wrapLine(row: string) {
    const lines: string[] = [];
    let part = "";
    let used = 0;
    for (const char of Array.from(row)) {
      if (!supported.has(char.codePointAt(0)!)) throw new ConversionError("PDF không hỗ trợ một số ký tự trong tệp. Thử xuất DOCX hoặc TXT.");
      if (!widths.has(char)) widths.set(char, font.widthOfTextAtSize(char, size));
      const charWidth = widths.get(char)!;
      if (used + charWidth > width) {
        const cut = part.lastIndexOf(" ");
        lines.push(cut > 0 ? part.slice(0, cut) : part);
        part = cut > 0 ? part.slice(cut + 1) : "";
        used = font.widthOfTextAtSize(part, size);
      }
      part += char;
      used += charWidth;
    }
    lines.push(part);
    return lines;
  }
  function wrap(text: string) {
    return text.normalize("NFC").replace(/\t/g, "    ").split(/\r\n?|\n/).flatMap(wrapLine);
  }
  function addPage(w: number, h: number) {
    if (pdf.getPageCount() >= 100) throw new ConversionError("Tài liệu vượt quá 100 trang PDF.");
    return pdf.addPage([w, h]);
  }
  const save = async () => new Blob([Uint8Array.from(await pdf.save())], { type: "application/pdf" });
  return { wrap, addPage, save, font };
}

export async function textPDF(text: string) {
  const size = 11;
  const { wrap, addPage, save, font } = await printablePDF(size, 507);
  let page = addPage(595, 842);
  let y = 795;
  for (const line of wrap(text)) {
    if (y < 40) {
      page = addPage(595, 842);
      y = 795;
    }
    page.drawText(line, { x: 42, y, font, size });
    y -= 17;
  }
  return save();
}

export async function tablePDF(rows: string[][]) {
  const size = 9;
  const width = 780 / rows[0].length;
  const { rgb } = await import("pdf-lib");
  const { wrap, addPage, save, font } = await printablePDF(size, width - 12);
  let page = addPage(842, 595);
  let y = 565;
  const header = rows[0].map(wrap);
  const heightOf = (row: string[][]) => Math.max(...row.map((lines) => lines.length)) * 13 + 10;
  function drawRow(row: string[][], head = false) {
    const height = heightOf(row);
    if (height > 535 || (!head && height + heightOf(header) > 535)) {
      throw new ConversionError("Một hàng dài hơn cả trang PDF. Hãy rút gọn nội dung hoặc xuất CSV.");
    }
    if (y - height < 30) {
      page = addPage(842, 595);
      y = 565;
      drawRow(header, true);
    }
    row.forEach((lines, i) => {
      const x = 31 + i * width;
      page.drawRectangle({ x, y: y - height, width, height, color: head ? rgb(0.91, 0.93, 1) : rgb(1, 1, 1), borderColor: rgb(0.8, 0.83, 0.9), borderWidth: 0.5 });
      page.drawText(lines.join("\n"), { x: x + 5, y: y - 14, lineHeight: 13, font, size });
    });
    y -= height;
  }
  drawRow(header, true);
  for (let i = 1; i < rows.length; i++) drawRow(rows[i].map(wrap));
  return save();
}

// Keep high-resolution photos and scanned pages within a modest OCR memory budget.
function scanScale(width: number, height: number, preferred: number) {
  return Math.min(preferred, 3200 / Math.max(width, height), Math.sqrt(6_000_000 / (width * height)));
}

export async function readImage(file: File, scanner: Scanner) {
  const image = await createImageBitmap(file);
  try {
    const { width, height } = image;
    const scale = scanScale(width, height, Math.min(2, Math.max(1, 1600 / width)));
    const ctx = canvasFor(width * scale, height * scale);
    try {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height);
      return await scanner.recognize(ctx.canvas);
    } finally {
      ctx.canvas.width = ctx.canvas.height = 0;
    }
  } finally {
    image.close();
  }
}

export async function readPDF(file: File, target: Format, base: string, scanner?: Scanner) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).href;
  const task = pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false, maxImageSize: maxPixels });
  const images: Result[] = [];
  const pages: string[] = [];
  const asImage = ["jpg", "png", "webp"].includes(target);
  try {
    const doc = await task.promise;
    if (doc.numPages > (asImage ? 30 : 100)) {
      throw new ConversionError(`Mỗi lần chuyển tối đa ${asImage ? 30 : 100} trang PDF.`);
    }
    let bytes = 0;
    let characters = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      scanner?.signal.throwIfAborted();
      const prefix = `Trang ${n}/${doc.numPages} · `;
      scanner?.report(prefix + "Đang đọc PDF…");
      const page = await doc.getPage(n);
      if (asImage) {
        const viewport = page.getViewport({ scale: 1.75 });
        const ctx = canvasFor(viewport.width, viewport.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await encode(ctx.canvas, target);
        bytes += blob.size;
        if (bytes > 100 * 1024 * 1024) throw new ConversionError("Tổng ảnh vượt 100 MB. Thử xuất JPG hoặc chia nhỏ PDF.");
        images.push({ name: `${base}-${String(n).padStart(2, "0")}.${target}`, blob });
      } else {
        let content = "";
        if (!scanner?.force) {
          const { items } = await page.getTextContent();
          content = items.map((item) => "str" in item ? item.str + (item.hasEOL ? "\n" : "") : "").join("").trim();
        }
        if (!content && scanner) {
          const { width, height } = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: scanScale(width, height, 3) });
          const ctx = canvasFor(viewport.width, viewport.height);
          try {
            await page.render({ canvasContext: ctx, viewport, background: "white" }).promise;
            content = await scanner.recognize(ctx.canvas, prefix);
          } finally {
            ctx.canvas.width = ctx.canvas.height = 0;
          }
        }
        if (!content) scanner?.emptyPages.push(n);
        characters += content.length;
        if (characters > 500000) throw new ConversionError("PDF vượt 500.000 ký tự. Hãy chia nhỏ tệp.");
        pages.push(content);
      }
      page.cleanup();
    }
    return asImage ? images : pages.join("\n\n");
  } catch (error) {
    scanner?.signal.throwIfAborted();
    if (error instanceof ConversionError) throw error;
    throw new ConversionError("Không đọc được PDF. Kiểm tra tệp và dùng bản không đặt mật khẩu.");
  } finally {
    await task.destroy();
  }
}

