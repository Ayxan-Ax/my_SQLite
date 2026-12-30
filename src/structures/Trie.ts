class Node {
  children = new Map<string, Node>();
  isWord = false;
}

export class Trie {
  private root = new Node();

  insert(word: string) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, new Node());
      node = node.children.get(ch)!;
    }
    node.isWord = true;
  }

  autocomplete(prefix: string): string[] {
    let node = this.root;
    for (const ch of prefix) {
      const next = node.children.get(ch);
      if (!next) return [];
      node = next;
    }

    const words: string[] = [];
    const collect = (n: Node, word: string) => {
      if (n.isWord) words.push(word);
      n.children.forEach((child, ch) => collect(child, word + ch));
    };
    collect(node, prefix);
    return words;
  }
}