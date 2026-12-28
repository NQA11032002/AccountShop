import { useRef, useState } from "react";
import { Copy, Download, RotateCcw } from "lucide-react";
import { ConversionError, type Result } from "./formats";

type Props = {
  name: string;
  value: string;
  busy: boolean;
  onChange: (text: string) => void;
  onReset: () => void;
  save: (file: Result) => void;
};

export default function TextEditor({ name, value, busy, onChange, onReset, save }: Props) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState("");
  const disabled = busy || !!saving || !value.trim();

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Đã sao chép văn bản.");
    } catch {
      field.current?.select();
      setMessage("Đã chọn văn bản. Dùng lệnh Sao chép trên thiết bị của bạn.");
    }
  }

  async function download(format: "txt" | "docx" | "pdf") {
    setMessage("");
    setSaving(format);
    try {
      const { textOutput } = await import("./convert");
      const base = name.replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]/g, "_") || "van-ban";
      save({ name: base + "-van-ban." + format, blob: await textOutput(value, format) });
    } catch (error) {
      setMessage(error instanceof ConversionError ? error.message : "Không xuất được tệp. Hãy thử tải TXT.");
    } finally {
      setSaving("");
    }
  }

  return (
    <section aria-label="Kết quả trích xuất" className="mt-5 border-t border-slate-200 pt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <label className="min-w-0 break-all font-semibold" htmlFor="extracted-text">Văn bản · {name}</label>
        <button type="button" disabled={disabled} className="inline-flex items-center gap-1.5 p-2 text-sm font-semibold text-indigo-700 disabled:opacity-50" onClick={copy}>
          <Copy size={16} aria-hidden/> Sao chép
        </button>
      </div>
      <textarea id="extracted-text" ref={field} value={value} readOnly={busy || !!saving} maxLength={500000}
        onChange={event => { setMessage(""); onChange(event.target.value); }}
        className="min-h-56 w-full resize-y rounded-xl border border-slate-300 bg-slate-50/50 p-4 text-base leading-7 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        placeholder="Nhập hoặc chỉnh sửa văn bản trước khi tải về"/>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>{(value.match(/\S+/g)?.length ?? 0).toLocaleString("vi-VN")} từ · {value.length.toLocaleString("vi-VN")} ký tự</span>
        <button type="button" disabled={busy || !!saving} className="flex items-center gap-1.5 py-2 font-medium hover:text-indigo-700"
          onClick={() => {
            if (window.confirm("Trích xuất lại sẽ thay thế phần văn bản đã chỉnh sửa. Tiếp tục?")) {
              setMessage("");
              onReset();
            }
          }}>
          <RotateCcw size={14} aria-hidden/> Trích xuất lại
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(["txt", "docx", "pdf"] as const).map(format => (
          <button key={format} type="button" disabled={disabled} onClick={() => download(format)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-200 bg-white px-3 py-3 text-sm font-semibold text-indigo-700 first:border-indigo-700 first:bg-indigo-700 first:text-white hover:border-indigo-500 disabled:opacity-50 sm:flex-none sm:px-5">
            <Download size={16} aria-hidden/>
            {saving === format ? "Đang tạo…" : "Tải " + (format === "docx" ? "Word" : format.toUpperCase())}
          </button>
        ))}
      </div>
      {message && <p role="status" className="mt-3 text-sm text-indigo-800">{message}</p>}
    </section>
  );
}
