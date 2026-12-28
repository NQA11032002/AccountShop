export function saveBlob(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function downloadMap(svg: SVGSVGElement, format: "png" | "svg" | "pdf") {
  const { width, height } = svg.viewBox.baseVal;
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute("style");
  copy.removeAttribute("class");
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  copy.querySelectorAll("[data-control]").forEach(el => el.remove());
  const data = new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml;charset=utf-8" });
  if (format === "svg") return saveBlob(data, "so-do-tu-duy.svg");

  const image = new Image();
  const url = URL.createObjectURL(data);
  try {
    image.src = url;
    await image.decode();
    const scale = Math.min(3, 8192 / Math.max(width, height), Math.sqrt(15000000 / (width * height)));
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error();
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(blob => blob ? resolve(blob) : reject(), "image/png"));
    if (format === "png") return saveBlob(png, "so-do-tu-duy.png");
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const page = pdf.addPage(width >= height ? [842, 595] : [595, 842]);
    const asset = await pdf.embedPng(await png.arrayBuffer());
    const size = asset.scaleToFit(page.getWidth() - 32, page.getHeight() - 32);
    page.drawImage(asset, { ...size, x: (page.getWidth() - size.width) / 2, y: (page.getHeight() - size.height) / 2 });
    saveBlob(new Blob([Uint8Array.from(await pdf.save())], { type: "application/pdf" }), "so-do-tu-duy.pdf");
  } finally {
    URL.revokeObjectURL(url);
  }
}
