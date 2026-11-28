export function splitMeaning(raw: string): { gloss: string; explanation: string } {
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text) return { gloss: "", explanation: "" };
  const match = text.match(/^(.{1,24}?[。！？.!?])\s*(.*)$/);
  if (!match) return { gloss: text, explanation: "" };
  const gloss = match[1]?.replace(/[。！？.!?]+$/, "").trim() ?? text;
  const explanation = match[2]?.trim() ?? "";
  if (!gloss) return { gloss: text, explanation: "" };
  return { gloss, explanation };
}

export function withPeriod(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (/[。！？.!?]$/.test(trimmed)) return trimmed;
  return `${trimmed}。`;
}
