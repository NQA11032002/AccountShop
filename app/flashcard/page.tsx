import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ZaloButton from "@/components/Zalo";
import DiscoveryShell from "@/components/discovery/DiscoveryShell";
import Flashcards from "./Flashcards";

export const metadata: Metadata = {
  title: "Flashcard từ vựng | QAI STORE",
  description: "Tạo bộ thẻ từ vựng, nghe phát âm, lật thẻ và ôn riêng những từ chưa nhớ ngay trong trình duyệt.",
};

export default function FlashcardPage() {
  return (
    <DiscoveryShell>
      <Header />
      <main className="bg-[radial-gradient(ellipse_at_top_left,_#f0efff,_transparent_56%)]">
        <Flashcards />
      </main>
      <Footer mobileChatLinks={<ZaloButton inline />} />
    </DiscoveryShell>
  );
}
