import type { Topic } from "./outline";

type Box = {
  topic: Topic;
  x: number; y: number; width: number; height: number;
  lines: string[]; depth: number; branch: number;
  children: Box[]; span: number;
};

// Estimate label width deterministically, including during server rendering.
function wrap(label: string, size: number) {
  const lines: string[] = [];
  let line = "", width = 0, widest = 0;
  function flush() {
    if (line) lines.push(line);
    widest = Math.max(width, widest);
    line = "";
    width = 0;
  }
  function units(char: string) {
    if (/[ilI.,:!| ]/.test(char)) return 0.32;
    if (/[WM@]|[^\u0000-\u1eff]/.test(char)) return 1;
    return char === char.toUpperCase() ? 0.73 : 0.58;
  }
  for (const word of label.split(" ")) {
    const chars = Array.from(word);
    const length = chars.reduce((sum, c) => sum + units(c), 0);
    if (width + length + 0.32 > 12) flush();
    if (line) { line += " "; width += 0.32; }
    for (const c of chars) {
      if (width + units(c) > 12) flush();
      line += c;
      width += units(c);
    }
  }
  flush();
  return { lines, width: Math.ceil(widest * size) + 32 };
}

export const layouts = { split: "Hai phía", right: "Sang phải", left: "Sang trái", tree: "Cây dọc" };
export type Layout = keyof typeof layouts;
export type Positions = Record<number, { x: number; y: number }>;

export function layoutMap(root: Topic, closed: Set<number>, mode: Layout = "split", offsets: Positions = {}, org=false) {
  const vertical = mode === "tree";
  const nodes: Box[] = [];
  const edges: { path: string; branch: number; main: boolean }[] = [];
  function span(group: Box[], gap: number) {
    return group.reduce((sum, box) => sum + box.span, 0) + Math.max(0, group.length - 1) * gap;
  }
  function measure(topic: Topic, depth: number, branch: number): Box {
    const children = closed.has(topic.id) ? [] : topic.children.map((child, index) =>
      measure(child, depth + 1, depth ? branch : index));
    const { lines, width } = wrap(topic.label, depth === 0 ? 21 : depth === 1 ? 17 : 16);
    const height = lines.length * 24 + (depth === 0 ? 32 : depth === 1 ? 22 : 12);
    return { topic, depth, branch, children, lines, width, height, x: 0, y: 0,
      span: Math.max(vertical ? width : height, span(children, 14)) };
  }
  const center = measure(root, 0, 0);
  nodes.push(center);
  function place(parent: Box, group: Box[], side: number) {
    const main = parent === center;
    const gap = main ? 66 : 14;
    let top = (vertical ? parent.x : parent.y) - span(group, gap) / 2;
    for (const child of group) {
      const distance = main ? 64 : 40;
      const delta = offsets[child.topic.id] ?? { x: 0, y: 0 };
      child.x = delta.x + (vertical ? top + child.span / 2 :
        parent.x + side * ((parent.width + child.width) / 2 + distance));
      child.y = delta.y + (vertical ? parent.y + (parent.height + child.height) / 2 + distance :
        top + child.span / 2);
      nodes.push(child);
      place(child, child.children, side);
      top += child.span + gap;
    }
  }
  if (mode === "split") {
    place(center, center.children.filter((_, i) => i % 2 === 0), 1);
    place(center, center.children.filter((_, i) => i % 2 !== 0), -1);
  } else place(center, center.children, mode === "left" ? -1 : 1);

  // Move the central label independently, then redraw all links behind the boxes.
  Object.assign(center, offsets[root.id]);
  for (const parent of nodes) for (const child of parent.children) {
    const mx = (parent.x + child.x) / 2;
    const my = (parent.y + child.y) / 2;
    const controls = vertical ? [parent.x, my, child.x, my] : [mx, parent.y, mx, child.y];
    edges.push({ branch: child.branch, main: parent === center,
      path: org ? `M${parent.x},${parent.y} ` + (vertical ? `V${my} H${child.x} V${child.y}` : `H${mx} V${child.y} H${child.x}`) :
        `M${parent.x},${parent.y} C${controls.join(" ")} ${child.x},${child.y}` });
  }
  const x = Math.min(...nodes.map(n => n.x - n.width / 2)) - 24;
  const y = Math.min(...nodes.map(n => n.y - n.height / 2)) - 32;
  const width = Math.max(...nodes.map(n => n.x + n.width / 2)) + 24 - x;
  const height = Math.max(...nodes.map(n => n.y + n.height / 2)) + 32 - y;
  return { nodes, edges, width, height, viewBox: [x, y, width, height].join(" ") };
}
