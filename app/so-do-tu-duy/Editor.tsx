"use client";

import { useMemo, useRef, useState } from "react";
import { Copy, ExternalLink, FileUp, ListTree, LockKeyhole, MessageSquareText, Trash2 } from "lucide-react";
import { ConversionError } from "../doi-file/formats";
import { limit, makePrompt } from "./outline";
import { charts, readChart, type Kind } from "./charts";
import Diagram from "./Diagram";

const field = "w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm leading-6 text-slate-800 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

export default function Editor() {
  const [kind, setKind] = useState<Kind>("mind");
  const [drafts,setDrafts] = useState<Partial<Record<Kind,string>>>({});
  const [answers,setAnswers] = useState<Partial<Record<Kind,string>>>({});
  const [name,hint,example] = charts[kind];
  const text = drafts[kind] ?? example;
  const answer = answers[kind] ?? "";
  const prompt = kind === "mind" ? makePrompt(text) :
    ["Tạo dữ liệu tiếng Việt cho " + name + ". Chỉ trả về văn bản thuần theo mẫu, không giải thích.", hint,
      "Mỗi ô tối đa 32 ký tự. Mẫu định dạng:",example,"Nội dung cần xử lý:",text].join("\n");
  const [ai, setAi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const source = ai ? answer : text;
  const result = useMemo(() => {
    try { return { topic: readChart(kind,source) }; }
    catch (e) { return { error: (e as Error).message }; }
  }, [source,kind]);

  function update(value: string) {
    setDrafts(prev=>({...prev,[kind]:value}));
    setMessage("");
    setManualCopy(false);
  }
  async function openFile(file: File) {
    if (!/\.(docx|pptx|pdf|md|txt)$/i.test(file.name)) return setMessage("Chọn tệp DOCX, PPTX, PDF, TXT hoặc MD.");
    if (file.size > 10 * 1024 * 1024) return setMessage("Hãy chọn tệp tối đa 10 MB.");
    setLoading(true);
    setMessage("");
    try {
      const { convert } = await import("../doi-file/convert");
      const output = await convert(file, /\.txt$/i.test(file.name) ? "md" : "txt");
      const value = await output.blob.text();
      if (value.length > limit) throw new ConversionError("Tài liệu dài hơn 20.000 ký tự. Hãy dán riêng phần cần dùng.");
      update(value);
    } catch (e) {
      setMessage(e instanceof ConversionError ? e.message : "Không đọc được tệp. Hãy kiểm tra định dạng hoặc dán văn bản.");
    } finally { setLoading(false); }
  }
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage("Đã sao chép. Dán vào ChatGPT hoặc Gemini.");
      setManualCopy(false);
    } catch {
      setMessage("Hãy chọn và sao chép câu lệnh bên dưới.");
      setManualCopy(true);
    }
  }
  return (
    <>
      <div className="discovery-panel mb-4 flex flex-wrap items-center gap-3 p-4">
        <label className="flex flex-wrap items-center gap-3 text-sm font-semibold">Loại sơ đồ
          <select disabled={loading} value={kind} className="max-w-full rounded-xl border border-violet-200 bg-violet-50 p-3 text-violet-800"
            onChange={e=>{setKind(e.target.value as Kind);setMessage("");setManualCopy(false);}}>
            {Object.entries(charts).map(([id,[title]])=><option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <p className="min-w-[200px] flex-1 text-sm text-slate-600">{hint}</p>
      </div>
      <div className="grid items-stretch gap-5 lg:grid-cols-[350px_minmax(0,1fr)] xl:grid-cols-[370px_minmax(0,1fr)]">
        <section aria-label="Soạn nội dung" className="discovery-panel flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
            {[false, true].map(mode => (
              <button key={String(mode)} aria-pressed={mode === ai}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-semibold text-slate-600 aria-pressed:bg-white aria-pressed:text-violet-700 aria-pressed:shadow-sm"
                onClick={() => { setAi(mode); setMessage(""); setManualCopy(false); }}>
                {mode ? <MessageSquareText size={16}/> : <ListTree size={16}/>}
                {mode ? "Dùng AI" : "Tự động"}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="mind-source" className="font-semibold">{ai ? "1. Chủ đề hoặc tài liệu" : "Văn bản / Markdown"}</label>
            <div className="flex items-center gap-3">
              <button disabled={loading} className="text-xs font-semibold text-violet-700" onClick={() => update(example)}>Bài mẫu</button>
              <button disabled={loading} aria-label="Xóa nội dung" title="Xóa nội dung" onClick={() => update("")} className="text-slate-500 hover:text-red-600"><Trash2 size={16}/></button>
            </div>
          </div>
          <textarea id="mind-source" disabled={loading} value={text} onChange={e => update(e.target.value)}
            className={field + (ai ? " h-24" : " min-h-60 flex-1 lg:min-h-80")}
            placeholder={ai ? "Ví dụ: Vòng tuần hoàn nước" : hint} />
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <input ref={fileInput} hidden type="file" accept=".txt,.md,.pdf,.docx,.pptx" aria-label="Chọn tài liệu"
              onChange={e => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void openFile(file);
              }}/>
            <button disabled={loading} className="discovery-pill" onClick={() => fileInput.current?.click()}>
              <FileUp size={15}/> {loading ? "Đang đọc…" : "Mở tài liệu"}
            </button>
            <span>{text.length.toLocaleString("vi-VN")} / 20.000 ký tự</span>
          </div>
          {message && <p role="status" className="text-sm text-indigo-800">{message}</p>}
          {ai ? <>
            <button onClick={copyPrompt} disabled={loading || !text.trim() || text.length > limit} className="discovery-primary disabled:opacity-50">
              <Copy size={16}/> Sao chép câu lệnh
            </button>
            {manualCopy && <textarea readOnly aria-label="Câu lệnh" className={field} value={prompt} onFocus={e => e.target.select()}/>}
            <p className="text-xs leading-5 text-slate-600">
              2. Dán câu lệnh vào {["ChatGPT", "Gemini"].map((name, i) =>
                <span key={name}>{i === 1 && " hoặc "}<a className="font-semibold text-violet-700 underline" target="_blank" rel="noopener noreferrer"
                  href={i ? "https://gemini.google.com/app" : "https://chatgpt.com/"}>{name} <ExternalLink className="inline" size={12}/></a></span>
              )}. Bỏ thông tin cá nhân trước khi gửi.
            </p>
            <label htmlFor="mind-answer" className="text-sm font-semibold">3. Dán kết quả để tạo sơ đồ</label>
            <textarea id="mind-answer" value={answer} className={field + " h-36"} placeholder="Dán kết quả từ AI vào đây…" onChange={e => setAnswers({...answers,[kind]:e.target.value})}/>
          </> : <p className="text-xs leading-5 text-slate-600">
            Sửa bài mẫu theo định dạng trên. Sơ đồ cập nhật khi bạn gõ. Mỗi loại giữ nội dung riêng trong lúc mở trang.
          </p>}
        </section>
        {result.topic ? <Diagram key={kind} kind={kind} root={result.topic} source={source}/> :
          <div className="discovery-panel grid min-h-60 place-content-center gap-3 p-6 text-center text-sm text-slate-600" role="status">
            <ListTree className="mx-auto text-violet-500" size={36}/>
            {ai && !answer.trim() ? "Sơ đồ sẽ hiện ở đây sau khi bạn dán kết quả từ AI." : result.error}
          </div>}
      </div>
      <div className="mt-5 flex flex-wrap justify-between gap-2 text-xs leading-5 text-slate-600">
        <span className="flex items-center gap-2"><LockKeyhole size={14}/> Tài liệu được đọc trên thiết bị. Website không tự gửi nội dung đến AI.</span>
        <span>TXT, MD, Word (.docx), PowerPoint (.pptx), PDF có lớp chữ · Tối đa 10 MB</span>
      </div>
    </>
  );
}
