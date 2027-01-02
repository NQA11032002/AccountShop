import { useEffect, useState } from "react";
import { useSpeech } from "./useSpeech";
import { ArrowLeftRight, Check, CircleCheck, Download, Pencil, RotateCcw, RotateCw, Shuffle, Trophy, Undo2, Volume2 } from "lucide-react";
import { Deck, exportCSV, grade, restart, shuffle, undoGrade } from "./decks";
import styles from "./study.module.css";
import { useLanguage } from "./language";

const icon = "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-40";

function Plane() {
  return (
    <svg viewBox="0 0 202 122" fill="none" aria-hidden="true" className="pointer-events-none absolute right-0 top-1 w-[33%] max-w-[190px]">
      <path d="M203 101C112 129 80 66 112 63C140 60 104 103 54 79" stroke="#a19bea" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round"/>
      <g transform="translate(25 10) rotate(-8 45 40)">
        <path d="M0 21L89 6L46 43Z" fill="#a8a4fa"/>
        <path d="M0 21L46 43L34 69Z" fill="#5342c7"/>
        <path d="M0 21L34 69L29 46Z" fill="#7970ea"/>
        <path d="M0 21L75 60L89 29Z" fill="#8278f6"/>
      </g>
      <path d="M151 9Q151 22 164 23Q151 24 151 37Q150 24 137 23Q150 22 151 9" fill="#f6b343"/>
      <path d="M8 50Q8 58 16 58Q8 59 8 67Q7 59 0 58Q7 58 8 50" fill="#9f94fb"/>
      <circle cx="134" cy="47" r="3.5" fill="#aaa3fc"/>
    </svg>
  );
}

function download(deck: Deck, example: ReturnType<typeof useLanguage>["example"]) {
  const rows = deck.cards.map(card => ({ ...card, example: example(card) }));
  const url = URL.createObjectURL(new Blob([exportCSV(rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = deck.name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Study({ deck, update, edit }: { deck: Deck; update: (deck: Deck) => void; edit: () => void }) {
  const [back, setBack] = useState(false);
  const [notice, setNotice] = useState("");
  const { speak, stop, error } = useSpeech(deck.lang);
  const card = deck.cards[deck.order[deck.cursor]];
  const { example, phonetic } = useLanguage(deck.lang);
  const showTerm = deck.reverse === back;
  const missed = deck.cards.length - deck.known.length;
  const answered = deck.cursor;
  const length = deck.order.length;

  function change(next: Deck, message = "") {
    stop();
    setBack(false);
    setNotice(message);
    update(next);
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!card || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          event.defaultPrevented || document.querySelector('[role="dialog"]')) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable ||
          target.closest("textarea, input, select, a, header, footer, aside"))) return;
      if (event.key === " " && !(target instanceof HTMLElement && target.closest("button"))) {
        event.preventDefault();
        setBack(value => !value);
        setNotice("");
      } else if (back && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        update(grade(deck, event.key === "ArrowRight"));
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [back, card, deck, update]);

  return (
    <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_12px_40px_-26px_#4338ca55] sm:p-6 lg:p-7" aria-label="Ôn tập">
      <div className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 text-lg font-bold [overflow-wrap:anywhere] sm:text-xl">{deck.name}</h2>
        <div className="flex gap-2">
          {answered > 0 && <button className={icon} title="Hoàn tác đánh giá" aria-label="Hoàn tác đánh giá" onClick={() => change(undoGrade(deck))}><Undo2 size={17} /></button>}
          <button className={icon} title="Tải bộ thẻ CSV" aria-label="Tải bộ thẻ CSV" onClick={() => download(deck, example)}><Download size={17} /></button>
          <button className={icon} title="Chỉnh sửa bộ thẻ" aria-label="Chỉnh sửa bộ thẻ" onClick={edit}><Pencil size={17} /></button>
        </div>
      </div>
      <div className="mb-2 mt-4 flex items-center justify-between text-sm font-medium text-slate-500">
        <span>{length < deck.cards.length ? "Ôn lại" : "Tiến độ"}</span>
        <span><b className="text-indigo-700">{answered}</b> / {length} thẻ</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: (answered / length) * 100 + "%" }} />
      </div>
      {card ? <>
        <div className={styles.stack}>
          <div className={styles.paper} data-back={back}>
            <button className={styles.flip} onClick={() => { setBack(!back); setNotice(""); }} aria-pressed={back}>
              <Plane />
              <span className="absolute left-5 top-5 text-[11px] font-bold uppercase tracking-[.14em] text-indigo-700 sm:left-7 sm:top-6">{showTerm ? "Từ vựng" : "Nghĩa"} · {answered + 1}/{length}</span>
              <span key={String(back)} aria-live="polite" className={styles.content}>
                {back && <span className="mb-3 font-medium text-slate-600">{showTerm ? card.meaning : card.term}</span>}
                <span lang={showTerm ? deck.lang : undefined} className={(showTerm && card.term.length < 20 ? "text-[clamp(1.7rem,5vw,3.25rem)]" : "text-2xl sm:text-3xl") + " font-bold leading-tight tracking-tight text-indigo-950"}>
                  {showTerm ? card.term : card.meaning}
                </span>
                {(showTerm || back) && phonetic(card.term) && <span className="mt-2 text-base font-medium text-indigo-700 sm:text-lg">{phonetic(card.term)}</span>}
                {back && <span lang={deck.lang} className="mt-4 block max-w-md text-sm italic leading-6 text-slate-600 sm:text-base">{example(card)}</span>}
              </span>
              <span className="absolute bottom-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700"><RotateCw size={16} />{back ? "Xem mặt trước" : "Chạm để lật thẻ"}</span>
            </button>
            {(showTerm || back) && <button title="Nghe phát âm" aria-label="Nghe phát âm" onClick={() => speak(card.term)} className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full border border-indigo-100 bg-white text-indigo-700 shadow-sm hover:bg-indigo-50"><Volume2 size={20} /></button>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm font-semibold sm:text-base">
          <button disabled={!back} onClick={() => change(grade(deck, false))} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100 disabled:opacity-60"><RotateCcw size={18} />Chưa nhớ</button>
          <button disabled={!back} onClick={() => change(grade(deck, true))} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"><Check size={20} />Đã nhớ</button>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 text-sm font-medium text-slate-600">
          <button disabled={answered + 1 === length} onClick={() => change(shuffle(deck), "Đã trộn các thẻ còn lại.")} className="flex items-center gap-2 py-2 hover:text-indigo-700 disabled:opacity-40"><Shuffle size={16} />Trộn thẻ</button>
          <button aria-pressed={deck.reverse} onClick={() => change({ ...deck, reverse: !deck.reverse })} className="flex items-center gap-2 py-2 hover:text-indigo-700 aria-pressed:text-indigo-700"><ArrowLeftRight size={16} />{deck.reverse ? "Nghĩa trước" : "Từ trước"}</button>
        </div>
        {back && <div className="flex justify-center gap-5 text-sm font-medium text-indigo-700">
          <button className="flex items-center gap-1.5 py-2" onClick={() => speak(card.term, 0.6)}><Volume2 size={16} />Nghe chậm</button>
          <button className="flex items-center gap-1.5 py-2" onClick={() => speak(example(card))}><Volume2 size={16} />Nghe cả câu</button>
        </div>}
        {(error || notice) && <p role="status" className="mt-2 text-center text-sm text-indigo-700">{error || notice}</p>}
      </> : (
        <div className="flex min-h-[370px] flex-col items-center justify-center gap-4 py-8 text-center" role="status">
          <div className="rounded-full bg-amber-50 p-5 text-amber-500"><Trophy size={44} /></div>
          <h3 className="text-2xl font-bold">{missed ? "Hoàn thành lượt học!" : "Bạn đã nhớ tất cả các từ!"}</h3>
          <p className="text-slate-600">Đã nhớ {deck.known.length}/{deck.cards.length} từ trong bộ thẻ.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {missed > 0 && <button className="discovery-primary" onClick={() => change(restart(deck, true))}><CircleCheck size={18} />Ôn lại {missed} từ chưa nhớ</button>}
            <button className="discovery-secondary" onClick={() => change(restart(deck))}><RotateCcw size={16} />Học lại từ đầu</button>
          </div>
        </div>
      )}
    </section>
  );
}
