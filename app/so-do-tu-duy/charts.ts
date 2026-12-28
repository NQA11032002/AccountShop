import { example, limit, parseOutline, type Topic } from "./outline";

const hierarchy = "Dòng đầu là chủ đề. Mỗi ý một dòng, thụt hai dấu cách cho mỗi cấp con.";
const sequence = "Dòng đầu là tiêu đề. Sau đó mỗi bước một dòng.";
const comparison = "Sau tiêu đề, nhập hai đối tượng, mỗi dòng gồm tên và các đặc điểm ngăn bằng |. Đặc điểm trùng nhau tự vào phần chung.";
const compareSample = "So sánh động vật\nChim | Có lông vũ | Đẻ trứng | Có xương sống\nCá | Có vây | Đẻ trứng | Có xương sống";
export const charts = {
  mind: ["Sơ đồ tư duy", hierarchy, example],
  flow: ["Lưu đồ", "Sau tiêu đề, nhập mỗi bước một dòng hoặc nối các bước bằng ->. Dùng ? ở cuối câu hỏi, | để ghi nhãn đường đi.", "Duyệt bài\nBắt đầu -> Nộp bài\nNộp bài -> Đạt yêu cầu?\nĐạt yêu cầu? -> Hoàn tất | Có\nĐạt yêu cầu? -> Sửa bài | Không\nSửa bài -> Nộp bài"],
  org: ["Sơ đồ tổ chức", hierarchy, "Hiệu trưởng\n  Phó hiệu trưởng\n    Tổ Toán\n    Tổ Văn\n  Văn phòng\n    Kế toán\n    Văn thư"],
  venn: ["Sơ đồ Venn", comparison, compareSample],
  fish: ["Xương cá", "Dòng đầu là vấn đề. Mỗi dòng tiếp theo là nhóm | nguyên nhân | nguyên nhân.", "Đi học muộn\nDi chuyển | Tắc đường | Lỡ xe buýt\nThói quen | Ngủ muộn | Dậy trễ\nThời tiết | Mưa lớn | Ngập đường\nChuẩn bị | Quên sách | Tìm đồ"],
  gantt: ["Biểu đồ Gantt", "Sau tiêu đề, mỗi dòng là công việc | ngày đầu | ngày cuối (YYYY-MM-DD).", "Dự án khoa học\nChọn đề tài | 2027-03-01 | 2027-03-03\nThí nghiệm | 2027-03-03 | 2027-03-09\nPhân tích | 2027-03-08 | 2027-03-12\nThuyết trình | 2027-03-13 | 2027-03-15"],
  network: ["Sơ đồ mạng", "Sau tiêu đề, mỗi dòng là điểm A -> điểm B. Dùng lại tên để nối nhiều điểm.", "Mạng trường học\nInternet -> Router\nRouter -> Switch\nSwitch -> Máy chủ\nSwitch -> Phòng máy\nRouter -> Wi-Fi\nWi-Fi -> Máy tính bảng"],
  tree: ["Sơ đồ cây", hierarchy, "Sinh vật\n  Động vật\n    Chim\n    Cá\n  Thực vật\n    Rêu\n    Dương xỉ"],
  circle: ["Vòng tròn · Định nghĩa", "Dòng đầu là khái niệm, mỗi dòng sau là một ý liên quan.", "Nước\nH₂O\nChất lỏng\nKhông màu\nSông hồ\nSự sống"],
  bubble: ["Bong bóng · Mô tả", "Dòng đầu là đối tượng, mỗi dòng sau là một tính chất.", "Mặt trời\nRực rỡ\nNóng\nTo lớn\nHình cầu\nChói sáng"],
  double: ["Bong bóng đôi · So sánh", comparison, compareSample],
  brace: ["Dấu ngoặc · Cấu tạo", "Dòng đầu là tổng thể. Mỗi dòng sau là bộ phận | thành phần | thành phần.", "Cây xanh\nRễ | Rễ chính | Rễ bên\nThân | Cành | Chồi\nLá | Cuống lá | Phiến lá"],
  steps: ["Luồng · Trình tự", sequence, "Vòng đời bướm\nTrứng\nSâu bướm\nNhộng\nBướm trưởng thành"],
  multi: ["Đa luồng · Nhân quả", "Dòng đầu là sự kiện. Dòng hai là các nguyên nhân cách nhau bằng |, dòng ba là các kết quả.", "Lũ lụt\nMưa lớn | Phá rừng | Triều cường\nNgập nhà | Hỏng đường | Mất mùa"],
  bridge: ["Cầu nối · Tương đồng", "Dòng đầu là quan hệ. Mỗi dòng sau là một cặp A | B.", "Là thủ đô của\nHà Nội | Việt Nam\nTokyo | Nhật Bản\nParis | Pháp"],
} as const;
export type Kind = keyof typeof charts;
export const hierarchical = (k: Kind) => k === "mind" || k === "tree" || k === "org";
export const day = (s: string) => Date.parse(s + "T00:00:00Z") / 86400000;

export function readChart(kind: Kind, source: string): Topic {
  if (hierarchical(kind)) return parseOutline(source);
  if (source.length > limit) throw new Error("Tối đa 20.000 ký tự.");
  const [label, ...lines] = source.split(/\r?\n/).map(s => s.trim().replace(/^#+\s+|^[-*]\s+/, ""))
    .filter(s => s && !s.startsWith("\x60\x60\x60"));
  if (!label || !lines.length) throw new Error(charts[kind][1]);
  if (lines.length > 60) throw new Error("Tối đa 60 dòng dữ liệu.");
  let id = 1;
  const children = lines.map((line, i) => {
    const cells = line.split("|").map(s => s.trim());
    const fail = () => { throw new Error("Kiểm tra dòng " + (i+2) + ". " + charts[kind][1]); };
    if (cells.some(s => !s)) fail();
    if (["circle","bubble","steps"].includes(kind) && cells.length !== 1) fail();
    if (kind === "gantt") {
      const valid = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(day(s)) &&
        new Date(day(s)*86400000).toISOString().startsWith(s);
      if (cells.length !== 3 || !valid(cells[1]) || !valid(cells[2]) || day(cells[2]) < day(cells[1])) fail();
    }
    if (kind === "bridge" && cells.length !== 2) fail();
    if (["fish","brace","venn","double"].includes(kind) && cells.length < 2) fail();
    if (kind === "network" || kind === "flow") {
      const pair = cells[0].split("->").map(s => s.trim());
      if (kind === "network" || lines.some(l => l.includes("->"))) {
        if (pair.length !== 2 || !pair[0] || !pair[1] || pair[0] === pair[1] || cells.length > 2) fail();
        cells.splice(0,1,...pair);
      } else if (cells.length !== 1) fail();
    }
    if (cells.length > 13 || cells.some(c => c.length > 32)) throw new Error("Dòng " + (i+2) + " quá dài. Dùng tối đa 13 ô, mỗi ô 32 ký tự.");
    return { label: line, id: ++id, children: cells.map(label => ({ label, id: ++id, children: [] })) };
  });
  if (["venn","double","multi"].includes(kind) && lines.length !== 2) throw new Error(charts[kind][1]);
  if (label.length > 48) throw new Error("Tiêu đề tối đa 48 ký tự.");
  return {label, id: 1, children};
}
