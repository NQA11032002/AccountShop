import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ClipboardPaste, FileUp, Plus, Trash2, X } from "lucide-react";
import { Card, createDeck, Deck, languages, parseCards } from "./decks";
import { useLanguage } from "./language";

const input = "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";
const action = "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50";
const empty: Card = { term: "", meaning: "", example: "" };

export default function DeckEditor({ deck, close, save, remove }: {
  deck?: Deck;
  close: () => void;
  save: (deck: Deck) => void;
  remove: () => void;
}) {
  const [name, setName] = useState(deck?.name ?? "");
  const [lang, setLang] = useState(deck?.lang ?? "en-US");
  const { example, phonetic } = useLanguage(lang);
  const [cards, setCards] = useState<Card[]>(deck?.cards ?? [empty]);
  const [bulk, setBulk] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const scroll = useRef<HTMLDivElement>(null);

  function change(i: number, patch: Partial<Card>) {
    setCards(cards.map((c, n) => n === i ? { ...c, ...patch } : c));
    setError("");
  }

  function importText(text: string) {
    try {
      const added = parseCards(text);
      setCards(current => [...current.filter(c => c.term || c.meaning || c.example), ...added]);
      setBulk(null);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể đọc danh sách.");
    }
  }

  function submit() {
    const rows = cards.filter(c => c.term.trim() || c.meaning.trim() || c.example.trim());
    if (!name.trim()) return setError("Hãy đặt tên cho bộ thẻ.");
    if (!rows.length) return setError("Hãy thêm ít nhất một từ và nghĩa.");
    const missing = cards.findIndex(c => (c.term.trim() || c.meaning.trim() || c.example.trim()) && (!c.term.trim() || !c.meaning.trim()));
    if (missing !== -1) {
      scroll.current?.querySelectorAll("fieldset")[missing]?.scrollIntoView?.({ block: "nearest" });
      return setError("Thẻ " + (missing + 1) + " còn thiếu từ hoặc nghĩa.");
    }
    const next = createDeck(deck?.id ?? "custom-" + Date.now(), name, lang, rows);
    if (deck && JSON.stringify(next.cards) === JSON.stringify(deck.cards)) {
      save({ ...deck, name: next.name, lang });
    } else {
      save(next);
    }
  }

  return (
    <Dialog.Root open onOpenChange={open => { if (!open) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[10000] bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Content onPointerDownOutside={e => e.preventDefault()} className="fixed left-1/2 top-1/2 z-[10001] flex max-h-[92dvh] w-[94vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl bg-white text-slate-900 shadow-2xl">
          <div className="flex items-start justify-between gap-2 px-5 pb-4 pt-5 sm:px-7">
            <div>
              <Dialog.Title className="text-xl font-bold">{deck ? "Chỉnh sửa bộ thẻ" : "Tạo bộ thẻ mới"}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-500">
                {deck ? "Thay đổi nội dung thẻ sẽ bắt đầu lại lượt học của bộ này." : "Thêm từng từ hoặc nhập cả danh sách từ bảng tính."}
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Đóng" className="rounded-full bg-slate-100 p-2"><X size={18} /></Dialog.Close>
          </div>
          <div ref={scroll} className="overflow-y-auto overscroll-contain border-y border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-7">
            <div className="grid gap-3 text-sm font-semibold sm:grid-cols-[1fr_12rem]">
              <label>Tên bộ thẻ
                <input className={input + " mt-1.5 font-normal"} value={name} onChange={e => { setName(e.target.value); setError(""); }} placeholder="Ví dụ, Tiếng Anh du lịch" maxLength={80} />
              </label>
              <label>Ngôn ngữ của từ
                <select className={input + " mt-1.5 h-[42px] font-normal"} value={lang} onChange={e => setLang(e.target.value)}>
                  {Object.entries(languages).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
            </div>
            <div className="my-3 flex flex-wrap items-center justify-between">
              <span className="text-sm font-semibold">Danh sách thẻ</span>
              <div className="flex">
                <button className={action} onClick={() => { setBulk(bulk === null ? "" : null); setError(""); }}><ClipboardPaste size={16} />{bulk === null ? "Dán danh sách" : "Hủy dán"}</button>
                {bulk === null && <button className={action} onClick={() => file.current?.click()}><FileUp size={16} />Nhập CSV</button>}
                <input ref={file} type="file" accept=".csv,.tsv,.txt" className="hidden" onChange={async e => {
                  const source = e.target.files?.[0];
                  e.target.value = "";
                  if (!source) return;
                  if (source.size > 1024 * 1024) return setError("Hãy chia tệp thành các phần tối đa 1 MB.");
                  try { importText(await source.text()); } catch { setError("Không thể đọc tệp này."); }
                }} />
              </div>
            </div>
            {bulk !== null && <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
              <p className="mb-2 text-sm">Mỗi dòng gồm từ, nghĩa và ví dụ (nếu có). Dán từ Excel hoặc phân cách các cột bằng dấu |.</p>
              <textarea className={input} aria-label="Dán danh sách từ" rows={4} value={bulk} onChange={e => setBulk(e.target.value)} placeholder={"Journey | Hành trình | Enjoy the journey.\nPassport | Hộ chiếu"} />
              <button className={action} onClick={() => importText(bulk)}>Thêm vào danh sách</button>
            </div>}
            {cards.map((c, i) => (
              <fieldset key={i} className="mb-3 min-w-0 rounded-2xl border border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
                  Thẻ {i + 1}
                  <button aria-label={"Xóa thẻ " + (i + 1)} onClick={() => { setCards(cards.filter((_, n) => n !== i)); setError(""); }} className="rounded p-1.5 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className={input} aria-label={"Từ vựng " + (i + 1)} placeholder="Từ vựng" maxLength={160} value={c.term} onChange={e => change(i, { term: e.target.value })} />
                  <input className={input} aria-label={"Nghĩa " + (i + 1)} placeholder="Nghĩa" maxLength={320} value={c.meaning} onChange={e => change(i, { meaning: e.target.value })} />
                  {phonetic(c.term) && <span className="px-1 text-sm text-indigo-700 sm:col-span-2">IPA {phonetic(c.term)}</span>}
                  {!c.example.trim() && c.term.trim() && <div className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-950 [overflow-wrap:anywhere] sm:col-span-2">
                    <div className="mb-1 flex items-center justify-between text-xs font-semibold text-indigo-700">Ví dụ tự động
                      <button onClick={() => change(i, { example: example(c) })}>Sửa câu này</button>
                    </div>
                    {example(c)}
                  </div>}
                  <input className={input + " sm:col-span-2"} aria-label={"Ví dụ " + (i + 1)} placeholder="Để trống để tự tạo ví dụ" maxLength={400} value={c.example} onChange={e => change(i, { example: e.target.value })} />
                </div>
              </fieldset>
            ))}
            <button className={action + " w-full border border-dashed border-indigo-300"} onClick={() => {
              setCards([...cards, empty]);
              requestAnimationFrame(() => scroll.current?.querySelector<HTMLInputElement>("fieldset:last-of-type input")?.focus());
            }}><Plus size={17} />Thêm thẻ</button>
          </div>
          <div className="px-5 py-4 sm:px-7">
            {error && <p role="alert" className="mb-3 text-sm text-rose-700">{error}</p>}
            {confirmDelete ? (
              <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
                <span className="mr-auto">Xóa bộ thẻ và toàn bộ tiến độ?</span>
                <button className={action} onClick={() => setConfirmDelete(false)}>Giữ lại</button>
                <button className="rounded-xl bg-rose-600 px-4 py-2.5 font-semibold text-white" onClick={remove}>Xác nhận xóa</button>
              </div>
            ) : <div className="flex items-center justify-end gap-2">
              {deck && <button className="mr-auto text-sm font-medium text-rose-700" onClick={() => setConfirmDelete(true)}>Xóa bộ thẻ</button>}
              <Dialog.Close className={action}>Hủy</Dialog.Close>
              <button disabled={bulk !== null} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50" onClick={submit}>Lưu bộ thẻ</button>
            </div>}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
