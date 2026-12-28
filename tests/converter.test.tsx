import { Blob as NodeBlob, File as NodeFile } from "node:buffer";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { convert, bundle, readText, textOutput } from "../app/doi-file/convert";
import { createScanner } from "../app/doi-file/ocr";
import { groups, sourceOf, targets } from "../app/doi-file/formats";
import { wav } from "../app/doi-file/audio";
import FileConverter from "../app/doi-file/FileConverter";

beforeEach(() => {
  vi.stubGlobal("Blob", NodeBlob);
  vi.stubGlobal("File", NodeFile);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("File converter", () => {
  it("reads text from HTML without displaying markup and exports edited Vietnamese text", async () => {
    const html = "<style>p{}</style><p>Chào &amp; hẹn gặp lại</p><script>hidden()</script><div>Ngày mai</div>";
    const text = await readText(new File([html], "bai.HTML"));
    expect(text).toBe("Chào & hẹn gặp lại\nNgày mai");
    expect(await (await textOutput(text + "!", "txt")).text()).toBe(text + "!");
    await expect(textOutput("   ", "txt")).rejects.toThrow("Không tìm thấy");
    await expect(readText(new File(["x"], "video.mp4"))).rejects.toThrow("Không hỗ trợ");
  });

  it("extracts Word paragraphs and orders slides by number", async () => {
    const page = (text: string) => strToU8('<doc><p><t>' + text + '</t></p></doc>');
    const word = zipSync({ "word/document.xml": page("Giáo viên") });
    const slides = zipSync({ "ppt/slides/slide10.xml": page("Mười"), "ppt/slides/slide2.xml": page("Hai") });
    expect(await readText(new File([Uint8Array.from(word)], "test.docx"))).toBe("Giáo viên");
    expect(await readText(new File([Uint8Array.from(slides)], "test.pptx"))).toBe("Hai\n\nMười");
  });

  it("uses OCR only on scanned pages, keeps page order and can force recognition", async () => {
    const destroy = vi.fn();
    const renderPage = vi.fn(() => ({ promise: Promise.resolve() }));
    const page = (n: number) => ({
      getViewport: () => ({ width: 100, height: 150 }),
      getTextContent: async () => ({ items: n === 2 ? [] : [{ str: "Trang " + n }] }),
      render: renderPage, cleanup: vi.fn(),
    });
    vi.doMock("pdfjs-dist", () => ({
      GlobalWorkerOptions: {},
      getDocument: () => ({ promise: Promise.resolve({ numPages: 3, getPage: page }), destroy }),
    }));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
      return { canvas: this } as CanvasRenderingContext2D;
    });
    try {
      const pdf = new File(["mock"], "mixed.pdf");
      const scanner = createScanner();
      scanner.recognize = vi.fn().mockResolvedValue("Ảnh");
      expect(await readText(pdf, scanner)).toBe("Trang 1\n\nẢnh\n\nTrang 3");
      expect(scanner.recognize).toHaveBeenCalledTimes(1);
      const force = createScanner("vie", true);
      force.recognize = vi.fn().mockResolvedValueOnce("").mockResolvedValue("Ảnh");
      expect(await readText(pdf, force)).toBe("\n\nẢnh\n\nẢnh");
      expect(force.emptyPages).toEqual([1]);
      expect(force.recognize).toHaveBeenCalledTimes(3);
      expect(destroy).toHaveBeenCalledTimes(2);
    } finally {
      vi.doUnmock("pdfjs-dist");
    }
  });

  it("keeps edited text separate for each source and switches modes without losing it", async () => {
    render(<FileConverter/>);
    const choose = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
    choose("File, ảnh thành văn bản");
    fireEvent.change(screen.getByLabelText("Tệp cần chuyển đổi"), { target: { files: [
      new File(["Dữ liệu"], "a.txt"), new File(["Dòng 2"], "b.md"), new File(["video"], "c.mp4"),
    ] } });
    expect(screen.getByRole("alert").textContent).toContain("c.mp4");
    choose("Trích xuất văn bản");
    await screen.findByRole("button", { name: "Tải ZIP (2 tệp TXT)" });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Sửa lần cuối" } });
    choose("Xem văn bản");
    expect(screen.getByRole("textbox")).toHaveProperty("value", "Dòng 2");
    choose("Đổi định dạng");
    choose("File, ảnh thành văn bản");
    choose("Xem văn bản");
    expect(screen.getByRole("textbox")).toHaveProperty("value", "Sửa lần cuối");
    choose("Xóa danh sách");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("only offers real targets for every listed source and recognizes .jpeg", () => {
    expect(sourceOf("photo.2026.JPEG")).toBe("jpg");
    expect(sourceOf("png")).toBeUndefined();
    for (const { formats } of groups) {
      for (const ext of formats) {
        expect(targets(ext).length).toBeGreaterThan(0);
        expect(targets(ext)).not.toContain(ext);
      }
    }
    expect(targets("mp4")).toEqual(["mp3", "wav"]);
    expect(targets("xlsx")).toContain("pdf");
    expect(targets("xlsx")).toContain("txt");
    expect(targets("jpg")).toEqual(expect.arrayContaining(["txt", "docx"]));
  });

  it("round-trips UTF-8 SKILL.md and never replaces duplicate names in a ZIP", async () => {
    const input = "---\nname: chao-ban\ndescription: Test\n---\n\nTiếng Việt";
    const archive = await convert(new File([input], "SKILL.md"), "zip");
    const result = await convert(new File([archive.blob], archive.name), "md");
    expect(await result.blob.text()).toBe(input);
    const zip = unzipSync(new Uint8Array(await (await bundle([result, result])).arrayBuffer()));
    expect(strFromU8(zip["SKILL (2).md"])).toBe(input);
    expect(strFromU8(zip["SKILL.md"])).toBe(input);
    await expect(convert(new File(["# Title"], "other.md"), "zip")).rejects.toThrow("description");
  });

  it("preserves quoted fields and leading zeroes, rejects duplicate headers", async () => {
    const json = await convert(new File(['Mã,Tên\n001,"Mai, Anh"'], "input.csv"), "json");
    expect(JSON.parse(await json.blob.text())).toEqual([{ Mã: "001", Tên: "Mai, Anh" }]);
    const tsv = await convert(new File([json.blob], json.name), "tsv");
    expect(await tsv.blob.text()).toContain("001\tMai, Anh");
    await expect(convert(new File(["Mã,Mã\n1,2"], "same.csv"), "json")).rejects.toThrow("trùng");
    await expect(convert(new File(["{"], "bad.json"), "csv")).rejects.toThrow("JSON");
  });

  it("writes a stereo PCM header with interleaved channels", async () => {
    const blob = wav([new Int16Array([1, 3]), new Int16Array([2, 4])]);
    const view = new DataView(await blob.arrayBuffer());
    expect(view.getUint16(22, true)).toBe(2);
    expect(view.getUint32(40, true)).toBe(8);
    expect([44, 46, 48, 50].map((i) => view.getInt16(i, true))).toEqual([1, 2, 3, 4]);
  });

  it("reports rejected files, applies a shared format and clears stale downloads", async () => {
    render(<FileConverter />);
    fireEvent.change(screen.getByLabelText("Tệp cần chuyển đổi"), { target: { files: [
      new File(["hello"], "a.txt"), new File(["# title"], "b.md"), new File(["?"], "c.unknown"),
    ] } });
    expect(screen.getByRole("alert").textContent).toContain("c.unknown");
    fireEvent.change(screen.getByLabelText("Chuyển tất cả sang"), { target: { value: "docx" } });
    expect(screen.getByLabelText("Định dạng đích cho b.md")).toHaveProperty("value", "docx");
    fireEvent.click(screen.getByRole("button", { name: "Bỏ a.txt" }));
    fireEvent.change(screen.getByLabelText("Định dạng đích cho b.md"), { target: { value: "txt" } });
    fireEvent.click(screen.getByRole("button", { name: "Chuyển đổi" }));
    await screen.findByRole("button", { name: "Tải TXT" });
    fireEvent.change(screen.getByLabelText("Định dạng đích cho b.md"), { target: { value: "pdf" } });
    expect(screen.queryByRole("button", { name: "Tải TXT" })).toBeNull();
  });
});

