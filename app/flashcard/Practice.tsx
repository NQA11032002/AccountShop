import { useState } from "react";
import { ArrowRight, Check, CircleCheck, CircleX, Lightbulb, RotateCcw, Trophy, Volume2 } from "lucide-react";
import { useSpeech } from "./useSpeech";
import { Card, Deck, Exercise } from "./decks";
import { gapSentence, normalize, useLanguage } from "./language";

function randomOrder<T>(items: T[]) {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const n = Math.floor(Math.random() * (i + 1));
    [values[i], values[n]] = [values[n], values[i]];
  }
  return values;
}

export function choices(card: Card, cards: Card[]) {
  const terms = new Map<string, string>();
  for (const other of cards) {
    if (normalize(other.meaning) !== normalize(card.meaning) && normalize(other.term) !== normalize(card.term)) {
      terms.set(normalize(other.term), other.term);
    }
  }
  return randomOrder([card.term, ...randomOrder(Array.from(terms.values())).slice(0, 3)]);
}

type PracticeProps = {
  deck: Deck;
  mode: Exercise;
  update: (deck: Deck) => void;
};

export default function Practice({ deck, mode, update }: PracticeProps) {
  const session = deck[mode] ?? { order: deck.cards.map((_, i) => i), answers: [], checked: false };
  const { order, answers, checked } = session;
  const position = answers.length - Number(checked);
  const wrong = order.slice(0, answers.length).filter((index, n) => normalize(deck.cards[index].term) !== normalize(answers[n]));
  const score = answers.length - wrong.length;
  const card = deck.cards[order[position]];

  function start(indices: number[]) {
    update({ ...deck, [mode]: { order: randomOrder(indices), answers: [], checked: false } });
  }

  return (
    <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7" aria-label={mode === "choice" ? "Bài trắc nghiệm" : "Bài điền từ"}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold [overflow-wrap:anywhere] sm:text-xl">{deck.name}</h2>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700"><CircleCheck size={16} />{score} đúng</span>
      </div>
      <div className="mb-5 mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: (answers.length / order.length) * 100 + "%" }} />
      </div>
      {card ? (
        <Question key={position} card={card} deck={deck} mode={mode} number={position + 1} total={order.length}
          answer={checked ? answers[position] : undefined}
          onCheck={answer => update({ ...deck, [mode]: { order, answers: [...answers, answer], checked: true } })}
          onNext={() => update({ ...deck, [mode]: { ...session, checked: false } })} />
      ) : (
        <div className="flex flex-col items-center gap-4 py-8 text-center" role="status">
          <Trophy size={44} className="text-amber-500" />
          <h3 className="text-2xl font-bold">Bạn trả lời đúng {score}/{order.length} câu</h3>
          {wrong.length > 0 && <ul className="w-full divide-y rounded-xl border px-4 text-sm">
            {wrong.map(i => <li key={i} className="grid grid-cols-2 gap-3 py-3 text-left [overflow-wrap:anywhere]"><b>{deck.cards[i].term}</b><span>{deck.cards[i].meaning}</span></li>)}
          </ul>}
          <div className="flex flex-wrap justify-center gap-2">
            {!!wrong.length && <button className="discovery-primary" onClick={() => start(wrong)}>Luyện lại {wrong.length} câu sai</button>}
            <button className="discovery-secondary" onClick={() => start(deck.cards.map((_, i) => i))}><RotateCcw size={16} />Làm lại cả bộ</button>
          </div>
        </div>
      )}
    </section>
  );
}

function Question({ card, deck, mode, number, total, answer, onCheck, onNext }: {
  card: Card; deck: Deck; mode: Exercise; number: number; total: number;
  answer?: string; onCheck: (answer: string) => void; onNext: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState(false);
  const [options] = useState(() => {
    const list = choices(card, deck.cards);
    if (mode === "choice" && answer && !list.includes(answer)) {
      const other = list.findIndex(term => term !== card.term);
      if (other >= 0) list[other] = answer;
    }
    return list;
  });
  const { speak, error } = useSpeech(deck.lang);
  const { example, phonetic } = useLanguage(deck.lang);
  const original = example(card);
  const text = gapSentence(original, card.term) ? original : example({ ...card, example: "" });
  const prompt = gapSentence(text, card.term);
  const select = mode === "choice" && options.length > 1;
  const checked = answer !== undefined;
  const correct = checked && normalize(answer) === normalize(card.term);

  return (
    <div className="space-y-4 [overflow-wrap:anywhere]">
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 px-4 py-6 text-center sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Câu {number}/{total} · {select ? "Chọn từ phù hợp" : "Điền từ còn thiếu"}</p>
        <p className="mt-5 text-xl font-bold leading-relaxed text-indigo-950 sm:text-2xl" lang={deck.lang}>{prompt || "_____"}</p>
        <p className="mt-3 text-sm text-slate-600">Nghĩa cần tìm <b className="text-indigo-800">{card.meaning}</b></p>
      </div>
      {select ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {options.map((option, i) => {
            const right = checked && option === card.term;
            const picked = checked && option === answer;
            const color = right ? "border-emerald-400 bg-emerald-50 text-emerald-800" : picked ? "border-rose-400 bg-rose-50 text-rose-800" : "border-slate-200 enabled:hover:border-indigo-400 enabled:hover:bg-indigo-50";
            return <button key={option} disabled={checked} className={"flex items-center gap-3 rounded-xl border p-3 text-left text-sm font-semibold sm:text-base " + color} onClick={() => onCheck(option)}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-600">{"ABCD"[i]}</span>
              <span>{option}</span>
              {right && <Check className="ml-auto shrink-0" size={18} />}
            </button>;
          })}
        </div>
      ) : (
        <form onSubmit={e => { e.preventDefault(); if (!checked && draft.trim()) onCheck(draft.trim()); }} className="space-y-3">
          {mode === "choice" && <p className="text-sm text-slate-600">Chưa đủ từ khác nghĩa để tạo đáp án lựa chọn. Hãy tự điền từ này.</p>}
          <input aria-label="Câu trả lời" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={200}
            className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 disabled:bg-slate-50" disabled={checked}
            value={answer ?? draft} onChange={e => setDraft(e.target.value)} placeholder="Nhập từ hoặc cụm từ…" />
          {!checked && <div className="flex items-center justify-between gap-2">
            <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-700" onClick={() => setHint(true)}>
              <Lightbulb size={17} />{hint ? "Chữ đầu tiên “" + Array.from(card.term)[0] + "”" : "Gợi ý"}
            </button>
            <button className="discovery-primary disabled:opacity-50" disabled={!draft.trim()}>Kiểm tra</button>
          </div>}
        </form>
      )}
      {checked ? <>
        <div role="status" className={"rounded-2xl p-4 " + (correct ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900")}>
          <div className="flex items-center gap-2 font-bold">{correct ? <CircleCheck size={19} /> : <CircleX size={19} />}{correct ? "Chính xác!" : answer ? "Chưa đúng" : "Đã bỏ qua"}</div>
          <p className="mt-2"><b>{card.term}</b> {phonetic(card.term)} · {card.meaning}</p>
          <p className="mt-1 text-sm italic leading-6" lang={deck.lang}>{text}</p>
          <div className="mt-2 flex flex-wrap gap-x-5 text-sm font-semibold">
            <button className="flex items-center gap-1.5 py-1" onClick={() => speak(card.term)}><Volume2 size={16} />Nghe từ</button>
            <button className="flex items-center gap-1.5 py-1" onClick={() => speak(text)}><Volume2 size={16} />Nghe cả câu</button>
          </div>
          {error && <p className="mt-1 text-sm">{error}</p>}
        </div>
        <button className="discovery-primary w-full" onClick={onNext}>{number === total ? "Xem kết quả" : "Câu tiếp theo"}<ArrowRight size={17} /></button>
      </> : <button className="block w-full py-2 text-sm font-medium text-slate-500 hover:text-indigo-700" onClick={() => onCheck("")}>Bỏ qua câu này</button>}
    </div>
  );
}
