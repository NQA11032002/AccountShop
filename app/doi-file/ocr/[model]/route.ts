import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Tesseract requests fixed filenames. Generate both files at build time so the
// browser can load them from this site without posting documents anywhere.
const models = ["vie.traineddata.gz", "eng.traineddata.gz"];
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return models.map(model => ({ model }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ model: string }> }) {
  const { model } = await params;
  if (!models.includes(model)) return new Response(null, { status: 404 });
  const data = await readFile(join(process.cwd(), "node_modules", "@tesseract.js-data", model.slice(0, 3), "4.0.0_best_int", model));
  return new Response(new Uint8Array(data), {
    headers: { "Content-Type": "application/gzip", "Cache-Control": "public, max-age=604800" },
  });
}
