/**
 * Обходы дерева без рекурсии.
 */

export class TreeNode {
  constructor(value, children = []) {
    this.value = value;
    this.children = children;
  }
}

/** Обход в ширину. 
 * Очередь. Берем узел из очереди, кладем в результат, его детей кладем в очередь. */
export function bfs(root) {
  if (!root) return [];

  const result = [];
  const queue = [root];
  let head = 0;

  while (head < queue.length) {
    const node = queue[head++];
    result.push(node.value);
    for (const child of node.children) {
      queue.push(child);
    }
  }

  return result;
}

/** Обход в глубину: узел, левое поддерево, правое поддерево.
 * Стек. Берем узел из стека, кладем в результат, его детей кладем в стек в обратном порядке. */
export function dfsPreorder(root) {
  if (!root) return [];

  const result = [];
  const stack = [root];

  while (stack.length) {
    const node = stack.pop();
    result.push(node.value);
    for (let i = node.children.length - 1; i >= 0; i--) {
      stack.push(node.children[i]);
    }
  }

  return result;
}

/** Обход в глубину: левое поддерево, правое поддерево, узел. 
 * Два стека - stack и seen.
 * Берем узел из stack и кладем в seen, его детей кладем в stack. Затем перекладываем узлы из seen в result. */
export function dfsPostorder(root) {
  if (!root) return [];

  const stack = [root];
  const seen = [];

  while (stack.length) {
    const node = stack.pop();
    seen.push(node);
    for (const child of node.children) {
      stack.push(child);
    }
  }

  const result = [];
  while (seen.length) {
    result.push(seen.pop().value);
  }
  return result;
}

/** Обход в глубину: левое поддерево, узел, правое поддерево. 
 * Только для бинарных деревьев. 
 * Стек. Берем узел из стека, кладем в результат, его левое поддерево кладем в стек, пока не дойдем до конца левого поддерева. Затем берем узел из стека, кладем в результат, его правое поддерево кладем в стек. */
export function dfsInorder(root) {
  const result = [];
  const stack = [];
  let current = root;

  while (current || stack.length) {
    while (current) {
      stack.push(current);
      current = current.children[0] ?? null;
    }

    current = stack.pop();
    result.push(current.value);
    current = current.children[1] ?? null;
  }

  return result;
}
