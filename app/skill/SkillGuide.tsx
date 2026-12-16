import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { SkillTemplate } from "@/data/skill-templates";
import SkillGuideImage from "./SkillGuideImage";

export const PLATFORMS = {
  claude: {
    name: "Claude",
    url: "https://claude.ai/plugins",
    help: "https://support.claude.com/en/articles/12512180-use-skills-in-claude",
    prepare: "Tải ZIP",
    steps: [
      { scene: "sidebar", title: "Mở Plugins", text: "Chọn Plugins ở thanh bên trái hoặc bấm Mở Claude để đến thẳng trang này." },
      { scene: "menu", title: "Chọn Upload plugin", text: "Bấm Add ở góc trên bên phải, rồi chọn Upload plugin. Mục này cũng nhận tệp skill." },
      { scene: "upload", title: "Tải tệp ZIP lên", text: "Chọn tệp .zip vừa tải rồi bấm Upload. Bạn có thể dùng nguyên tệp nén." },
      { scene: "saved", title: "Kiểm tra trong Your plugins", text: "Tìm tên skill trong Your plugins. Mở cuộc trò chuyện mới và thử câu ví dụ ở cuối mẫu." },
    ],
  },
  gemini: {
    name: "Gemini",
    url: "https://gemini.google.com/",
    help: "https://support.google.com/gemini/answer/17094296?co=GENIE.Platform%3DDesktop&hl=vi",
    prepare: "Tải SKILL.md",
    steps: [
      { scene: "sidebar", title: "Mở mục Kỹ năng", text: "Chọn Tuỳ chỉnh (Customize) ở thanh bên rồi chọn Kỹ năng (Skills). Nếu chưa thấy Tuỳ chỉnh, mở Tuỳ chọn khác (More)." },
      { scene: "menu", title: "Chọn Tải lên", text: "Ở đầu trang Kỹ năng, bấm Tạo (Create) rồi chọn Tải lên (Upload)." },
      { scene: "upload", title: "Chọn tệp SKILL.md", text: "Chọn tệp SKILL.md vừa tải và bấm Mở. Khi tên tệp xuất hiện, bấm Tải lên (Upload)." },
      { scene: "review", title: "Xem lại và tạo skill", text: "Kiểm tra tên, mô tả và phần hướng dẫn. Bấm Tạo (Create) ở đầu trang để lưu." },
    ],
  },
  chatgpt: {
    name: "ChatGPT",
    url: "https://chatgpt.com/",
    help: "https://help.openai.com/en/articles/20001066-skills-in-chatgpt",
    prepare: "Sao chép",
    steps: [
      { scene: "sidebar", title: "Mở thẻ Skills", text: "Chọn Plugins ở thanh bên trái rồi mở thẻ Skills. Nếu thiếu thẻ này, xem cách dùng Projects bên dưới." },
      { scene: "menu", title: "Chọn Create with chat", text: "Bấm Add ở góc trên bên phải rồi chọn Create with chat để bắt đầu tạo skill trong cuộc trò chuyện." },
      { scene: "chat", title: "Dán mẫu và gửi", text: "Nhập “Hãy tạo skill từ hướng dẫn sau”, xuống dòng, dán toàn bộ nội dung vừa sao chép rồi bấm gửi." },
      { scene: "saved", title: "Cài và kiểm tra skill", text: "Xem lại nội dung và làm theo lời nhắc cài đặt trong chat. Vào Plugins → Skills → Installed để kiểm tra." },
    ],
  },
} as const;

export type Platform = keyof typeof PLATFORMS;
export type GuideScene = (typeof PLATFORMS)[Platform]["steps"][number]["scene"];

const linkStyle = "font-semibold text-indigo-700 underline-offset-4 hover:underline";

function AlternateInstructions({ platform }: { platform: Platform }) {
  if (platform === "claude") {
    return (
      <>Nếu thanh bên vẫn có <b>Customize</b>, vào <a className={linkStyle} href="https://claude.ai/customize/skills" target="_blank" rel="noopener noreferrer">Customize → Skills</a> rồi chọn + → Create skill → Upload a skill để tải tệp ZIP lên.</>
    );
  }
  if (platform === "gemini") {
    return (
      <>Nếu tài khoản vẫn dùng Gem, vào Cài đặt → Gem → Gem mới rồi dán mẫu vào phần hướng dẫn.{" "}
        <a className={linkStyle} href="https://support.google.com/gemini/answer/15146780?co=GENIE.Platform%3DDesktop&hl=vi" target="_blank" rel="noopener noreferrer">Hướng dẫn về Gem</a>
      </>
    );
  }
  return (
    <>Nếu tài khoản chưa có thẻ <b>Skills</b>, mở một Project → ••• → Project settings rồi dán mẫu vào Instructions. Cách này chỉ áp dụng trong dự án đó.{" "}
      <a className={linkStyle} href="https://help.openai.com/en/articles/10169521-projects-in-chatgpt" target="_blank" rel="noopener noreferrer">Hướng dẫn về Projects</a>
    </>
  );
}

export default function SkillGuide({ platform, template }: { platform: Platform; template: SkillTemplate }) {
  const { name, url, help, prepare, steps } = PLATFORMS[platform];
  const [index, setIndex] = useState(0);
  const opener = useRef<HTMLButtonElement | null>(null);
  const current = steps[index];
  const last = steps.length - 1;

  return (
    <section className="mt-6 border-t border-slate-200 pt-5" aria-label={`Cách thêm vào ${name}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-slate-950">Cách thêm vào {name}</h3>
        <a href={url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 text-sm ${linkStyle}`}>
          Mở {name} <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </a>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
        Nhấn <strong className="text-slate-900">{prepare}</strong> ở trên trước khi bắt đầu. Chọn hình minh họa giao diện web để phóng to.
      </p>

      <Dialog.Root>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2">
          {steps.map((step, i) => (
            <li key={step.scene} className="min-w-0 overflow-hidden rounded-xl border border-slate-200">
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  onClick={(event) => {
                    opener.current = event.currentTarget;
                    setIndex(i);
                  }}
                  aria-label={`Phóng to bước ${i + 1} · ${step.title}`}
                  className="group block w-full cursor-zoom-in text-left focus-visible:-outline-offset-2"
                >
                  <span className="flex items-center gap-2.5 px-3 py-3 text-sm font-semibold text-slate-900">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-indigo-600 text-xs text-white">{i + 1}</span>
                    {step.title}
                    <ZoomIn aria-hidden="true" className="ml-auto h-4 w-4 shrink-0 text-slate-500 group-hover:text-indigo-700" />
                  </span>
                  <SkillGuideImage platform={platform} template={template} scene={step.scene} label={step.title} />
                </button>
              </Dialog.Trigger>
              <p className="p-3 text-sm leading-relaxed text-slate-700">{step.text}</p>
            </li>
          ))}
        </ol>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[10000] bg-slate-950/70" />
          <Dialog.Content
            className="fixed left-1/2 top-1/2 z-[10001] max-h-[94dvh] w-[96vw] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white text-slate-900 shadow-xl"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              opener.current?.focus({ preventScroll: true });
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" && index > 0) setIndex(index - 1);
              if (event.key === "ArrowRight" && index < last) setIndex(index + 1);
            }}
          >
            <div className="flex items-center gap-2 p-4">
              <Dialog.Title aria-live="polite" className="text-base font-semibold">
                {name} · Bước {index + 1} · {current.title}
              </Dialog.Title>
              <Dialog.Close aria-label="Đóng hình" className="ml-auto rounded-lg p-2 hover:bg-slate-100">
                <X aria-hidden="true" className="h-5 w-5" />
              </Dialog.Close>
            </div>
            <SkillGuideImage platform={platform} template={template} scene={current.scene} label={current.title} />
            <Dialog.Description className="p-4 text-sm leading-relaxed sm:text-base">{current.text}</Dialog.Description>
            <div className="flex items-center justify-between border-t border-slate-200 p-3 text-sm font-semibold">
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)} className="flex items-center gap-1 rounded-lg px-3 py-2.5 text-indigo-700 hover:bg-indigo-50 disabled:text-slate-400">
                <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Trước
              </button>
              <span className="text-slate-600">{index + 1} / {steps.length}</span>
              <button type="button" disabled={index === last} onClick={() => setIndex(index + 1)} className="flex items-center gap-1 rounded-lg px-3 py-2.5 text-indigo-700 hover:bg-indigo-50 disabled:text-slate-400">
                Sau <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
        <AlternateInstructions platform={platform} />
      </p>
      <a href={help} target="_blank" rel="noopener noreferrer" className={`mt-3 inline-flex items-center gap-1 text-sm ${linkStyle}`}>
        Hướng dẫn chính thức của {name} <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
      </a>
    </section>
  );
}
