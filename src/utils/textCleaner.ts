export function extractEnglishWords(text: string): string[] {
  const words = text.match(/[a-zA-Z]+(?:['-][a-zA-Z]+)*/g) || [];
  const unique = [...new Set(words.map(w => w.toLowerCase()))];
  return unique.filter(w => w.length >= 2);
}
