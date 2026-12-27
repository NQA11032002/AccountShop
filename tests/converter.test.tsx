import { Blob as NodeBlob, File as NodeFile } from "node:buffer";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { convert, bundle } from "../app/doi-file/convert";
import { groups, sourceOf, targets } from "../app/doi-file/formats";
import { wav } from "../app/doi-file/audio";
import FileConverter from "../app/doi-file/FileConverter";

beforeEach(() => {
  vi.stubGlobal("Blob", NodeBlob);
  vi.stubGlobal("File", NodeFile);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("File converter", () => {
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

