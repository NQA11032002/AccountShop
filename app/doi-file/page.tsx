import type { Metadata } from "next";
import { FileText, Film, Images, Music2, PackageOpen, Sheet } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ZaloButton from "@/components/Zalo";
import DiscoveryShell from "@/components/discovery/DiscoveryShell";
import FileConverter from "./FileConverter";
import { groups } from "./formats";

export const metadata: Metadata = {
  title: "Đổi file và chuyển ảnh thành văn bản | QAI STORE",
  description: "Đổi định dạng file, nhận diện chữ tiếng Việt và tiếng Anh từ ảnh, PDF scan. Sửa văn bản và tải TXT, Word hoặc PDF ngay trong trình duyệt.",
};

const icons = [Images, FileText, Sheet, Music2, Film, PackageOpen];
const colors = ["text-indigo-700 bg-indigo-50", "text-rose-700 bg-rose-50", "text-emerald-700 bg-emerald-50", "text-amber-700 bg-amber-50", "text-sky-700 bg-sky-50", "text-purple-700 bg-purple-50"];

export default function ConvertPage() {
  return (
    <DiscoveryShell>
      <Header />
      <main className="bg-[radial-gradient(ellipse_at_top,_#ecebff,_transparent_62%)]">
        <div className="section-padding mx-auto max-w-5xl pb-16 pt-9 sm:pt-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-[2.75rem] sm:leading-tight">
              Chuyển đổi <span className="text-indigo-700">định dạng file</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Đổi định dạng hoặc lấy chữ từ tài liệu và hình ảnh, chỉnh sửa rồi tải về máy.
            </p>
          </div>
          <FileConverter />
          <section className="mt-9">
            <h2 className="text-lg font-semibold">Định dạng được hỗ trợ</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map(({ name, formats, hint }, i) => {
                const Icon = icons[i];
                return (
                  <li key={name} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                      <span className={`rounded-xl p-2 ${colors[i]}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <h3 className="font-semibold">{name}</h3>
                    </div>
                    <p className="mt-3 text-xs font-semibold leading-5 text-slate-600">{formats.join(" · ").toUpperCase()}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{hint}</p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-center text-xs text-slate-500">
              Mã hóa MP3 bằng <a className="underline" href="https://lame.sourceforge.net/" target="_blank" rel="noopener noreferrer">LAME</a> qua{" "}
              <a className="underline" href="https://github.com/shijinyu/lamejs" target="_blank" rel="noopener noreferrer">lamejs</a>
              {" · "}Phông PDF <a className="underline" href="/dejavu-license.txt" target="_blank" rel="noopener noreferrer">DejaVu Sans</a>
            </p>
          </section>
        </div>
      </main>
      <Footer mobileChatLinks={<ZaloButton inline />} />
    </DiscoveryShell>
  );
}
