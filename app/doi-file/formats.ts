export const groups = [
  { name: "Hình ảnh", formats: ["png", "jpg", "webp", "bmp", "gif", "avif"], hint: "Nhận diện chữ (OCR), xuất ảnh hoặc PDF. Ảnh động lấy khung hình đầu." },
  { name: "Tài liệu", formats: ["pdf", "docx", "pptx", "txt", "md", "html"], hint: "Đọc cả PDF scan. Word, PowerPoint và HTML chỉ trích xuất phần chữ, không giữ bố cục." },
  { name: "Bảng tính", formats: ["xlsx", "csv", "tsv", "json"], hint: "Trích xuất chữ từ tất cả trang Excel. Các kiểu đổi bảng khác lấy trang đầu. CSV, TSV và JSON dùng UTF-8." },
  { name: "Âm thanh", formats: ["mp3", "wav", "m4a", "ogg", "flac", "aac"], hint: "Xuất MP3 hoặc WAV cho âm thanh tối đa 5 phút, tùy bộ giải mã của trình duyệt." },
  { name: "Video", formats: ["mp4", "webm", "mov"], hint: "Tách âm thanh thành MP3 hoặc WAV từ video tối đa 5 phút nếu trình duyệt đọc được." },
  { name: "Skill", formats: ["zip"], hint: "Lấy SKILL.md từ ZIP. Chọn tệp Markdown để đóng gói thành ZIP cho Claude." },
] as const;

export type Format = (typeof groups)[number]["formats"][number];
const formats: Format[] = groups.flatMap((group) => [...group.formats]);
export const accept = [...formats, "jpeg"].map((ext) => "." + ext).join(",");
export const imageFormats: readonly Format[] = groups[0].formats;
export const textFormats: readonly Format[] = [...imageFormats, ...groups[1].formats, ...groups[2].formats];
export const textAccept = [...textFormats, "jpeg"].map(ext => "." + ext).join(",");
export const maxFiles = 10;
export const maxMB = 25;

export function sourceOf(name: string) {
  const ext = name.includes(".") ? name.split(".").pop()?.toLowerCase() : "";
  return ext === "jpeg" ? "jpg" : formats.find((key) => key === ext);
}

export function targets(source: Format): Format[] {
  const available: Format[] = [];
  switch (source) {
    case "png": case "jpg": case "webp": case "bmp": case "gif": case "avif":
      available.push("jpg", "png", "webp", "pdf", "txt", "docx");
      break;
    case "html":
      available.push("txt", "docx", "pdf", "md");
      break;
    case "pdf":
      available.push("docx", "png", "jpg", "webp", "txt", "md");
      break;
    case "docx": case "pptx": case "md": case "txt":
      available.push("pdf", "docx", "txt", "md");
      if (source === "md") available.push("zip");
      break;
    case "zip":
      available.push("md", "txt");
      break;
    case "xlsx": case "csv": case "tsv": case "json":
      available.push("csv", "xlsx", "json", "tsv", "pdf", "txt");
      break;
    default:
      available.push("mp3", "wav");
  }
  return available.filter((target) => target !== source);
}

export function conversionHint(source: Format, target: Format) {
  if (imageFormats.includes(source) && (target === "txt" || target === "docx")) {
    return "Nhận diện chữ in tiếng Việt và tiếng Anh (OCR). Chọn chế độ File, ảnh thành văn bản để sửa trước khi tải.";
  }
  if (source === "xlsx" && target === "txt") return "Trích xuất dữ liệu từ tất cả trang tính, các cột cách nhau bằng tab.";
  if (target === "pdf" && ["xlsx", "csv", "tsv", "json"].includes(source)) {
    return "Xuất bảng đầu tiên, tối đa 12 cột. Dòng đầu được lặp lại trên mỗi trang.";
  }
  if (source === "pdf") return ["jpg", "png", "webp"].includes(target)
    ? "Mỗi trang một ảnh. Nhiều trang sẽ được gói trong ZIP."
    : "Đọc lớp chữ có sẵn và dùng OCR cho các trang không có lớp chữ.";
  if (source === "xlsx") return "Lấy giá trị trang tính đầu tiên, bỏ công thức và định dạng.";
  if (source === "pptx" || source === "docx") return "Chỉ lấy nội dung chữ, bỏ hình ảnh và bố cục gốc.";
  if (source === "md") return target === "zip" ? "Gói một tệp SKILL.md có sẵn tên và mô tả." : "Giữ nguyên ký hiệu Markdown dưới dạng văn bản.";
  if (source === "gif") return "Chỉ lấy khung hình đầu tiên.";
  if (target === "wav" || target === "mp3") return "Chỉ lấy âm thanh, tối đa 5 phút.";
  if (target === "jpg") return "Vùng trong suốt sẽ có nền trắng.";
  if (target === "json") return "Dòng đầu là tên các trường JSON.";
}

export type Result = { name: string; blob: Blob };

export function uniqueOutputs(results: Result[]) {
  const names = new Set<string>();
  return results.map(({ name, blob }) => {
    let candidate = name;
    let index = 2;
    const dot = name.lastIndexOf(".") > 0 ? name.lastIndexOf(".") : name.length;
    while (names.has(candidate.toLowerCase())) {
      candidate = name.slice(0, dot) + ` (${index++})` + name.slice(dot);
    }
    names.add(candidate.toLowerCase());
    return { name: candidate, blob };
  });
}

export class ConversionError extends Error {}

