import type { Lesson, Frame, Variant } from './model'
import { type Branch, drawForest, fromLevel, parseLevel, treeCases, treeHint } from './forest'

function aggregate(height: boolean): Variant {
  const name = height ? 'height' : 'size'
  const title = height ? '树高' : '结点数'
  const combine = height ? '1 + std::max(l, r)' : '1 + l + r'
  return {
    title: '求' + title, parse: parseLevel,
    prompt: '递归计算' + title + '，空树返回 0，叶子返回 1。',
    code: `int ${name}(Node* p) {
  if (!p) return 0;
  int l = ${name}(p->left);
  int r = ${name}(p->right);
  return ${combine};
}`,
    tips: [[2, '空子树贡献 0', '叶子左右都是空树，因此按同一公式返回 1，无须单列特例。'],
      [3, '递归调用只负责一棵子树', '先拿到左右两边各自的结果，再在根处合并。'],
      [5, height ? '最长路径只能选一侧' : '两侧结点都要计入', height ? '比较左右高度，较大者再加根这一层。' : '左右子树互不相交，两个规模相加后还要计入根。']],
    trace(input) {
      const { nodes } = fromLevel(input)
      const frames: Frame[] = []
      const answers = new Map<number, number>()
      const path: string[] = []
      function show(line: number, message: string, current?: Branch, result = '—') {
        frames.push({ ...drawForest(nodes.slice(0,1), node => ({
          note: answers.has(node.id) ? title + ' ' + answers.get(node.id) : '',
          tone: node === current ? 'blue' : answers.has(node.id) ? 'green' : undefined
        })), line, message, rows: [['调用栈', path.join(' → ') || '空'], ['返回值', result]] })
      }
      function visit(node?: Branch): number {
        if (!node) return 0
        path.push(node.label)
        show(3, node.left ? '递归进入左子树。' : '左子树为空，返回 0。', node)
        const l = visit(node.left)
        show(4, '左侧结果为 ' + l + (node.right ? '，再进入右子树。' : '，右子树为空。'), node)
        const r = visit(node.right)
        const result = 1 + (height ? Math.max(l, r) : l+r)
        answers.set(node.id, result)
        const formula = height ? '1 + max(' + l + ', ' + r + ')' : '1 + ' + l + ' + ' + r
        show(5, '结点 ' + node.label + ' 合并结果，' + formula + ' = ' + result + '。', node, String(result))
        path.pop()
        return result
      }
      show(1, '树根所在层为第 1 层。蓝色表示当前调用，绿色表示已算出结果。')
      const answer = visit(nodes[0])
      show(nodes.length ? 5 : 2, '整棵树的' + title + '为 ' + answer + '。', undefined, String(answer))
      return frames
    }
  }
}

export const metrics: Lesson = {
  name: '二叉树的高度与规模', cases: treeCases, hint: treeHint,
  variants: [aggregate(true), aggregate(false)]
}
