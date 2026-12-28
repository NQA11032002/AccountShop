export type Topic = { label: string; children: Topic[]; id: number };
export const limit = 20000;

export const example = [
  "# Quang hợp",
  "## Nguyên liệu",
  "- Nước",
  "- Khí CO₂",
  "## Điều kiện",
  "- Ánh sáng",
  "- Diệp lục",
  "## Sản phẩm",
  "- Đường glucose",
  "- Khí O₂",
  "## Vai trò",
  "- Tích lũy năng lượng",
  "- Cung cấp thức ăn",
  "- Bổ sung oxy",
].join("\n");

export function makePrompt(text: string) {
  return [
    "Hãy lập sơ đồ tư duy bằng tiếng Việt cho chủ đề hoặc tài liệu bên dưới. Nếu là tài liệu, chỉ dùng thông tin trong đó.",
    "Chỉ trả về Markdown. Dòng đầu là # Chủ đề, mỗi nhánh chính là ## Ý chính. Dùng - cho ý phụ, thụt thêm hai khoảng trắng cho mỗi cấp con.",
    "Mỗi dòng một ý ngắn, ưu tiên từ khóa, tối đa 6 nhánh chính, 4 cấp và 60 ý. Không dùng bảng, lời dẫn hoặc khung mã.",
    "", text.trim(),
  ].join("\n");
}

function clean(s: string) {
  return s.replace(/\*\*|__|[\x60]/g, "").replace(/\s+/g, " ").trim();
}

function sentences(s: string) {
  return s.split(/(?:[.!?;]+)\s+(?=[^\d])|\n/).map(clean).filter(Boolean);
}

// Heading levels and list indentation are independent in Markdown.
export function parseOutline(source: string): Topic {
  if (source.length > limit) throw new Error("Hãy chia tài liệu thành các phần dưới 20.000 ký tự.");
  const rows = source.replace(/\r\n?/g, "\n").split("\n")
    .map(line => line.replace(/\t/g, "  ").trimEnd())
    .filter(line => line && !/^\s*(?:\x60{3}|~~~|---+$)/.test(line));
  if (!rows.length) throw new Error("Nhập nội dung hoặc chọn bài mẫu để xem sơ đồ.");

  let count = 0;
  function topic(label: string): Topic {
    if (++count > 200) throw new Error("Sơ đồ có hơn 200 ý. Hãy chia nhỏ bài học.");
    if (label.length > 500) throw new Error("Một ý dài hơn 500 ký tự. Hãy ngắt dòng để tách ý.");
    return { id: count, label, children: [] };
  }
  const bullet = /^(\s*)(?:[-+*•–]|\d+(?:\.\d+)+[.)]?|\d+[.)]|[IVXLCDM]+\.)\s+(.+)/;
  const heading = /^\s*(#{1,6})\s+(.+)/;
  const first = rows[0];
  const title = first.match(/^\s*#\s+(.+)/);
  // A common opening in textbook prose is "Quang hợp là ...".
  const definition = !bullet.test(first) && !heading.test(first)
    ? first.match(/^([^.!?;:]{2,48}?)\s+(là|gồm|bao gồm|được hiểu là)\s+(.+)/i) : null;
  const subject = definition?.[1];
  const isTitle = title || (!definition && !heading.test(first) && !bullet.test(first) &&
    first.length <= 90 && sentences(first).length === 1 && !/:\s+/.test(first));
  const root = topic(isTitle ? clean(title?.[1] ?? first) : clean(subject || "Nội dung chính"));
  if (isTitle) rows.shift();
  if (definition) rows[0] = definition[3];

  type Level = { rank: number; node: Topic };
  const sections: Level[] = [];
  const list: Level[] = [];
  function append(parent: Topic, label: string) {
    const child = topic(clean(label));
    parent.children.push(child);
    return child;
  }
  function push(stack: Level[], rank: number, base: Topic, label: string) {
    while (stack.length && stack[stack.length - 1].rank >= rank) stack.pop();
    if (stack.length >= 8) throw new Error("Hãy giảm số cấp thụt dòng xuống tối đa 8.");
    stack.push({ rank, node: append(stack.at(-1)?.node ?? base, label) });
  }

  for (const row of rows) {
    const h = row.match(heading);
    const item = row.match(bullet);
    if (h) {
      list.length = 0;
      push(sections, h[1].length, root, h[2]);
      continue;
    }
    const section = sections.at(-1)?.node ?? root;
    if (item) {
      const numbering = row.trim().match(/^(\d+(?:\.\d+)*)[.)]?\s/);
      const depth = numbering ? numbering[1].split(".").length - 1 : 0;
      push(list, item[1].length + depth * 2, section, item[2]);
      continue;
    }
    const indent = row.length - row.trimStart().length;
    while (list.length && list[list.length - 1].rank >= indent - 0.5) list.pop();
    const parent = list.at(-1)?.node ?? section;
    const line = clean(row);
    const pair = line.match(/^(.{1,64}?)\s*:\s+(.+)/);
    const parts = sentences(pair?.[2] ?? line);
    if (pair) {
      const branch = append(parent, pair[1]);
      for (const part of parts) append(branch, part);
    } else if (parts.length > 1 || line.length > 90) {
      for (const part of parts) {
        const clause = part.match(/^(.{2,48}?)\s+(là|bao gồm|gồm|giúp|cần|có vai trò|được chia thành)\s+(.+)/i);
        if (clause && clause[1] !== root.label) {
          append(append(parent, clause[1]), clause[2] + " " + clause[3]);
        } else append(parent, part);
      }
    } else {
      // Allow unindented bullets immediately below a plain section label.
      push(list, indent - 0.5, section, line.replace(/:$/, "") || line);
    }
  }
  return root;
}
