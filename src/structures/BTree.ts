class Node {
  keys: string[] = [];
  rows: number[][] = [];
  children: Node[] = [];
}

export class BTree {
  private root = new Node();

  private position(node: Node, key: string) {
    let i = 0;
    while (i < node.keys.length && key.localeCompare(node.keys[i], undefined, { numeric: true }) > 0) i++;
    return i;
  }

  private split(parent: Node, i: number) {
    const left = parent.children[i];
    const right = new Node();
    right.keys = left.keys.splice(2);
    right.rows = left.rows.splice(2);
    right.children = left.children.splice(2);
    parent.keys.splice(i, 0, left.keys.pop()!);
    parent.rows.splice(i, 0, left.rows.pop()!);
    parent.children.splice(i + 1, 0, right);
  }

  insert(key: string, row: number) {
    if (this.root.keys.length === 3) {
      const top = new Node();
      top.children = [this.root];
      this.split(top, 0);
      this.root = top;
    }

    let node = this.root;
    while (true) {
      const i = this.position(node, key);
      if (node.keys[i] === key) {
        node.rows[i].push(row);
        return;
      }
      if (!node.children.length) {
        node.keys.splice(i, 0, key);
        node.rows.splice(i, 0, [row]);
        return;
      }
      if (node.children[i].keys.length === 3) this.split(node, i);
      else node = node.children[i];
    }
  }

  search(key: string, node = this.root): number[] {
    const i = this.position(node, key);
    if (node.keys[i] === key) return node.rows[i];
    return node.children.length ? this.search(key, node.children[i]) : [];
  }
}