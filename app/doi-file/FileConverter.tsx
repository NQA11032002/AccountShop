"use client";

import { useRef, useState } from "react";
import { ArrowDownToLine, ArrowRight, ArrowRightLeft, CheckCircle2, File, FileArchive, FileUp, Loader2, Plus, ShieldCheck, X } from "lucide-react";
import { accept, conversionHint, ConversionError, maxFiles, maxMB, sourceOf, targets, type Format, type Result } from "./formats";

type Item = {
  id: number;
  file: File;
  source: Format;
  target: Format;
  result?: Result;
  error?: string;
};

const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-60";
const selectStyle = "h-10 min-w-24 rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold text-slate-900";

function size(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  return bytes < 1048576 ? Math.ceil(bytes / 1024) + " KB" : (bytes / 1048576).toFixed(1) + " MB";
}

function save({ name, blob }: Result) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export default function FileConverter() {
  const input = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const [active, setActive] = useState<number | "zip" | null>(null);
  const [message, setMessage] = useState("");
  const busy = active !== null;
  const results = items.flatMap((item) => item.result ? [item.result] : []);
  const shared = items.length > 1 ? targets(items[0].source).filter((target) => items.every((i) => targets(i.source).includes(target))) : [];

  function add(files: FileList) {
    if (busy) return;
    const next = [...items];
    const issues: string[] = [];
    for (const file of Array.from(files)) {
      if (next.length >= maxFiles) {
        issues.push(`Tối đa ${maxFiles} tệp mỗi lần.`);
        break;
      }
      const source = sourceOf(file.name);
      if (!source) issues.push(`${file.name} chưa được hỗ trợ.`);
      else if (!file.size) issues.push(`${file.name} là tệp trống.`);
      else if (file.size > maxMB * 1048576) issues.push(`${file.name} vượt ${maxMB} MB.`);
      else next.push({ id: nextId.current++, file, source, target: targets(source)[0] });
    }
    setMessage(issues.slice(0, 3).join(" "));
    setItems(next);
  }

  function changeTarget(target: Format, id?: number) {
    setItems((prev) => prev.map((i) => (id === undefined || i.id === id) && i.target !== target
      ? { ...i, target, result: undefined, error: undefined } : i));
  }

  async function run() {
    setMessage("");
    for (const item of items) {
      if (item.result) continue;
      setActive(item.id);
      let result: Result | undefined;
      let error: string | undefined;
      try {
        const { convert } = await import("./convert");
        result = await convert(item.file, item.target);
      } catch (e) {
        error = e instanceof ConversionError ? e.message : "Không chuyển được tệp. Hãy kiểm tra nội dung, định dạng và thử lại.";
      }
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, result, error } : i));
    }
    setActive(null);
  }

  async function downloadAll() {
    setActive("zip");
    setMessage("");
    try {
      const { bundle } = await import("./convert");
      save({ name: "QAI-ket-qua.zip", blob: await bundle(results) });
    } catch (error) {
      setMessage(error instanceof ConversionError ? error.message : "Không tạo được ZIP. Hãy tải từng tệp riêng.");
    } finally {
      setActive(null);
    }
  }

  return (
    <section
      aria-label="Chuyển đổi tệp"
      className={`mt-7 rounded-3xl border bg-white p-3 shadow-[0_12px_44px_-24px_#4338ca55] sm:p-6 ${dragging ? "border-indigo-600 ring-2 ring-indigo-200" : "border-slate-200"}`}
      onDragOver={(event) => { event.preventDefault(); if (!busy) setDragging(true); }}
      onDragLeave={(event) => { if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setDragging(false); }}
      onDrop={(event) => { event.preventDefault(); setDragging(false); add(event.dataTransfer.files); }}
    >
      <input
        ref={input} type="file" multiple accept={accept} className="hidden" disabled={busy}
        aria-label="Tệp cần chuyển đổi"
        onChange={(event) => {
          if (event.target.files) add(event.target.files);
          event.target.value = "";
        }}
      />
      {!items.length ? (
        <button
          type="button" onClick={() => input.current?.click()}
          className="group flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 px-3 py-9 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50 sm:py-11"
        >
          <span className="mb-4 grid h-16 w-16 place-items-center rounded-2xl border border-indigo-100 bg-white text-indigo-600 shadow-sm">
            <FileUp className="h-8 w-8" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">{dragging ? "Thả để thêm tệp" : "Kéo và thả tệp vào đây"}</span>
          <span className="mt-1.5 text-sm text-slate-600">Tối đa {maxFiles} tệp, {maxMB} MB mỗi tệp</span>
          <span className={`${primary} mt-5 group-hover:bg-indigo-800`}><Plus aria-hidden="true" className="h-4 w-4" />Chọn tệp</span>
        </button>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-4">
            <button type="button" disabled={busy} onClick={() => input.current?.click()} className="flex items-center gap-1 py-2 text-sm font-semibold text-indigo-700 disabled:opacity-50">
              <Plus aria-hidden="true" className="h-4 w-4" /> Thêm tệp
            </button>
            {shared.length > 0 && (
              <select aria-label="Chuyển tất cả sang" className={selectStyle} value="" disabled={busy} onChange={(e) => changeTarget(e.target.value as Format)}>
                <option disabled value="">Chuyển tất cả sang…</option>
                {shared.map((target) => <option key={target} value={target}>{target.toUpperCase()}</option>)}
              </select>
            )}
            <button type="button" className="py-2 text-sm font-medium text-slate-600 hover:text-red-700" disabled={busy} onClick={() => { setItems([]); setMessage(""); }}>Xóa danh sách</button>
          </div>
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
            {items.map((item) => {
              const { id, file, source, target, error, result } = item;
              const hint = conversionHint(source, target);
              return (
                <li key={id} className="p-3 sm:p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex min-w-0 flex-1 basis-[65%] items-center gap-2 sm:basis-40">
                      <File className="h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold" title={file.name}>{file.name}</p>
                        <p className="text-xs text-slate-500">{source.toUpperCase()} · {size(file.size)}</p>
                      </div>
                    </div>
                    <button type="button" aria-label={`Bỏ ${file.name}`} disabled={busy} onClick={() => { setItems(items.filter((i) => i.id !== id)); setMessage(""); }} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 sm:order-last">
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                      <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <select aria-label={`Định dạng đích cho ${file.name}`} className={selectStyle} value={target} disabled={busy} onChange={(e) => changeTarget(e.target.value as Format, id)}>
                        {targets(source).map((to) => <option key={to} value={to}>{to.toUpperCase()}</option>)}
                      </select>
                      {active === id && <Loader2 className="h-5 w-5 animate-spin text-indigo-700" aria-label="Đang chuyển" />}
                      {result && (
                        <button type="button" onClick={() => save(result)} className="ml-auto flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100">
                          <ArrowDownToLine className="h-4 w-4" aria-hidden="true" /> Tải {result.name.split(".").pop()?.toUpperCase()}
                        </button>
                      )}
                    </div>
                  </div>
                  {result ? (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700"><CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" /><span className="break-all">{result.name} · {size(result.blob.size)}</span></p>
                  ) : error && active !== id ? (
                    <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>
                  ) : hint && <p className="mt-2 text-xs leading-5 text-slate-600">{hint}</p>}
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
            <span role="status" className="mr-auto text-sm text-slate-600">
              {active === "zip" ? "Đang tạo ZIP…" : typeof active === "number" ? `Đang chuyển tệp ${items.findIndex((i) => i.id === active) + 1}/${items.length}` : `${results.length}/${items.length} tệp đã chuyển`}
            </span>
            {results.length > 1 && (
              <button type="button" className={primary} disabled={busy} onClick={downloadAll}>
                <FileArchive aria-hidden="true" className="h-4 w-4" />Tải ZIP ({results.length} tệp)
              </button>
            )}
            {items.length !== results.length && (
              <button type="button" className={primary} disabled={busy} onClick={run}>
                <ArrowRightLeft aria-hidden="true" className="h-4 w-4" />{items.some((i) => i.error) ? "Chuyển lại" : "Chuyển đổi"}
              </button>
            )}
          </div>
        </>
      )}
      {message && <p role="alert" className="mt-3 break-words rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{message}</p>}
      <p className="mt-4 flex items-center justify-center gap-2 px-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        Tệp được xử lý ngay trên trình duyệt của bạn và không tải lên máy chủ.
      </p>
    </section>
  );
}
