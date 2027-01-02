import Papa from "papaparse";
import { z } from "zod";

export const storageKey = "qai.flashcards.v1";
export const languages = {
  "en-US": "Tiếng Anh (Mỹ)", "en-GB": "Tiếng Anh (Anh)", "vi-VN": "Tiếng Việt",
  "ja-JP": "Tiếng Nhật", "ko-KR": "Tiếng Hàn", "zh-CN": "Tiếng Trung",
  "fr-FR": "Tiếng Pháp", "de-DE": "Tiếng Đức", "es-ES": "Tiếng Tây Ban Nha",
};

const entry = z.object({
  term: z.string().trim().min(1).max(160),
  meaning: z.string().trim().min(1).max(320),
  example: z.string().trim().max(400),
});
const index = z.number().int().nonnegative();
const attempt = z.object({
  order: z.array(index).min(1),
  answers: z.array(z.string().max(200)),
  checked: z.boolean(),
});
export type Attempt = z.infer<typeof attempt>;
export type Exercise = "choice" | "write";
const deckSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  lang: z.string(),
  cards: z.array(entry).nonempty(),
  order: z.array(index).min(1),
  cursor: index,
  known: z.array(index),
  reverse: z.boolean(),
  choice: attempt.optional(),
  write: attempt.optional(),
}).refine(({ cards, cursor, order, known }) =>
  cursor <= order.length && [order, known].every(list =>
    list.every(i => i < cards.length) && new Set(list).size === list.length)
).refine(({ cards, choice, write }) => [choice, write].every(a => !a || (
  a.answers.length <= a.order.length && (!a.checked || a.answers.length > 0)
  && a.order.every(i => i < cards.length) && new Set(a.order).size === a.order.length
)));

export const librarySchema = z.object({ decks: z.array(deckSchema), active: z.string() });
export type Library = z.infer<typeof librarySchema>;
export type Deck = z.infer<typeof deckSchema>;
export type Card = z.infer<typeof entry>;

export function createDeck(id: string, name: string, lang: string, cards: Card[]): Deck {
  return deckSchema.parse({ id, name, lang, cards, order: cards.map((_, i) => i), cursor: 0, known: [], reverse: false });
}

export function grade(deck: Deck, remembered: boolean): Deck {
  const current = deck.order[deck.cursor];
  if (current === undefined) return deck;
  const known = deck.known.filter(i => i !== current);
  if (remembered) known.push(current);
  return { ...deck, known, cursor: deck.cursor + 1 };
}

export function restart(deck: Deck, missedOnly = false): Deck {
  const all = deck.cards.map((_, i) => i);
  const known = missedOnly ? deck.known : [];
  const remembered = new Set(known);
  const order = all.filter(i => !remembered.has(i));
  return order.length ? { ...deck, known, order, cursor: 0 } : deck;
}

export function shuffle(deck: Deck): Deck {
  const order = [...deck.order];
  for (let i = order.length - 1; i > deck.cursor; i--) {
    const j = deck.cursor + Math.floor(Math.random() * (i - deck.cursor + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const first = deck.cursor;
  if (first + 1 < order.length && order[first] === deck.order[first]) {
    const other = first + 1 + Math.floor(Math.random() * (order.length - first - 1));
    [order[first], order[other]] = [order[other], order[first]];
  }
  return { ...deck, order };
}

export function undoGrade(deck: Deck): Deck {
  if (!deck.cursor) return deck;
  const cursor = deck.cursor - 1;
  return { ...deck, cursor, known: deck.known.filter(i => i !== deck.order[cursor]) };
}

export function parseCards(text: string): Card[] {
  const first = text.trim().split(/\r?\n/)[0];
  const delimiter = first.includes("\t") ? "\t" : first.includes("|") ? "|" : first.includes(";") && !first.includes(",") ? ";" : ",";
  const result = Papa.parse<string[]>(text, { delimiter, skipEmptyLines: "greedy" });
  if (result.errors.length) throw new Error("Kiểm tra lại dấu ngoặc kép và dấu phân cách.");
  const rows = result.data;
  if (/^(từ vựng|term)$/i.test(rows[0]?.[0]?.trim()) && /^(nghĩa|meaning)$/i.test(rows[0]?.[1]?.trim())) rows.shift();
  if (!rows.length) throw new Error("Hãy nhập ít nhất một cặp từ và nghĩa.");
  return rows.map(([term, meaning, example = "", ...extra], i) => {
    const parsed = entry.safeParse({ term, meaning, example });
    if (extra.length || !parsed.success) throw new Error("Kiểm tra dòng dữ liệu " + (i + 1) + ". Mỗi dòng cần từ và nghĩa, có thể thêm ví dụ ở cột thứ ba.");
    return parsed.data;
  });
}

export function exportCSV(cards: Card[]) {
  return "\uFEFF" + Papa.unparse([
    ["Từ vựng", "Nghĩa", "Ví dụ"],
    ...cards.map(c => [c.term, c.meaning, c.example]),
  ], { escapeFormulae: true });
}

export function samples(): Library {
  const sample = (id: string, name: string, text: string) => createDeck(id, name, "en-US", parseCards(text));
  return {
    active: "campus",
    decks: [
      sample("campus", "Đời sống đại học", `Scholarship|Học bổng|She won a scholarship to study abroad.
Campus|Khuôn viên trường|The library is in the center of campus.
Assignment|Bài tập được giao|Our first assignment is due on Friday.
Tuition|Học phí|He works part-time to pay his tuition.
Lecture|Bài giảng|The lecture starts at nine.
Deadline|Hạn chót|The deadline for applications is June 1.
Dormitory|Ký túc xá|I share a room in the dormitory.
Major|Chuyên ngành|My major is computer science.
Internship|Kỳ thực tập|I applied for a summer internship.
Transcript|Bảng điểm|Please attach your academic transcript.
Elective|Môn tự chọn|She took photography as an elective.
Graduate|Tốt nghiệp|We will graduate next spring.`),
      sample("study", "Tiếng Anh học thuật", `Evidence|Bằng chứng|The evidence supports our theory.
Analyze|Phân tích|We need to analyze the results.
Approach|Cách tiếp cận|Let's try a different approach.
Compare|So sánh|Compare the two charts.
Conduct|Tiến hành|We will conduct a survey.
Evaluate|Đánh giá|How do you evaluate progress?
Hypothesis|Giả thuyết|The experiment tested our hypothesis.
Significant|Đáng kể|There was a significant increase in sales.
Source|Nguồn tài liệu|I found a useful source for my essay.
Summarize|Tóm tắt|Can you summarize the main points?`),
      sample("work", "Phỏng vấn xin việc", `Candidate|Ứng viên|We interviewed the first candidate this morning.
Strength|Điểm mạnh|My greatest strength is teamwork.
Experience|Kinh nghiệm|Do you have any teaching experience?
Position|Vị trí công việc|I applied for a marketing position.
Reference|Người tham chiếu|May I list you as a reference?
Responsibility|Trách nhiệm|My main responsibility is training new staff.
Salary|Tiền lương|What are your salary expectations?
Available|Có thể sắp xếp thời gian|I am available to start next week.`),
    ],
  };
}
