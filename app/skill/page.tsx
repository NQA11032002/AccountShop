import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ZaloButton from "@/components/Zalo";
import DiscoveryShell from "@/components/discovery/DiscoveryShell";
import SkillLibrary from "./SkillLibrary";

export const metadata: Metadata = {
  title: "Skill mẫu cho Claude, Gemini và ChatGPT | QAI STORE",
  description: "Chọn mẫu skill tiếng Việt để tạo video AI, viết nội dung, soạn bài và làm việc. Sao chép hướng dẫn hoặc tải SKILL.md cho Claude, Gemini và ChatGPT.",
};

export default function SkillPage() {
  return (
    <DiscoveryShell>
      <Header />
      <main className="container-max section-padding py-7 sm:py-10 lg:py-12">
        <section className="relative isolate overflow-hidden rounded-3xl bg-slate-950 px-6 py-9 text-white sm:px-10 sm:py-12 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_#3949b8,_transparent_65%),linear-gradient(120deg,_#101932,_#172554)]"
          />
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">
            Skill mẫu cho AI
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
            Lưu quy trình bạn dùng thường xuyên thành skill. Chọn mẫu tiếng Việt, sao chép hoặc tải tệp để thêm vào Claude, Gemini hay ChatGPT.
          </p>
        </section>

        <SkillLibrary />
      </main>
      <Footer mobileChatLinks={<ZaloButton inline />} />
    </DiscoveryShell>
  );
}
