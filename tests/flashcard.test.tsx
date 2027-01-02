import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createDeck, exportCSV, grade, librarySchema, parseCards, restart, samples, shuffle, storageKey } from "../app/flashcard/decks";
import Flashcards from "../app/flashcard/Flashcards";
import { gapSentence, indexText, pronunciation, suggest } from "../app/flashcard/language";
import { choices } from "../app/flashcard/Practice";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

const words = "abroad\tở nước ngoài\tI studied abroad.\njourney\thành trình";
const starter = () => createDeck("ab", "Du lịch", "en-US", parseCards(words));
const click = (label: string) => fireEvent.click(screen.getByText(label, { selector: ":not(dt)" }));
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("Vocabulary decks", () => {
  it("covers the sample decks in both IPA dictionaries and includes gaps for every prompt", () => {
    for (const file of ["en_US", "en_UK"]) {
      const ipa = indexText(readFileSync("public/flashcard/" + file + ".txt", "utf8"), false, file === "en_UK");
      for (const deck of samples().decks) {
        for (const card of deck.cards) {
          expect(pronunciation(card.term, ipa)).toBeTruthy();
          expect(gapSentence(card.example, card.term)).toContain("_____");
        }
      }
    }
  });
  it("reads the term slowly and then the full example in the deck language", () => {
    const speak = vi.fn();
    vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
    vi.stubGlobal("speechSynthesis", { speak, cancel: vi.fn() });
    render(<Flashcards />);
    click("Chạm để lật thẻ");
    click("Nghe chậm");
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: "Scholarship", rate: 0.6, lang: "en-US" }));
    click("Nghe cả câu");
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: "She won a scholarship to study abroad." }));
  });
  it("looks up IPA, suggests contextual examples and hides whole words only", () => {
    const ipa = indexText("hello\t/həˈləʊ/\nworld\t/wɜːld/", false);
    expect(pronunciation("Hello world", ipa)).toBe("/həˈləʊ wɜːld/");
    const corpus = indexText("We booked a flight home.", true);
    expect(suggest("Flight", "en-US", corpus)).toBe("We booked a flight home.");
    expect(gapSentence("A catalog of CAT toys for my cat.", "cat")).toBe("A catalog of _____ toys for my _____.");
    expect(gapSentence("Always cite your sources.", "source")).toBe("");
    expect(gapSentence("I use C++.", "C++")).toBe("I use _____.");
    expect(gapSentence("I look up words.", "look up")).toBe("I _____ words.");
    expect(gapSentence("我喜欢苹果。", "苹果")).toBe("我喜欢_____。");
  });

  it("suggests a sentence for a blank example and lets students override it", () => {
    render(<Flashcards />);
    click("Tạo bộ thẻ");
    type("Tên bộ thẻ", "Food");
    type("Từ vựng 1", "apple");
    type("Nghĩa 1", "quả táo");
    expect(screen.getByText("She sliced an apple for her lunch.")).toBeTruthy();
    click("Sửa câu này");
    type("Ví dụ 1", "My apple is red.");
    click("Lưu bộ thẻ");
    click("Chạm để lật thẻ");
    expect(screen.getByText("My apple is red.")).toBeTruthy();
  });

  it("keeps multiple-choice results across refresh and retries only mistakes", () => {
    const deck = starter();
    expect(choices(deck.cards[0], [...deck.cards, ...deck.cards])).toHaveLength(2);
    localStorage.setItem(storageKey, JSON.stringify({ active: deck.id, decks: [deck] }));
    const view = render(<Flashcards />);
    click("Trắc nghiệm");
    expect(screen.getByText("I studied _____.")).toBeTruthy();
    click("journey");
    expect(screen.getByText("Chưa đúng")).toBeTruthy();
    view.unmount();
    render(<Flashcards />);
    click("Trắc nghiệm");
    click("Câu tiếp theo");
    click("journey");
    click("Xem kết quả");
    expect(screen.getByText("Bạn trả lời đúng 1/2 câu")).toBeTruthy();
    click("Luyện lại 1 câu sai");
    click("abroad");
    click("Xem kết quả");
    expect(screen.getByText("Bạn trả lời đúng 1/1 câu")).toBeTruthy();
  });

  it("checks typed answers independent of case and leaves flashcard progress alone", () => {
    render(<Flashcards />);
    click("Điền từ");
    expect(screen.queryByText("Scholarship")).toBeNull();
    type("Câu trả lời", " SCHOLARSHIP ");
    click("Kiểm tra");
    expect(screen.getByText("Chính xác!")).toBeTruthy();
    click("Câu tiếp theo");
    click("Bỏ qua câu này");
    expect(screen.getByText("Đã bỏ qua")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Lật thẻ" }));
    expect(screen.getByText("Scholarship")).toBeTruthy();
  });

  it("avoids meaningless choices for a single card", () => {
    const deck = createDeck("solo", "Một từ", "en-US", parseCards("apple|táo"));
    localStorage.setItem(storageKey, JSON.stringify({ active: deck.id, decks: [deck] }));
    render(<Flashcards />);
    click("Trắc nghiệm");
    expect(screen.getByText("She sliced an _____ for her lunch.")).toBeTruthy();
    type("Câu trả lời", "appl");
    click("Kiểm tra");
    click("Xem kết quả");
    expect(screen.getByText("Bạn trả lời đúng 0/1 câu")).toBeTruthy();
  });
  it("reads Excel, pipe lists and exported CSV including quotes, commas and accents", () => {
    const cards = parseCards('leaf | lá, tờ | A green leaf.\npear | quả lê');
    cards[0].example = 'I said "hello, world".';
    expect(parseCards(exportCSV(cards))).toEqual(cards);
    expect(parseCards(words)).toHaveLength(2);
    expect(() => parseCards("term|meaning\nempty|")).toThrow(/dòng/);
    expect(() => parseCards("only a word")).toThrow();
    expect(exportCSV([{ ...cards[0], term: "=SUM(A1)" }])).toContain("'=SUM");
  });

  it("only repeats missed words, keeps previous successes and resets on restart", () => {
    const deck = grade(grade(starter(), true), false);
    const next = restart(deck, true);
    expect(next.order).toEqual([1]);
    const end = grade(next, true);
    expect(end.known).toEqual([0, 1]);
    expect(restart(end)).toEqual(starter());
  });

  it("never reshuffles completed cards and rejects invalid saved indexes", () => {
    const { decks } = samples();
    const deck = grade(decks[0], false);
    const next = shuffle(deck);
    expect(next.order[0]).toBe(0);
    expect(next.order[1]).not.toBe(1);
    expect(new Set(next.order)).toEqual(new Set(deck.order));
    expect(librarySchema.safeParse({ decks: [{ ...next, known: [999] }], active: deck.id }).success).toBe(false);
  });

  it("creates, studies and restores a custom deck then reviews only the missed card", () => {
    const view = render(<Flashcards />);
    click("Tạo bộ thẻ");
    type("Tên bộ thẻ", "Du lịch");
    click("Dán danh sách");
    type("Dán danh sách từ", words);
    click("Thêm vào danh sách");
    click("Lưu bộ thẻ");
    expect(screen.getByText("abroad")).toBeTruthy();
    expect(screen.queryByText("ở nước ngoài")).toBeNull();
    click("Chạm để lật thẻ");
    expect(screen.getByText("I studied abroad.")).toBeTruthy();
    click("Chưa nhớ");
    view.unmount();
    render(<Flashcards />);
    expect(screen.getByText("journey")).toBeTruthy();
    click("Chạm để lật thẻ");
    click("Đã nhớ");
    click("Ôn lại 1 từ chưa nhớ");
    expect(screen.getByText("abroad")).toBeTruthy();
    click("Chạm để lật thẻ");
    click("Đã nhớ");
    expect(screen.getByText("Bạn đã nhớ tất cả các từ!")).toBeTruthy();
    click("Học lại từ đầu");
    expect(screen.getByText("abroad")).toBeTruthy();
  });

  it("validates manual entries, supports reverse study and confirms deletion", () => {
    render(<Flashcards />);
    click("Tạo bộ thẻ");
    type("Tên bộ thẻ", "Finance");
    type("Từ vựng 1", "cash");
    click("Lưu bộ thẻ");
    expect(screen.getByRole("alert").textContent).toContain("thiếu");
    type("Nghĩa 1", "tiền mặt");
    click("Lưu bộ thẻ");
    click("Từ trước");
    expect(screen.getByText("tiền mặt")).toBeTruthy();
    expect(screen.queryByText("cash")).toBeNull();
    fireEvent.click(screen.getByLabelText("Chỉnh sửa bộ thẻ"));
    type("Nghĩa 1", "tiền mặt (danh từ)");
    click("Lưu bộ thẻ");
    click("Chạm để lật thẻ");
    expect(screen.getByText("tiền mặt (danh từ)")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Chỉnh sửa bộ thẻ"));
    click("Xóa bộ thẻ");
    click("Xác nhận xóa");
    expect(screen.queryByText("Finance")).toBeNull();
    expect(screen.getByText("Scholarship")).toBeTruthy();
  });

  it("waits for a flip before keyboard grading and allows undo", () => {
    render(<Flashcards />);
    const press = (key: string) => fireEvent.keyDown(document.body, { key });
    press("ArrowRight");
    expect(screen.getByText("Scholarship")).toBeTruthy();
    press(" ");
    press("ArrowRight");
    expect(screen.getByText("Campus")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Hoàn tác đánh giá"));
    expect(screen.getByText("Scholarship")).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(storageKey)!).decks[0].known).toHaveLength(0);
  });

  it("warns about unavailable storage without overwriting invalid data", () => {
    localStorage.setItem(storageKey, "invalid");
    render(<Flashcards />);
    expect(screen.getByRole("alert").textContent).toContain("Không đọc được");
    click("Từ trước");
    expect(localStorage.getItem(storageKey)).toBe("invalid");
  });
});
