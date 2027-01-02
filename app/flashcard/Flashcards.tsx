"use client";

import { useEffect, useState } from "react";
import { BookMarked, BriefcaseBusiness, GraduationCap, Keyboard, Layers, Monitor, Plus, LibraryBig, ListChecks, PenLine } from "lucide-react";
import DeckEditor from "./DeckEditor";
import { Deck, Exercise, Library, librarySchema, samples, storageKey } from "./decks";
import Study from "./Study";
import Practice from "./Practice";

const modes = [
  ["flip", "Lật thẻ", Layers],
  ["choice", "Trắc nghiệm", ListChecks],
  ["write", "Điền từ", PenLine],
] as const;

const themes = [
  [GraduationCap, "bg-indigo-100 text-indigo-700"],
  [BookMarked, "bg-teal-100 text-teal-700"],
  [BriefcaseBusiness, "bg-orange-100 text-orange-700"],
  [Layers, "bg-fuchsia-100 text-fuchsia-700"],
] as const;

export default function Flashcards() {
  const [library, setLibrary] = useState<Library | null>(null);
  const [editor, setEditor] = useState<"new" | "edit" | null>(null);
  const [warning, setWarning] = useState("");
  const [readOnly, setReadOnly] = useState(false);
  const [mode, setMode] = useState<"flip" | Exercise>("flip");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setLibrary(raw ? librarySchema.parse(JSON.parse(raw)) : samples());
    } catch {
      setReadOnly(true);
      setLibrary(samples());
      setWarning("Không đọc được dữ liệu đã lưu. Thay đổi chỉ giữ trong phiên này. Hãy tải bộ thẻ CSV trước khi rời trang.");
    }
  }, []);

  function commit(next: Library) {
    setLibrary(next);
    if (readOnly) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setWarning("");
    } catch {
      setWarning("Trình duyệt không thể lưu thay đổi. Hãy tải bộ thẻ CSV trước khi rời trang.");
    }
  }

  const decks = library?.decks ?? [];
  const deck = decks.find(item => item.id === library?.active) ?? decks[0];
  function update(next: Deck) {
    const exists = decks.some(d => d.id === next.id);
    commit({ active: next.id, decks: exists ? decks.map(d => d.id === next.id ? next : d) : [next, ...decks] });
    setEditor(null);
  }

  function remove() {
    const rest = decks.filter(d => d.id !== deck.id);
    commit({ decks: rest, active: rest[0]?.id ?? "" });
    setEditor(null);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-8 sm:pt-10 lg:px-12">
      <div className="mb-5 flex items-center justify-between gap-3 sm:mb-8">
        <div>
          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-[2.5rem]">Flashcard <span className="text-indigo-600">từ vựng</span></h1>
          <p className="mt-2 hidden text-[15px] text-slate-600 sm:block">Nghe phát âm, học từ trong câu và tự kiểm tra trí nhớ.</p>
        </div>
        <button disabled={!library} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 sm:px-5" onClick={() => setEditor("new")}>
          <Plus size={18} />Tạo bộ thẻ
        </button>
      </div>
      {warning && <p role="alert" className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{warning}</p>}
      {!library ? <div className="discovery-skeleton" aria-label="Đang mở bộ thẻ" /> : !deck ? (
        <div className="discovery-empty">
          <Layers size={40} className="mx-auto mb-4 text-indigo-500" />
          <h2 className="mb-4 text-lg font-bold text-slate-900">Bạn chưa có bộ thẻ nào</h2>
          <button className="discovery-secondary" onClick={() => commit(samples())}>Dùng bộ thẻ mẫu</button>
        </div>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-[250px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-7">
          <aside className="min-w-0">
            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold md:hidden">
              <LibraryBig className="shrink-0 text-indigo-600" size={18} />
              <select className="h-11 w-full min-w-0 truncate bg-transparent" aria-label="Chọn bộ thẻ" value={deck.id} onChange={e => commit({ decks, active: e.target.value })}>
                {decks.map(d => <option key={d.id} value={d.id}>{d.name} · {d.known.length}/{d.cards.length} đã nhớ</option>)}
              </select>
            </label>
            <div className="hidden rounded-3xl border border-slate-200 bg-white p-3 md:block lg:p-4">
              <h2 className="flex items-center gap-2 px-2 pb-4 pt-2 font-bold"><LibraryBig className="text-indigo-600" size={20} />Bộ thẻ của tôi<span className="ml-auto rounded-lg bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{decks.length}</span></h2>
              <div className="max-h-[54vh] space-y-2 overflow-y-auto">
                {decks.map(d => {
                  const [Icon, color] = themes[d.id === "campus" ? 0 : d.id === "study" ? 1 : d.id === "work" ? 2 : 3];
                  return (
                    <button className="flex w-full items-start gap-3 rounded-2xl border border-transparent p-3 text-left hover:bg-slate-50 aria-pressed:border-indigo-200 aria-pressed:bg-indigo-50" key={d.id}
                      aria-pressed={d.id === deck.id} onClick={() => commit({ decks, active: d.id })}>
                      <span className={"rounded-xl p-2.5 " + color}><Icon size={20} /></span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold [overflow-wrap:anywhere]">{d.name}</span>
                        <span className="mt-1 block text-xs text-slate-600">{d.cards.length} thẻ · Đã nhớ {d.known.length}/{d.cards.length}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            {mode === "flip" ? <div className="mt-6 hidden px-4 text-sm text-slate-600 lg:block">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800"><Keyboard size={17} />Phím tắt khi học</h3>
              <dl className="space-y-2">
                {[["Lật thẻ", "Space"], ["Chưa nhớ", "←"], ["Đã nhớ", "→"]].map(([action, key]) => (
                  <div key={action} className="flex items-center justify-between">
                    <dt>{action}</dt>
                    <dd><kbd className="inline-block min-w-8 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-center font-sans text-xs shadow-sm">{key}</kbd></dd>
                  </div>
                ))}
              </dl>
            </div> : <div className="mt-5 hidden rounded-2xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-900 md:block">
              <b>{mode === "choice" ? "Chọn đáp án" : "Luyện chính tả"}</b>
              <p className="mt-1">{mode === "choice" ? "Đọc câu và nghĩa gợi ý rồi chọn từ thích hợp." : "Gõ từ còn thiếu và nhấn Enter. Không phân biệt chữ hoa, chữ thường."} Cuối bài, bạn có thể luyện riêng các câu sai.</p>
            </div>}
          </aside>
          <div className="min-w-0 space-y-3">
            <div role="group" aria-label="Chế độ học" className="grid grid-cols-[1fr_1.25fr_1fr] rounded-2xl border border-slate-200 bg-white p-1.5 sm:grid-cols-3">
              {modes.map(([key, label, Icon]) => (
                <button key={key} aria-pressed={mode === key} onClick={() => setMode(key)}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-indigo-50 aria-pressed:bg-indigo-600 aria-pressed:text-white sm:text-sm">
                  <Icon size={17} className="hidden min-[410px]:block" />{label}
                </button>
              ))}
            </div>
            {mode === "flip"
              ? <Study key={deck.id + ":" + deck.cursor + ":" + String(editor === "edit")} deck={deck} update={update} edit={() => setEditor("edit")} />
              : <Practice key={deck.id + mode} mode={mode} deck={deck} update={update} />}
          </div>
        </div>
      )}
      {!warning && <p className="mt-5 flex items-start justify-center gap-2 text-xs leading-5 text-slate-500"><Monitor size={16} className="mt-0.5 shrink-0" />Bộ thẻ và tiến độ chỉ lưu trên trình duyệt này. Tải CSV để sao lưu từ vựng.</p>}
      <p className="mt-2 text-center text-xs leading-5 text-slate-500">Phiên âm Anh – Mỹ và Anh – Anh từ IPA Dictionary. Câu mẫu tiếng Anh có sử dụng Tatoeba CC0. <a className="underline" href="/flashcard/credits.txt" target="_blank" rel="noreferrer">Nguồn dữ liệu</a></p>
      {editor && <DeckEditor deck={editor === "edit" ? deck : undefined} close={() => setEditor(null)} save={update} remove={remove} />}
    </div>
  );
}
