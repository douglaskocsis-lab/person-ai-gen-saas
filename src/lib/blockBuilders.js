// blockBuilders.js — Helpers para construir blocos de prompts
export function buildBlock(number, title, content) {
  return `[BLOCK ${number} — ${title}]\n${content}\n`;
}

export function formatPrompt(blocks) {
  return blocks.filter(Boolean).join('\n');
}