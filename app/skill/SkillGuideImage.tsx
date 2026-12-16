import {
  ArrowUp, Box, Check, ChevronDown, FileArchive, FilePlus2, FileText,
  PenLine, Plus, Search, SlidersHorizontal, Sparkles, SquarePen, Upload,
} from "lucide-react";
import { SiClaude, SiGooglegemini, SiOpenai } from "react-icons/si";
import type { SkillTemplate } from "@/data/skill-templates";
import type { GuideScene, Platform } from "./SkillGuide";

const themes = {
  claude: { logo: SiClaude, color: "#c35a36", side: "#f5f4ef", selected: "#e7e5df", button: "#252521" },
  gemini: { logo: SiGooglegemini, color: "#2563eb", side: "#f0f4f9", selected: "#d3e3fd", button: "#0b57d0" },
  chatgpt: { logo: SiOpenai, color: "#181818", side: "#f8f8f8", selected: "#eaeaea", button: "#202020" },
};

const red = "#dc302c";
const border = "#d9dee6";

// Anchor the arrow tip to the target in the same viewBox at every zoom level.
function Pointer({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  const path = "M-72 -34 Q-62 0 -4 0 M-18 -12 L-3 0 L-18 12";
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} stroke="white" strokeWidth="9" />
      <path d={path} stroke={red} strokeWidth="5" />
    </g>
  );
}

function Sidebar({ platform }: { platform: Platform }) {
  const { logo: Logo, color, side, selected } = themes[platform];
  const gemini = platform === "gemini";
  const hasTab = platform !== "claude";
  const Icon = gemini ? SlidersHorizontal : Box;
  return (
    <>
      <rect width="152" height="206" fill={side} />
      <Logo x={15} y={16} size={23} color={color} />
      <text x="46" y="34" fontSize="19" fontWeight="600">{platform === "chatgpt" ? "ChatGPT" : gemini ? "Gemini" : "Claude"}</text>
      <SquarePen x={18} y={63} size={18} />
      <text x="46" y="78">New chat</text>
      <Search x={18} y={101} size={18} />
      <text x="46" y="116">Search</text>
      <rect x="8" y="137" width="135" height="40" rx="10" fill={selected} stroke={red} strokeWidth="3" />
      <Icon x={17} y={147} size={20} />
      <text x="46" y="163" fontWeight="600">{gemini ? "Customize" : "Plugins"}</text>
      {hasTab ? (
        <>
          <text x="170" y="34" fill="#525966">{gemini ? "Customize" : "Plugins"}</text>
          <rect x="270" y="9" width="80" height="38" rx={gemini ? 9 : 19} fill={selected} stroke={red} strokeWidth="3" />
          <text x="310" y="34" textAnchor="middle" fontWeight="600">Skills</text>
          <Pointer x={310} y={53} angle={-90} />
        </>
      ) : (
        <text x="174" y="38" fontSize="22" fontWeight="600">Plugins</text>
      )}
      <text x="174" y="86" fontWeight="600">{hasTab ? "Skills" : "Your plugins"}</text>
      <rect x="174" y="99" width="86" height="8" rx="4" fill="#e7eaf0" />
      <Pointer x={150} y={157} angle={170} />
    </>
  );
}

function AddMenu({ platform }: { platform: Platform }) {
  const gemini = platform === "gemini";
  const claude = platform === "claude";
  const choices = claude
    ? [[Upload, "Upload plugin"]] as const
    : gemini
      ? [[Sparkles, "Create with Gemini"], [PenLine, "Create manually"], [Upload, "Upload"]] as const
      : [[SquarePen, "Create with chat"], [PenLine, "Create with editor"], [FilePlus2, "Upload from your computer"]] as const;
  const left = claude ? 194 : gemini ? 154 : 106;
  const focus = gemini ? 2 : 0;
  return (
    <>
      <text x="18" y="37" fontSize="20" fontWeight="600">{claude ? "Plugins" : "Skills"}</text>
      <rect x="16" y="67" width="360" height="39" rx="19" stroke={border} fill="white" />
      <Search x={29} y={76} size={21} color="#6b7280" />
      <rect x="17" y="130" width="68" height="10" rx="5" fill="#e7eaf0" />
      <rect x="17" y="151" width="48" height="8" rx="4" fill="#e7eaf0" />
      <rect x="276" y="11" width="108" height="38" rx={claude ? 10 : 19} fill={themes[platform].button} />
      <text x="320" y="36" textAnchor="middle" fill="white" fontWeight="600">{gemini ? "Create" : "Add"}</text>
      <ChevronDown x={353} y={21} size={18} color="white" />
      <rect x={left} y="59" width={384 - left} height={choices.length * 40 + 16} rx="14" fill="#182136" opacity=".08" />
      <rect x={left} y="55" width={384 - left} height={choices.length * 40 + 16} rx="14" fill="white" stroke={border} />
      <rect x={left + 6} y={63 + focus * 40} width={372 - left} height="40" rx="8" fill="#fff4f2" stroke={red} strokeWidth="3" />
      {choices.map(([Icon, label], i) => (
        <g key={label} transform={`translate(${left + 18} ${83 + i * 40})`}>
          <Icon y={-10} size={19} />
          <text x="29" y="5" fontSize="16" fontWeight={focus === i ? 600 : 400}>{label}</text>
        </g>
      ))}
      <Pointer x={left} y={83 + focus * 40} />
    </>
  );
}

function UploadFile({ platform, id }: { platform: Platform; id: string }) {
  const claude = platform === "claude";
  const Icon = claude ? FileArchive : FileText;
  return (
    <>
      <text x="22" y="36" fontWeight="600" fontSize="20">{claude ? "Upload a plugin" : "Upload skill"}</text>
      <rect x="22" y="55" width="356" height="66" rx="12" fill={themes[platform].side} stroke={border} strokeDasharray="5 4" strokeWidth="2" />
      <Icon x={37} y={75} size={26} color={themes[platform].color} />
      <text x="75" y="94" fontSize="16">{claude ? `${id}.zip` : "SKILL.md"}</text>
      <Check x={340} y={78} size={20} color="#15803d" />
      <rect x="261" y="138" width="120" height="52" rx={claude ? 14 : 26} fill="none" stroke={red} strokeWidth="3" />
      <rect x="267" y="144" width="108" height="40" rx={claude ? 9 : 20} fill={themes[platform].button} />
      <text x="321" y="170" textAnchor="middle" fontWeight="600" fill="white">Upload</text>
      <Pointer x={254} y={164} />
    </>
  );
}

function ChatMessage({ title }: { title: string }) {
  return (
    <>
      <text x="20" y="32" fontWeight="600" fontSize="19">ChatGPT</text>
      <rect x="13" y="49" width="374" height="145" rx="25" fill="#f1f2f5" />
      <rect x="13" y="45" width="374" height="145" rx="25" fill="white" stroke={border} />
      <text x="30" y="78">Hãy tạo skill từ hướng dẫn sau</text>
      <text x="30" y="106" fontWeight="600"># {title}</text>
      <rect x="30" y="119" width="185" height="7" rx="3.5" fill="#e1e5eb" />
      <Plus x={29} y={147} size={23} />
      <circle cx="350" cy="155" r="26" fill="none" stroke={red} strokeWidth="3" />
      <circle cx="350" cy="155" r="20" fill="#191919" />
      <ArrowUp x={338} y={143} size={24} color="white" />
      <Pointer x={318} y={155} />
    </>
  );
}

function ReviewSkill({ title }: { title: string }) {
  return (
    <>
      <text x="20" y="37" fontWeight="600" fontSize="20">Skills</text>
      <rect x="272" y="10" width="114" height="50" rx="25" fill="none" stroke={red} strokeWidth="3" />
      <rect x="278" y="16" width="102" height="38" rx="19" fill={themes.gemini.button} />
      <text x="329" y="41" textAnchor="middle" fontWeight="600" fill="white">Create</text>
      <Pointer x={266} y={35} angle={-54} />
      <text x="22" y="81" fill="#535a68" fontSize="15">Name</text>
      <rect x="20" y="90" width="360" height="41" rx="9" stroke={border} fill={themes.gemini.side} />
      <text x="34" y="116" fontWeight="500">{title}</text>
      <text x="22" y="158" fill="#535a68" fontSize="15">Description</text>
      <rect x="22" y="171" width="294" height="9" rx="4.5" fill="#e3e8ef" />
    </>
  );
}

function SavedSkill({ platform, title }: { platform: Platform; title: string }) {
  const claude = platform === "claude";
  return (
    <>
      <text x="21" y="35" fontWeight="600" fontSize="20">{claude ? "Plugins" : "Skills"}</text>
      <rect x="18" y="57" width={claude ? 145 : 114} height="40" rx="12" fill={themes[platform].selected} />
      <text x="32" y="83" fontWeight="600">{claude ? "Your plugins" : "Installed"}</text>
      <rect x="18" y="117" width="364" height="68" rx="12" stroke={red} strokeWidth="3" fill="white" />
      <Box x={32} y={139} size={24} />
      <text x="67" y="157" fontWeight="600">{title}</text>
      <Pointer x={296} y={110} angle={70} />
    </>
  );
}

type Props = { platform: Platform; scene: GuideScene; template: SkillTemplate; label: string };

export default function SkillGuideImage({ platform, scene, template, label }: Props) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 400 206"
      className="block w-full border-y border-slate-200 bg-white text-slate-800"
      fontFamily="Arial, sans-serif"
      fill="currentColor"
      fontSize="17"
    >
      {scene === "sidebar" && <Sidebar platform={platform} />}
      {scene === "menu" && <AddMenu platform={platform} />}
      {scene === "upload" && <UploadFile platform={platform} id={template.id} />}
      {scene === "chat" && <ChatMessage title={template.title} />}
      {scene === "review" && <ReviewSkill title={template.id} />}
      {scene === "saved" && <SavedSkill platform={platform} title={platform === "claude" ? template.id : template.title} />}
    </svg>
  );
}
