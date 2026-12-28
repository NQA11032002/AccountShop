import Papa from "papaparse";
import { unzipSync } from "fflate";
import { ConversionError, type Format } from "./formats";

type Cell = string | number | boolean | Date | null;
type Rows = Cell[][];
const maxCells = 250_000;

function fromJSON(text: string): Rows {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ConversionError("JSON sai cú pháp. Hãy kiểm tra dấu phẩy và dấu ngoặc.");
  }
  if (!Array.isArray(data) || !data.length) throw new ConversionError("JSON cần là mảng bản ghi hoặc mảng các hàng.");
  const cell = (v: unknown) => v == null ? null : typeof v === "object" ? JSON.stringify(v) : v as Cell;
  if (data.every(Array.isArray)) return data.map((row) => row.map(cell));
  if (data.some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
    throw new ConversionError("Mỗi phần tử JSON phải là một bản ghi hoặc mỗi hàng là một mảng.");
  }
  const keys = Array.from(new Set(data.flatMap((item) => Object.keys(item))));
  if (keys.length * data.length > maxCells) throw new ConversionError("Bảng vượt quá 250.000 ô.");
  return [keys, ...data.map((item) => keys.map((key) => cell(Object.hasOwn(item, key) ? item[key] : null)))];
}

function toJSON([header, ...rows]: Rows) {
  const keys = header.map((v) => String(v ?? "").trim());
  if (keys.some((k) => !k) || new Set(keys).size !== keys.length || rows.some((row) => row.length > keys.length)) {
    throw new ConversionError("Dòng đầu cần có tên riêng cho từng cột, không để trống hay trùng tên.");
  }
  return JSON.stringify(rows.map((row) => Object.fromEntries(keys.map((k, i) => [k, row[i] ?? null]))), null, 2);
}

async function excelBytes(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let expanded = 0;
  // Check the declared size before the spreadsheet reader expands XML into cells.
  unzipSync(bytes, { filter: ({ originalSize }) => {
    expanded += originalSize;
    if (expanded > 64 * 1024 * 1024) throw new ConversionError("Tệp Excel quá lớn sau khi giải nén. Hãy chia nhỏ bảng tính.");
    return false;
  } });
  return bytes;
}

function cellText(value: Cell) {
  return value instanceof Date ? value.toISOString().replace(/T00:00:00.000Z$/, "") : String(value ?? "");
}

export async function excelText(file: File) {
  const { default: readWorkbook } = await import("read-excel-file/browser");
  const sheets = await readWorkbook(await excelBytes(file), { trim: false, worker: false });
  let cells = 0;
  let length = 0;
  return sheets.map(({ sheet, data }) => {
    const lines = data.map(row => {
      cells += row.length;
      if (cells > maxCells) throw new ConversionError("Bảng vượt quá 250.000 ô.");
      const line = row.map(cellText).join("\t");
      length += line.length;
      if (length > 500000) throw new ConversionError("Bảng vượt 500.000 ký tự.");
      return line;
    }).join("\n");
    return lines.trim() && sheets.length > 1 ? sheet + "\n" + lines : lines;
  }).join("\n\n");
}

export async function convertTable(file: File, source: Format, target: Format) {
  let rows: Rows;
  if (source === "xlsx") {
    const { readSheet } = await import("read-excel-file/browser");
    rows = await readSheet(await excelBytes(file), 1, { trim: false, worker: false });
  } else {
    if (file.size > 8 * 1024 * 1024) throw new ConversionError("Hãy chia nhỏ bảng văn bản thành các tệp tối đa 8 MB.");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    if (source === "json") rows = fromJSON(text);
    else {
      const parsed = Papa.parse<string[]>(text, {
        delimitersToGuess: [",", ";", "\t"], delimiter: source === "tsv" ? "\t" : "",
        skipEmptyLines: true, preview: maxCells + 1,
      });
      if (parsed.errors.some((e) => e.type === "Quotes")) throw new ConversionError("Dấu ngoặc kép trong bảng chưa khớp.");
      rows = parsed.data;
    }
  }
  if (!rows.length || !rows[0].length) throw new ConversionError("Bảng không có dữ liệu.");
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
  if (width > 16384 || width * rows.length > maxCells) throw new ConversionError("Bảng quá lớn. Hãy chia thành các bảng nhỏ hơn.");
  if (target === "xlsx") {
    const { utils, write } = await import("xlsx");
    const book = utils.book_new();
    utils.book_append_sheet(book, utils.aoa_to_sheet(rows), "Data");
    return new Blob([write(book, { type: "array", bookType: "xlsx", compression: true })], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
  }
  if (target === "json") return new Blob([toJSON(rows)], { type: "application/json" });
  if (target === "pdf") {
    if (width > 12) throw new ConversionError("PDF hỗ trợ tối đa 12 cột. Thử chọn XLSX hoặc CSV.");
    const { tablePDF } = await import("./pdf");
    return tablePDF(rows.map((row) => Array.from({ length: width }, (_, i) => cellText(row[i]))));
  }
  const csv = Papa.unparse(rows, {
    delimiter: target === "csv" ? "," : "\t",
    escapeFormulae: /^[=+@\t\r]|^-(?!\d+(?:\.\d+)?$)/,
  });
  return new Blob(["\uFEFF", csv], { type: target === "csv" ? "text/csv;charset=utf-8" : "text/tab-separated-values;charset=utf-8" });
}

