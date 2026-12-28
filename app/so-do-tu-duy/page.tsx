import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ZaloButton from "@/components/Zalo";
import DiscoveryShell from "@/components/discovery/DiscoveryShell";
import Editor from "./Editor";

export const metadata: Metadata = {
  title: "Tạo sơ đồ tư duy miễn phí | QAI STORE",
  description: "Biến văn bản, Markdown, Word, PowerPoint và PDF thành sơ đồ tư duy ngay trên trình duyệt. Tải ảnh PNG, SVG hoặc PDF miễn phí.",
};

export default function MindMapPage() {
  return (
    <DiscoveryShell>
      <Header />
      <main className="bg-[radial-gradient(ellipse_at_top,_#ecebff,_transparent_60%)]">
        <div className="section-padding mx-auto max-w-7xl pb-16 pt-8 sm:pt-10">
          <div className="mb-7 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-[2.625rem] sm:leading-tight">
              Tạo <span className="text-indigo-700">sơ đồ tư duy</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Dán văn bản hoặc mở tài liệu để tạo sơ đồ miễn phí ngay trên trình duyệt.
            </p>
          </div>
          <Editor />
        </div>
      </main>
      <Footer mobileChatLinks={<ZaloButton inline />} />
    </DiscoveryShell>
  );
}
