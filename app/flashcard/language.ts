import { useEffect, useState } from "react";
import { Card, samples } from "./decks";

type Dictionary = Map<string, string>;
const empty: Dictionary = new Map();
const resources = new Map<string, Promise<Dictionary>>();

export function normalize(text: string) {
  return text.normalize("NFC").trim().replace(/\s+/g, " ").replace(/[‘’]/g, "'").toLowerCase();
}

export function indexText(data: string, sentences: boolean, british = false): Dictionary {
  const lookup: Dictionary = new Map();
  for (const line of data.split(/\r?\n/)) {
    if (!line) continue;
    if (sentences) {
      const words = normalize(line).match(/[a-z]+(?:['-][a-z]+)*/g) ?? [];
      for (const word of words) if (!lookup.has(word)) lookup.set(word, line);
    } else {
      const [word, pronunciation] = line.split("\t");
      if (pronunciation) lookup.set(normalize(word), pronunciation);
    }
  }
  if (british) {
    // Include common US spellings and the verb/noun pronunciations missing from the UK word list.
    lookup.set("analyze", "/ˈænəlaɪz/");
    lookup.set("summarize", "/ˈsʌməraɪz/");
    lookup.set("graduate", "/ˈɡrædʒueɪt/, /ˈɡrædʒuət/");
    lookup.set("conduct", "/kənˈdʌkt/, /ˈkɒndʌkt/");
  }
  return lookup;
}

function load(file: string) {
  if (!resources.has(file)) {
    const request = fetch("/flashcard/" + file + ".txt")
      .then(response => {
        if (!response.ok) throw new Error("Không đọc được từ điển");
        return response.text();
      })
      .then(data => indexText(data, file === "examples", file === "en_UK"))
      .catch(() => { resources.delete(file); return empty; });
    resources.set(file, request);
  }
  return resources.get(file)!;
}

export function useLanguage(lang: string) {
  const english = lang.startsWith("en-");
  const accent = lang === "en-GB" ? "en_UK" : "en_US";
  const [examples, setExamples] = useState(empty);
  const [ipa, setIpa] = useState(empty);
  useEffect(() => {
    let current = true;
    if (english) {
      load("examples").then(result => { if (current) setExamples(result); });
      setIpa(empty);
      load(accent).then(result => { if (current) setIpa(result); });
    }
    return () => { current = false; };
  }, [accent, english]);
  return {
    example: (card: Card) => card.example.trim() || suggest(card.term, lang, examples),
    phonetic: (term: string) => english ? pronunciation(term, ipa) : "",
  };
}

export function pronunciation(term: string, ipa: Dictionary) {
  const key = normalize(term);
  if (ipa.has(key)) return ipa.get(key)!;
  const parts = key.split(" ").map(word => ipa.get(word)?.split(", ")[0].replace(/\//g, ""));
  return parts.every(Boolean) ? "/" + parts.join(" ") + "/" : "";
}

const starter = new Map(samples().decks.flatMap(deck =>
  deck.cards.map(c => [normalize(c.term), c.example] as const)));
const custom: Record<string, string> = {
  source: "I found a useful source for my essay.",
  apple: "She sliced an apple for her lunch.",
  banana: "I packed a banana and a sandwich for the trip.",
  cat: "The cat is sleeping on the sofa.",
  dog: "I take my dog for a walk every morning.",
  happy: "I was happy to see my friends again.",
  house: "My house is close to the train station.",
  school: "We walk to school together every morning.",
  computer: "I use my computer to write essays.",
  vocabulary: "Reading a little every day helps me build my vocabulary.",
  environment: "We can protect the environment by reducing waste.",
  knowledge: "She has a good knowledge of local history.",
  success: "The science fair was a great success.",
  study: "We study English together after class.",
  practice: "I practice speaking English with my friends.",
  important: "It is important to get enough sleep before an exam.",
  work: "I work at a café on Saturdays.",
  run: "We run around the park before breakfast.",
  travel: "My friends love to travel by train.",
  coffee: "I drink a cup of coffee before my first class.",
  education: "A good education can open many doors.",
  orange: "I peeled an orange after breakfast.",
  book: "I borrowed a book from the library.",
  student: "Each student chose a topic for the final project.",
  teacher: "My teacher gave me helpful feedback on my essay.",
  learn: "We learn three new words every morning.",
  university: "My sister studies biology at a university in London.",
  beautiful: "We watched a beautiful sunset by the lake.",
  hello: "I stopped to say hello to my new neighbor.",
  journey: "The train journey took about two hours.",
  opportunity: "This internship is a great opportunity to learn.",
  improve: "Reading aloud can improve your pronunciation.",
  photosynthesis: "Plants use sunlight to make food through photosynthesis.",
  sustainable: "Cycling is a sustainable way to travel.",
  "look up": "I often look up new words in a dictionary.",
  "give up": "Don't give up when a problem seems difficult.",
  "take care of": "Can you take care of my cat this weekend?",
  "look forward to": "I look forward to seeing you next month.",
  "ice cream": "We shared a bowl of ice cream after dinner.",
  "good morning": "I say good morning to my neighbors every day.",
};

export function suggest(term: string, lang: string, examples: Dictionary) {
  const word = normalize(term);
  if (!word) return "";
  const quoted = "“" + term.trim() + "”";
  if (!lang.startsWith("en-")) {
    const patterns: Record<string, string> = {
      "vi-VN": "Hãy đặt một câu với từ " + quoted + ".",
      "fr-FR": "Comment prononce-t-on " + quoted + " ?",
      "de-DE": "Was bedeutet " + quoted + " auf Deutsch?",
      "es-ES": "¿Cómo se pronuncia " + quoted + "?",
      "ja-JP": "「" + term + "」はどういう意味ですか。",
      "ko-KR": quoted + "의 뜻은 무엇인가요?",
      "zh-CN": quoted + "是什么意思？",
    };
    return patterns[lang] || "Bạn còn nhớ nghĩa của " + quoted + " không?";
  }
  if (Object.hasOwn(custom, word)) return custom[word];
  const found = starter.get(word) || examples.get(word);
  if (found) return found;
  if (/^to [a-z]+( [a-z]+)*$/.test(word)) return "Our goal is " + word + " this semester.";
  if (/^[a-z]+(tion|ment|ness|ity)$/.test(word)) return "We discussed the importance of " + word + " in class.";
  if (/^[a-z]+(able|ible|ful|ous|ive)$/.test(word)) return "The students found the experience " + word + ".";
  return "Can you explain what " + quoted + " means in this passage?";
}

export function gapSentence(sentence: string, term: string) {
  const escaped = term.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/['‘’]/g, "['‘’]").replace(/\s+/g, "\\s+");
  if (!escaped) return "";
  const boundary = /[a-zA-ZÀ-ỹ]/.test(term);
  const pattern = boundary ? "(^|[^\\p{L}\\p{N}])" + escaped + "(?![\\p{L}\\p{N}])" : "()" + escaped;
  const gapped = sentence.replace(new RegExp(pattern, "giu"), "$1_____");
  return gapped === sentence ? "" : gapped;
}
