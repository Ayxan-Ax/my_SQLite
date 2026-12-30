import { Row } from "../csv";

export class ReverseIndex {
  private index = new Map<string, Set<number>>();

  constructor(private rows: Row[]) {
    rows.forEach((row, i) => {
      for (const word of this.split(Object.values(row).join(" "))) {
        if (!this.index.has(word)) this.index.set(word, new Set());
        this.index.get(word)!.add(i);
      }
    });
  }

  private split(text: string) {
    return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  }

  search(word: string): Row[] {
    const found = this.index.get(word.toLowerCase()) ?? new Set<number>();
    return [...found].map((i) => this.rows[i]);
  }
}