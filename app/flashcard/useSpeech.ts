import { useEffect, useRef, useState } from "react";

export function useSpeech(lang: string) {
  const [error, setError] = useState("");
  const voice = useRef<SpeechSynthesisUtterance | null>(null);

  function stop() {
    if (voice.current) {
      voice.current = null;
      window.speechSynthesis?.cancel();
    }
  }
  useEffect(() => () => stop(), []);

  function speak(text: string, rate = 0.9) {
    stop();
    setError("");
    try {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = lang;
      speech.rate = rate;
      voice.current = speech;
      speech.onerror = () => {
        if (voice.current === speech) setError("Không thể phát âm. Hãy kiểm tra giọng đọc trên thiết bị.");
      };
      speech.onend = () => { if (voice.current === speech) voice.current = null; };
      window.speechSynthesis.speak(speech);
    } catch {
      setError("Trình duyệt này chưa hỗ trợ phát âm.");
    }
  }
  return { speak, stop, error };
}
