import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { ConversionError, imageFormats, sourceOf, targets, textFormats, uniqueOutputs, type Format, type Result } from "./formats";
import { createScanner, type Scanner } from "./ocr";

export async function bundle(results: Result[]) {
  if (results.reduce((sum, r) => sum + r.blob.size, 0) > 128 * 1048576) {
    throw new ConversionError("Tổng dung lượng vượt 128 MB. Hãy tải từng tệp riêng.");
  }
  const entries = await Promise.all(uniqueOutputs(results).map(async ({ name, blob }) =>
    [name, new Uint8Array(await blob.arrayBuffer())] as const));
  return new Blob([Uint8Array.from(zipSync(Object.fromEntries(entries), { level: 0 }))], { type: "application/zip" });
}

function extractText(bytes: Uint8Array, source: Format) {
  const wanted = source === "docx" ? /^word\/document\.xml$/ : source === "pptx" ? /^ppt\/slides\/slide\d+\.xml$/ : /^(?:[^/]+\/)?SKILL\.md$/i;
  let size = 0;
  const archive = unzipSync(bytes, {
    filter: ({ name, originalSize }) => {
      if (!wanted.test(name)) return false;
      size += originalSize;
      if (size > 16 * 1024 * 1024) throw new ConversionError("Nội dung giải nén quá lớn.");
      return true;
    },
  });
  const files = Object.keys(archive).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  if (source === "zip") {
    if (files.length !== 1) throw new ConversionError("ZIP cần chứa đúng một SKILL.md ở thư mục gốc hoặc trong một thư mục con.");
    return strFromU8(archive[files[0]]);
  }
  return files.map((name) => {
    const xml = new DOMParser().parseFromString(strFromU8(archive[name]), "application/xml");
    if (xml.querySelector("parsererror")) throw new ConversionError("Nội dung tài liệu không hợp lệ.");
    return Array.from(xml.getElementsByTagNameNS("*", "p"), (p) =>
      Array.from(p.getElementsByTagName("*"), (node) => {
        if (node.localName === "t") return node.textContent;
        if (node.localName === "tab") return "\t";
        if (node.localName === "br" || node.localName === "cr") return "\n";
        return "";
      }).join("")
    ).join("\n");
  }).join("\n\n");
}

function packageSkill(text: string) {
  const meta = /^---\r?\n([\s\S]+?)\r?\n---(?:\r?\n|$)/.exec(text)?.[1] ?? "";
  const name = /^name:[ \t]*["']?([a-z0-9]+(?:-[a-z0-9]+)*)["']?[ \t]*\r?$/m.exec(meta)?.[1];
  if (!name || name.length > 64 || !/^description:[ \t]*\S/m.test(meta)) {
    throw new ConversionError("Đầu tệp cần có name (chữ thường, số, gạch nối) và description giữa hai dòng ---.");
  }
  const data = zipSync({ [`${name}/SKILL.md`]: strToU8(text) });
  return { name: name + ".zip", blob: new Blob([Uint8Array.from(data)], { type: "application/zip" }) };
}

function validateText(text: string) {
  if (!text.trim()) throw new ConversionError("Không tìm thấy nội dung chữ trong tệp.");
  if (text.length > 500000) throw new ConversionError("Nội dung quá dài. Hãy chia nhỏ tệp dưới 500.000 ký tự.");
  return text;
}

export async function textOutput(text: string, target: Format) {
  validateText(text);
  if (target === "pdf") return (await import("./pdf")).textPDF(text);
  if (target === "docx") {
    const { Document, Paragraph, Packer } = await import("docx");
    const lines = text.split(/\r\n?|\n/);
    if (lines.length > 20000) throw new ConversionError("Tài liệu quá nhiều dòng để tạo DOCX.");
    return Packer.toBlob(new Document({ sections: [{ children: lines.map((line) => new Paragraph(line)) }] }));
  }
  return new Blob([text], { type: target === "txt" ? "text/plain;charset=utf-8" : "text/markdown;charset=utf-8" });
}

function htmlText(html: string) {
  // Keep markup in an inert template. Never attach file contents to the page.
  const template = document.createElement("template");
  template.innerHTML = html;
  const root = template.content;
  root.querySelectorAll("title,script,style,noscript,template,iframe,svg").forEach(node => node.remove());
  root.querySelectorAll("br,p,div,li,h1,h2,h3,h4,h5,h6,tr,section,article").forEach(node => node.after("\n"));
  root.querySelectorAll("td,th").forEach(node => node.after("\t"));
  return (root.textContent ?? "").replace(/\n{3,}/g, "\n\n").trim();
}

export async function readText(file: File, batch?: Scanner): Promise<string> {
  const source = sourceOf(file.name);
  if (!source || (!textFormats.includes(source) && source !== "zip")) throw new ConversionError("Không hỗ trợ trích xuất chữ từ tệp này.");
  if (source === "pdf" || imageFormats.includes(source)) {
    const scanner = batch ?? createScanner();
    try {
      const { readPDF, readImage } = await import("./pdf");
      const text = source === "pdf" ? await readPDF(file, "txt", "", scanner) : await readImage(file, scanner);
      if (typeof text !== "string" || !text.trim()) throw new ConversionError("Không tìm thấy chữ. Hãy thử ảnh rõ hơn hoặc kiểm tra ngôn ngữ OCR.");
      return validateText(text);
    } finally {
      if (!batch) scanner.close();
    }
  }
  if (source === "xlsx") return validateText(await (await import("./tables")).excelText(file));
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (source === "docx" || source === "pptx" || source === "zip") return validateText(extractText(bytes, source));
  let content: string;
  try {
    content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ConversionError("Không đọc được văn bản. Hãy lưu tệp với bảng mã UTF-8.");
  }
  return validateText(source === "html" ? htmlText(content) : content);
}

export async function convert(file: File, target: Format, scanner?: Scanner): Promise<Result> {
  const source = sourceOf(file.name);
  if (!source || !targets(source).includes(target)) throw new ConversionError("Cặp định dạng này chưa được hỗ trợ.");
  const base = file.name.replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]/g, "_").trim() || "ket-qua";
  const name = `${base}.${target}`;
  if (source === "pdf" && imageFormats.includes(target)) {
    const value = await (await import("./pdf")).readPDF(file, target, base);
    if (typeof value === "string") return { name, blob: await textOutput(value, target) };
    return value.length === 1 ? { name, blob: value[0].blob } : { name: base + ".zip", blob: await bundle(value) };
  }
  if (imageFormats.includes(source) && target !== "txt" && target !== "docx") {
    return { name, blob: await (await import("./pdf")).convertImage(file, target) };
  }
  if (target === "mp3" || target === "wav") {
    return { name, blob: await (await import("./audio")).convertAudio(file, target) };
  }
  if (target !== "txt" && ["xlsx", "csv", "tsv", "json"].includes(source)) {
    return { name, blob: await (await import("./tables")).convertTable(file, source, target) };
  }
  const text = await readText(file, scanner);
  if (target === "zip") return packageSkill(text);
  return { name: source === "zip" && target === "md" ? "SKILL.md" : name, blob: await textOutput(text, target) };
}

