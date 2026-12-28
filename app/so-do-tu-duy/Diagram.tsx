import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, Maximize, Minus, Plus, RotateCcw, Scan } from "lucide-react";
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Content } from "@radix-ui/react-dropdown-menu";
import type { Topic } from "./outline";
import { layoutMap, layouts, type Layout, type Positions } from "./layout-map";
import { downloadMap, saveBlob } from "./download";
import { charts, hierarchical, type Kind } from "./charts";
import { chartLayout } from "./chart-layout";

const themes = [
  { name: "Đa sắc", colors: ["#7c3aed", "#0284c7", "#0d9488", "#ea580c", "#db2777", "#4f46e5"] },
  { name: "Đại dương", colors: ["#2563eb", "#0891b2", "#4338ca", "#0d9488"] },
  { name: "Rừng xanh", colors: ["#047857", "#65a30d", "#0f766e", "#16a34a"] },
];
const iconButton = "grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-40";

export default function Diagram({ root, source, kind }: { root: Topic; source: string; kind: Kind }) {
  const [theme, setTheme] = useState(themes[0]);
  const [closed, setClosed] = useState(new Set<number>());
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const svg = useRef<SVGSVGElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [mode, setMode] = useState<Layout>(kind==="mind" ? "split" : "tree");
  const [positions, setPositions] = useState<Positions>({});
  const [frame, setFrame] = useState("");
  const moved = useRef(false);
  const pointer = useRef<{ id: number; x: number; y: number; scale: number; node: number; view: string } | null>(null);
  const map = useMemo(() => hierarchical(kind)
    ? {...layoutMap(root, closed, mode, positions, kind==="org"),art:null}
    : chartLayout(kind,root,positions,i=>theme.colors[i%theme.colors.length]), [root, closed, mode, positions, kind, theme]);
  const color = (n: number) => theme.colors[n % theme.colors.length];

  useEffect(() => {
    setPositions({});
    pointer.current = null;
    setFrame("");
    setClosed(previous => previous.size ? new Set<number>() : previous);
    setError("");
  }, [root, mode]);

  function toggle(id: number) {
    const next = new Set(closed);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setClosed(next);
  }
  function scale(value: number) {
    const el = viewport.current!;
    const x = (el.scrollLeft + el.clientWidth / 2) / zoom;
    const y = (el.scrollTop + el.clientHeight / 2) / zoom;
    setZoom(value);
    requestAnimationFrame(() => el.scrollTo(x * value - el.clientWidth / 2, y * value - el.clientHeight / 2));
  }
  async function download(format: "png" | "svg" | "pdf") {
    setBusy(true);
    setError("");
    try { await downloadMap(svg.current!, format); }
    catch { setError("Không thể xuất ảnh. Hãy thử tải SVG hoặc giảm số nhánh."); }
    finally { setBusy(false); }
  }

  return (
    <div ref={panel} className="discovery-panel flex min-w-0 flex-col fullscreen:rounded-none">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">{charts[kind][0]}</h2>
        </div>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger disabled={busy} className="discovery-primary">
            <Download size={16}/> {busy ? "Đang xuất…" : "Tải xuống"}
          </DropdownMenuTrigger>
          <Content align="end" sideOffset={5} className="z-50 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
            <DropdownMenuItem onSelect={() => download("png")}>Ảnh PNG</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => download("svg")}>Ảnh vector SVG</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => download("pdf")}>PDF khổ A4</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => saveBlob(new Blob([source], { type: "text/plain;charset=utf-8" }), "so-do-tu-duy.md")}>Nội dung để sửa lại (.md)</DropdownMenuItem>
          </Content>
        </DropdownMenu>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2 text-sm">
        {hierarchical(kind) ? <label className="flex items-center gap-2 font-medium">Bố cục
          <select className="rounded-lg border border-slate-200 bg-white px-2 py-2" value={mode}
            onChange={e => { setMode(e.target.value as Layout); setZoom(1); }}>
            {Object.entries(layouts).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label> : <span className="text-xs text-slate-600">{map.nodes.length ? "Kéo các ô để chỉnh vị trí" : "Sửa dữ liệu để cập nhật biểu đồ"}</span>}
        {!!map.nodes.length && <button className="flex items-center gap-1 text-xs font-semibold text-violet-700 disabled:text-slate-400"
          disabled={!Object.keys(positions).length} onClick={() => { setPositions({}); setZoom(1); }}>
          <RotateCcw size={14}/> Đặt lại vị trí
        </button>}
      </div>
      {error && <p role="alert" className="p-2 text-sm text-red-700">{error}</p>}
      <div ref={viewport} className="relative min-h-0 flex-1 overflow-auto bg-[radial-gradient(#dfe3f3_1px,transparent_1px)] [background-size:18px_18px]"
        style={{ flexBasis: "clamp(320px, 45vw, 470px)" }}
        onPointerDown={e => {
          if (zoom === 1 || e.pointerType !== "mouse" || (e.target as Element).closest('[role="button"]')) return;
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          drag.current = { x: el.scrollLeft + e.clientX, y: el.scrollTop + e.clientY };
        }}
        onPointerMove={e => {
          if (drag.current) e.currentTarget.scrollTo(drag.current.x - e.clientX, drag.current.y - e.clientY);
        }}
        onLostPointerCapture={() => { drag.current = null; }}>
        <svg ref={svg} viewBox={frame || map.viewBox} aria-label={charts[kind][0]+" " + root.label}
          className="absolute left-0 top-0 max-w-none select-none"
          style={{ width: zoom * 100 + "%", height: zoom * 100 + "%", cursor: zoom > 1 ? "grab" : "default" }}
          fontFamily="Arial, sans-serif">
          <defs><marker id="tip" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="#475569"/></marker></defs>
          {map.art}
          {map.edges.map(({ path, branch, main }, i) =>
            <path key={i} d={path} stroke={color(branch)} strokeWidth={main ? 4 : 2} fill="none" opacity={main ? 0.9 : 0.65} />)}
          {map.nodes.map(({ x, y, width, height, topic, branch, lines, depth }) => {
            const ink = depth ? color(branch) : "#30236a";
            const interactive = depth > 0 && topic.children.length > 0;
            const folded = closed.has(topic.id);
            return (
              <g key={topic.id} transform={"translate(" + x + " " + y + ")"}
                style={{ touchAction: "none", cursor: pointer.current?.node === topic.id ? "grabbing" : "grab" }}
                onPointerDown={e => {
                  e.stopPropagation();
                  const matrix = svg.current?.getScreenCTM();
                  if (!matrix?.a || e.button !== 0 || !e.isPrimary) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  moved.current = false;
                  pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, scale: matrix.a, node: topic.id, view: map.viewBox };
                }}
                onPointerMove={e => {
                  const start = pointer.current;
                  if (!start || e.pointerId !== start.id) return;
                  const dx = e.clientX - start.x, dy = e.clientY - start.y;
                  if (!moved.current && Math.hypot(dx, dy) < 4) return;
                  moved.current = true;
                  setFrame(start.view);
                  start.x = e.clientX;
                  start.y = e.clientY;
                  setPositions(prev => ({ ...prev, [start.node]: {
                    x: (prev[start.node]?.x ?? 0) + dx / start.scale,
                    y: (prev[start.node]?.y ?? 0) + dy / start.scale,
                  }}));
                }}
                onLostPointerCapture={e => {
                  if (pointer.current?.id === e.pointerId) {
                    pointer.current = null;
                    setFrame("");
                  }
                }}
                {...(interactive ? {
                  role: "button", tabIndex: 0, "aria-expanded": !folded, "aria-label": topic.label,
                  onClick: e => { if (!moved.current || !e.detail) toggle(topic.id); },
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(topic.id); }
                  },
                } : {})}>
                {kind==="flow" && topic.label.endsWith("?") ?
                  <polygon points={`0,${-height/2} ${width/2},0 0,${height/2} ${-width/2},0`} fill={depth?"#fff7ed":ink} stroke={ink} strokeWidth={2}/> :
                ["bubble","double","circle"].includes(kind) ? <ellipse rx={width/2+6} ry={height/2+10} fill={depth?"white":ink} stroke={ink} strokeWidth="3"/> :
                <>
                <rect x={-width/2} y={-height/2} width={width} height={height} rx={kind==="org"?4:kind==="flow" && !depth?32:depth ? 12 : 18}
                  fill={depth ? "#fff" : ink} stroke={ink} strokeOpacity={depth > 1 ? 0.35 : 1} strokeWidth={depth > 1 ? 1.3 : 2}/>
                {depth === 1 && <rect x={-width/2} y={-height/2} width={width} height={height} rx="12" fill={ink} opacity=".12"/>}
                </>}
                {lines.map((line, i) =>
                  <text key={i} x="0" y={(i - (lines.length - 1)/2) * 24 + (depth ? 6 : 7)} textAnchor="middle"
                    fontSize={depth === 0 ? 21 : depth === 1 ? 17 : 16} fontWeight={depth <= 1 ? 700 : 500}
                    fill={depth ? "#17243c" : "white"}>{line}</text>)}
                {interactive && <g data-control="">
                  <circle cx={Math.sign(x)*width/2} r="9" fill={ink}/>
                  <text x={Math.sign(x)*width/2} y="5" fill="white" fontWeight="bold" textAnchor="middle">{folded ? "+" : "−"}</text>
                </g>}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 p-3">
        <div className="flex gap-1">
          {themes.map(t => <button key={t.name} aria-label={t.name} title={t.name} aria-pressed={theme === t}
            onClick={() => setTheme(t)} className="grid h-8 w-8 place-items-center rounded-full border-[3px] border-white text-white shadow-sm aria-pressed:ring-2 aria-pressed:ring-violet-300"
            style={{ background: "linear-gradient(135deg," + t.colors.join(",") + ")" }}>
            {theme === t && <Check size={15} strokeWidth={3}/>}
          </button>)}
        </div>
        <div className="flex items-center gap-0.5 text-xs font-semibold">
          <button aria-label="Thu nhỏ" className={iconButton} disabled={zoom <= 1} onClick={() => scale(Math.max(1, zoom / 1.4))}><Minus size={16}/></button>
          <span className="min-w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button aria-label="Phóng to" className={iconButton} disabled={zoom >= 64} onClick={() => scale(Math.min(64, zoom * 1.4))}><Plus size={16}/></button>
          <button aria-label="Vừa khung" title="Vừa khung" className={iconButton} onClick={() => scale(1)}><Scan size={17}/></button>
          <button className={iconButton} title="Toàn màn hình" aria-label="Toàn màn hình"
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await panel.current?.requestFullscreen();
              } catch { setError("Trình duyệt không hỗ trợ toàn màn hình."); }
            }}>
            <Maximize size={16}/>
          </button>
        </div>
      </div>
      <div className="px-4 pb-4 text-center text-xs leading-5 text-slate-500">
        {!hierarchical(kind) ? "Thay đổi dữ liệu sẽ vẽ lại sơ đồ theo bố cục ban đầu." : closed.size ? <button className="inline-flex items-center gap-1 text-violet-700" onClick={() => setClosed(new Set())}>
          <RotateCcw size={13}/> Mở tất cả nhánh trước khi xuất ảnh đầy đủ
        </button> : root.children.length ? "Kéo một ô để di chuyển cả nhánh. Nhấn để thu gọn. Đổi bố cục hoặc sửa nội dung sẽ đặt lại vị trí." : "Thêm ý ở dòng tiếp theo để tạo nhánh."}
      </div>
    </div>
  );
}
