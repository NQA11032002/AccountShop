"use client";

import { useEffect, useId, useRef, useState } from "react";
import { strToU8, zipSync } from "fflate";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CalendarDays,
  Check,
  ClipboardList,
  Code2,
  Copy,
  Download,
  FilePlus2,
  FileText,
  GraduationCap,
  PenLine,
  Presentation,
  Store,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  SKILL_CATEGORIES,
  filterSkillTemplates,
  formatSkillInstructions,
  formatSkillMarkdown,
  type SkillCategory,
  type SkillTemplate,
} from "@/data/skill-templates";
import { cn } from "@/lib/utils";

type Platform = "claude" | "gemini" | "chatgpt";

const CATEGORY_ICONS = {
  video: Video,
  "day-hoc": GraduationCap,
  "thuyet-trinh": Presentation,
  "van-ban": FileText,
  "van-phong": ClipboardList,
  "noi-dung": PenLine,
  "hoc-tap": BookOpen,
  "cong-viec": Briefcase,
  "kinh-doanh": Store,
  "ky-thuat": Code2,
  "doi-song": CalendarDays,
  "tu-tao": FilePlus2,
} satisfies Record<SkillCategory, typeof PenLine>;

const PLATFORMS = {
  claude: {
    name: "Claude",
    url: "https://claude.ai/customize/skills",
    help: "https://support.claude.com/en/articles/12512180-use-skills-in-claude",
    steps: [
      "Nhấn Tải ZIP để lấy thư mục skill có sẵn tệp SKILL.md.",
      "Trong Customize → Skills, chọn dấu + → Create skill → Upload a skill.",
      "Chọn tệp ZIP vừa tải và bật skill trong danh sách.",
    ],
  },
  gemini: {
    name: "Gemini",
    url: "https://gemini.google.com/",
    help: "https://support.google.com/gemini/answer/17094296?hl=en",
    steps: [
      "Nhấn Tải SKILL.md.",
      "Trong Customize → Skills, chọn Create → Upload và chọn tệp vừa tải.",
      "Xem lại nội dung và chọn Create để lưu skill.",
    ],
  },
  chatgpt: {
    name: "ChatGPT",
    url: "https://chatgpt.com/",
    help: "https://help.openai.com/en/articles/20001066-skills-in-chatgpt",
    steps: [
      "Trong Plugins → Skills, chọn Add → Create with chat nếu tài khoản có tab Skills.",
      "Nhắn «Hãy tạo skill từ hướng dẫn sau» rồi dán nội dung đã sao chép vào cùng tin nhắn.",
      "Xem lại bản xem trước và làm theo lời nhắc để cài skill.",
    ],
  },
} satisfies Record<Platform, { name: string; url: string; help: string; steps: string[] }>;

const platformIds = ["claude", "gemini", "chatgpt"] as const;
const helpLinkClass = "font-semibold text-indigo-700 underline-offset-4 hover:underline";

export default function SkillLibrary() {
  const [selectedId, setSelectedId] = useState<string>();
  const [category, setCategory] = useState<SkillCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const groupName = useId();
  const visibleTemplates = filterSkillTemplates(category, query);
  const template = visibleTemplates.find((item) => item.id === selectedId) ?? visibleTemplates[0];

  useEffect(() => { setReady(true); }, []);

  return (
    <div className="mt-6 grid items-start gap-5 sm:mt-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
      <aside aria-labelledby="skill-library-title" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="skill-library-title" className="text-sm font-semibold text-slate-900">
            Chọn mẫu skill
          </h2>
          <button
            type="button"
            disabled={!ready}
            aria-pressed={category === "video"}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 aria-pressed:bg-indigo-700 aria-pressed:text-white"
            onClick={() => {
              setCategory(category === "video" ? "all" : "video");
              setQuery("");
            }}
          >
            <Video aria-hidden="true" className="h-4 w-4" />
            {SKILL_CATEGORIES.video}
          </button>
        </div>
        <div className="space-y-2">
          <Input
            type="search"
            aria-label="Tìm mẫu skill"
            value={query}
            disabled={!ready}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm mẫu skill…"
            className="border-slate-300 bg-white text-slate-900"
          />
          <select
            aria-label="Nhóm công việc"
            value={category}
            disabled={!ready}
            onChange={(event) => setCategory(event.target.value as SkillCategory | "all")}
            className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800"
          >
            <option value="all">Tất cả nhóm công việc</option>
            {Object.entries(SKILL_CATEGORIES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <p role="status" className="my-3 text-xs text-slate-600">
          {ready ? `${visibleTemplates.length} mẫu skill` : "Đang tải bộ chọn mẫu…"}
        </p>
        {visibleTemplates.length > 0 ? (
          <fieldset disabled={!ready} key={`${category}:${query}`} className="grid min-w-0 max-h-48 grid-cols-2 gap-2 overflow-y-auto overscroll-contain p-1 sm:max-h-64 lg:max-h-[32rem] lg:grid-cols-1">
            <legend className="sr-only">Kết quả lọc mẫu skill</legend>
            {visibleTemplates.map((item) => {
              const Icon = CATEGORY_ICONS[item.category];

              return (
                <label key={item.id} className="relative min-w-0 cursor-pointer">
                  <input
                    type="radio"
                    name={groupName}
                    className="peer sr-only"
                    checked={template.id === item.id}
                    onChange={() => setSelectedId(item.id)}
                  />
                  <span className="flex h-full min-h-12 items-center gap-2 rounded-xl border border-slate-200 px-2 py-2 transition-colors hover:bg-slate-50 peer-checked:border-indigo-300 peer-checked:bg-indigo-50 peer-checked:text-indigo-950 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 sm:gap-3 sm:px-3">
                    <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-indigo-600" />
                    <span className="min-w-0 break-words">
                      <span className="block text-xs font-semibold sm:text-sm">{item.title}</span>
                      <span className="mt-0.5 hidden text-xs leading-relaxed text-slate-600 sm:block">{item.summary}</span>
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>
        ) : (
          <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
            <p>Không tìm thấy mẫu phù hợp.</p>
            <Button
              type="button"
              variant="link"
              className="h-auto px-0 pb-0 text-indigo-700"
              onClick={() => { setCategory("all"); setQuery(""); }}
            >
              Xóa bộ lọc
            </Button>
          </div>
        )}
        {template && (
          <a href="#mau-dang-chon" className={`mt-3 inline-block text-sm lg:hidden ${helpLinkClass}`}>
            Xem mẫu đã chọn
          </a>
        )}
      </aside>

      {template && <SkillDetails template={template} ready={ready} />}
    </div>
  );
}

function SkillDetails({ template, ready }: { template: SkillTemplate; ready: boolean }) {
  return (
    <section id="mau-dang-chon" aria-labelledby="skill-template-title" className="min-w-0 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
      <h2 id="skill-template-title" className="text-2xl font-bold tracking-tight text-slate-950">{template.title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        {template.id === "mau-skill" ? "Thay nội dung trong ngoặc vuông bằng quy trình của bạn trước khi lưu skill." : template.description}
      </p>
      {template.reference && (
        <a href={template.reference.url} target="_blank" rel="noopener noreferrer" className={`mt-2 inline-flex items-center gap-1 text-sm ${helpLinkClass}`}>
          {template.reference.label}
          <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      )}

      <Tabs defaultValue="claude" className="mt-5">
        <TabsList aria-label="Chọn nền tảng AI" className="grid h-auto w-full grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 sm:w-fit">
          {platformIds.map((platform) => (
            <TabsTrigger
              key={platform}
              value={platform}
              disabled={!ready}
              className="min-h-10 rounded-lg px-2 text-xs font-semibold text-slate-600 data-[state=active]:bg-white data-[state=active]:text-indigo-700 sm:px-6 sm:text-sm"
            >
              {PLATFORMS[platform].name}
            </TabsTrigger>
          ))}
        </TabsList>
        {platformIds.map((platform) => (
          <TabsContent key={platform} value={platform} className="mt-4 min-w-0">
            <SkillContent key={template.id} platform={platform} template={template} ready={ready} />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

function SkillContent({ platform, template, ready }: { platform: Platform; template: SkillTemplate; ready: boolean }) {
  const { name, url, help, steps } = PLATFORMS[platform];
  const markdown = formatSkillMarkdown(template);
  const content = platform === "claude" ? markdown : formatSkillInstructions(template);
  const previewId = useId();
  const preview = useRef<HTMLTextAreaElement>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function copySkill() {
    try {
      await navigator.clipboard.writeText(content);
      setCopyStatus("copied");
    } catch {
      preview.current?.focus({ preventScroll: true });
      preview.current?.select();
      setCopyStatus("manual");
    }
  }

  function downloadSkill(format: "zip" | "md") {
    const file = format === "zip"
      ? new Blob([Uint8Array.from(zipSync({ [`${template.id}/SKILL.md`]: strToU8(markdown) }))], { type: "application/zip" })
      : new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const objectUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = format === "zip" ? `${template.id}.zip` : "SKILL.md";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  const copied = copyStatus === "copied";
  const CopyIcon = copied ? Check : Copy;

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 sm:px-4">
          <label htmlFor={previewId} className="text-sm font-semibold text-slate-700">
            {platform === "claude" ? "SKILL.md" : "Hướng dẫn"}
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" className="gap-1.5 bg-indigo-700 px-2.5 text-white hover:bg-indigo-800 sm:px-3" onClick={copySkill} disabled={!ready}>
              <CopyIcon aria-hidden="true" className="h-4 w-4" />
              {copied ? "Đã sao chép" : "Sao chép"}
            </Button>
            {platform !== "chatgpt" && (
              <Button type="button" size="sm" variant="outline" className="gap-1.5 border-slate-300 bg-white px-2.5 text-slate-700 hover:bg-slate-100 sm:px-3" onClick={() => downloadSkill(platform === "claude" ? "zip" : "md")} disabled={!ready}>
                <Download aria-hidden="true" className="h-4 w-4" />
                {platform === "claude" ? "Tải ZIP" : "Tải SKILL.md"}
              </Button>
            )}
          </div>
        </div>
        <textarea
          ref={preview}
          id={previewId}
          value={content}
          readOnly
          spellCheck={false}
          className="block h-60 w-full resize-y bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 sm:h-64 sm:text-sm"
        />
      </div>
      <p role="status" className={cn("text-sm", copyStatus === "manual" ? "mt-2 text-amber-800" : "sr-only")}>
        {copied ? "Đã sao chép mẫu skill vào bộ nhớ tạm." : copyStatus === "manual" ? "Nội dung đã được chọn. Dùng phím tắt hoặc lệnh Sao chép của thiết bị." : ""}
      </p>

      <div className="mt-5">
        <h3 className="text-base font-semibold text-slate-950">Cách thêm vào {name}</h3>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 marker:font-semibold marker:text-indigo-700">
          {steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        {platform === "gemini" && (
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Nếu tài khoản còn dùng Gems, vào Settings → Gems → New Gem và dán mẫu vào Instructions.{" "}
            <a href="https://support.google.com/gemini/answer/15146780?hl=en" target="_blank" rel="noopener noreferrer" className={helpLinkClass}>Hướng dẫn về Gems</a>
          </p>
        )}
        {platform === "chatgpt" && (
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Nếu chưa có tab Skills, tạo hoặc mở một Project rồi dán mẫu vào Project settings → Project instructions.{" "}
            <a href="https://help.openai.com/en/articles/10169521-projects-in-chatgpt" target="_blank" rel="noopener noreferrer" className={helpLinkClass}>Hướng dẫn về Projects</a>
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <a href={url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 ${helpLinkClass}`}>
            Mở {name}
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
          <a href={help} target="_blank" rel="noopener noreferrer" className={helpLinkClass}>Hướng dẫn chính thức</a>
        </div>
      </div>
    </>
  );
}
