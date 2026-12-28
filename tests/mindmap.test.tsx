import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { example, parseOutline, makePrompt } from "../app/so-do-tu-duy/outline";
import { layoutMap } from "../app/so-do-tu-duy/layout-map";
import Editor from "../app/so-do-tu-duy/Editor";
import { charts, readChart, type Kind } from "../app/so-do-tu-duy/charts";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("mind map", () => {
  it("renders every diagram sample and preserves drafts when switching", () => {
    render(<Editor/>);
    const picker = screen.getByLabelText("Loại sơ đồ");
    const input = screen.getByLabelText("Văn bản / Markdown") as HTMLTextAreaElement;
    fireEvent.change(input,{target:{value:"# Bài riêng\n- Ý chính"}});
    for(const kind of Object.keys(charts) as Kind[]){
      fireEvent.change(picker,{target:{value:kind}});
      const svg = document.querySelector("svg[aria-label]");
      expect(svg?.getAttribute("aria-label")?.startsWith(charts[kind][0])).toBe(true);
      expect(svg?.getAttribute("viewBox")).not.toMatch(/NaN|Infinity/);
    }
    fireEvent.change(picker,{target:{value:"mind"}});
    expect(input.value).toContain("Bài riêng");
  });

  it("rejects invalid dates, reverse durations and incomplete relationships",()=>{
    expect(()=>readChart("gantt","Dự án\nA | 2027-02-29 | 2027-03-01")).toThrow();
    expect(()=>readChart("gantt","Dự án\nA | 2027-03-02 | 2027-03-01")).toThrow();
    expect(()=>readChart("network","Mạng\nA ->")).toThrow();
    expect(()=>readChart("venn","So sánh\nA | B")).toThrow();
  });
  it.each(["split", "left", "right", "tree"] as const)("moves a subtree and its links in %s", mode => {
    const root = parseOutline(example);
    const original = layoutMap(root, new Set(), mode);
    const moved = layoutMap(root, new Set(), mode, { [root.children[0].id]: { x: 25, y: -40 } });
    const branch = original.nodes.find(n => n.topic === root.children[0])!;
    if (mode === "tree") expect(branch.y).toBeGreaterThan(0);
    else expect(Math.sign(branch.x)).toBe(mode === "left" ? -1 : 1);
    original.nodes.forEach((n, i) => {
      const shifts = n.depth > 0 && n.branch === 0;
      expect(moved.nodes[i].x).toBe(n.x + (shifts ? 25 : 0));
      expect(moved.nodes[i].y).toBe(n.y - (shifts ? 40 : 0));
    });
    expect(moved.edges[0].path).not.toBe(original.edges[0].path);
  });

  it("reads fenced Markdown and resets list indentation at a new heading", () => {
    const root = parseOutline("```markdown\n# **Bài 1**\n## A\n- X\n  - Y\n## B\n- Z\n```");
    expect(root.label).toBe("Bài 1");
    expect(root.children.map(n => n.label)).toEqual(["A", "B"]);
    expect(root.children[0].children[0].children[0].label).toBe("Y");
    expect(root.children[1].children[0].label).toBe("Z");
  });

  it("handles numbered outlines, indentation and headings without Markdown", () => {
    const root = parseOutline("Địa lý\r\n1. Địa hình\r\n1.1 Núi\r\n2. Khí hậu\r\n  Nhiệt đới");
    expect(root.children.map(n => n.children[0].label)).toEqual(["Núi", "Nhiệt đới"]);
    const plain = parseOutline("Bài học\nPhần một:\n- A\nPhần hai\n- B");
    expect(plain.children.map(n => n.children[0].label)).toEqual(["A", "B"]);
  });

  it("extracts a subject from prose and keeps the facts in separate branches", () => {
    const root = parseOutline("Quang hợp là quá trình tạo chất hữu cơ. Cây cần ánh sáng.");
    expect(root.label).toBe("Quang hợp");
    expect(root.children[0].label).toBe("quá trình tạo chất hữu cơ");
    expect(root.children[1].children[0].label).toBe("cần ánh sáng.");
    expect(parseOutline("Nước là một hợp chất.").children[0].label).toBe("một hợp chất.");
  });

  it("reports empty, oversized and too deeply nested input", () => {
    expect(() => parseOutline("  ")).toThrow(/Nhập/);
    expect(() => parseOutline("x".repeat(20001))).toThrow(/20.000/);
    expect(() => parseOutline("- x\n".repeat(201))).toThrow(/200 ý/);
    expect(() => parseOutline(Array.from({ length: 9 }, (_, i) => " ".repeat(i) + "- x").join("\n"))).toThrow(/thụt dòng/);
  });

  it("positions non-overlapping nodes and hides only the collapsed subtree", () => {
    const root = parseOutline(example);
    const full = layoutMap(root, new Set());
    const folded = layoutMap(root, new Set([root.children[0].id]));
    expect(full.nodes.length - folded.nodes.length).toBe(2);
    for (const a of full.nodes) for (const b of full.nodes) {
      if (a !== b) expect(Math.abs(a.x-b.x) >= (a.width+b.width)/2 ||
        Math.abs(a.y-b.y) >= (a.height+b.height)/2).toBe(true);
    }
  });

  it("updates the preview, folds branches and treats HTML as text", () => {
    render(<Editor/>);
    fireEvent.click(screen.getByRole("button", { name: "Nguyên liệu" }));
    expect(screen.queryByText("Nước", {selector:"text"})).toBeNull();
    fireEvent.change(screen.getByLabelText("Văn bản / Markdown"), {target:{value:"# Test\n- <script>alert(1)</script>"}});
    expect(document.querySelector("svg script")).toBeNull();
    expect(document.querySelector("svg[aria-label='Sơ đồ tư duy Test']")?.textContent).toContain("<script>");
  });

  it("keeps original text separate from AI output and provides a manual copy fallback", async () => {
    render(<Editor/>);
    fireEvent.click(screen.getByText("Dùng AI"));
    fireEvent.click(screen.getByText("Sao chép câu lệnh"));
    expect((await screen.findByLabelText("Câu lệnh") as HTMLTextAreaElement).value).toBe(makePrompt(example));
    fireEvent.change(screen.getByLabelText(/Dán kết quả/), {target:{value:"# A\n## B"}});
    expect(document.querySelector("svg[aria-label='Sơ đồ tư duy A']")).toBeTruthy();
    fireEvent.click(screen.getByText("Tự động"));
    expect((screen.getByLabelText("Văn bản / Markdown") as HTMLTextAreaElement).value).toBe(example);
  });
});
