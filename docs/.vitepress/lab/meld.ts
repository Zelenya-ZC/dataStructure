import { drawForest } from './forest'
import { parseMeld } from './heapLayout'
import type { Frame, Lesson, TextVariant } from './model'

type Node = { id: number, label: string, npl: number, left?: Node, right?: Node }
const rank = (p?: Node) => p?.npl ?? -1
function swapChildren(p: Node) {
  const old = p.left
  p.left = p.right
  p.right = old
}

// 两种合并法使用同样的初始树，构造时也复用左偏堆的合并过程。
function trace(raw: string, skew: boolean) {
  const {a, b, pop} = parseMeld(raw)
  const frames: Frame[] = []
  const pending: Node[] = []
  let removed = ''
  let swaps = 0
  let id = 0
  const nodes: Node[] = []
  function show(line: number, message: string, current?: Node, other?: Node) {
    const roots = [...pending]
    if (current) roots.push(current)
    if (other) roots.push(other)
    const drawing = drawForest(roots, node => ({
      note: skew ? '' : 'npl ' + nodes[node.id].npl,
      tone: node === current ? 'blue' : node === other ? 'gold' :
        pending.some(root => root.id === node.id) ? 'purple' : undefined
    }))
    const rows: [string,string][] = [
      ['待返回的根', pending.map(n => n.label).join(' → ') || '空'],
      ['合并入口', [current?.label ?? '∅', other?.label ?? '∅'].join('  ｜  ')],
      ['左右交换', String(swaps)]
    ]
    if (removed) rows.push(['已取最小值', removed])
    frames.push({ ...drawing, line, message, rows })
  }
  function merge(x: Node | undefined, y: Node | undefined, animate: boolean): Node | undefined {
    if (!x || !y) {
      if (animate) show(x ? 3 : 2, '有一侧为空，直接返回另一棵子树。', x, y)
      return x ?? y
    }
    let p = x, q = y
    if (Number(p.label) > Number(q.label)) {
      p = y
      q = x
    }
    if (animate) show(4, '选出较小根 ' + p.label + '，保留它的左子树。', p, q)
    const right = p.right
    p.right = undefined
    pending.push(p)
    if (animate) show(5, '紫色根等待递归返回。取出原右子树，与另一堆继续合并。', right, q)
    const result = merge(right, q, animate)
    pending.pop()
    p.right = result
    const exchange = (animate && skew) || rank(p.left) < rank(p.right)
    if (animate) {
      const reason = skew ? '斜堆在本层直接交换左右孩子。' :
        '左侧 NPL 为 ' + rank(p.left) + '，右侧为 ' + rank(p.right) + (exchange ? '，需要交换。' : '，保留原方向。')
      show(6, '递归结果接回右边。' + reason, p)
    }
    if (exchange) {
      swapChildren(p)
      if (animate) swaps++
    }
    if (!skew || !animate) p.npl = rank(p.right) + 1
    if (animate) show(skew ? 7 : 8, (exchange ? '交换完成。' : '') +
      (skew ? '返回当前根。' : '用新右孩子更新根的 NPL 为 ' + p.npl + '。'), p)
    return p
  }
  function build(values: number[]) {
    let root: Node | undefined
    for (const v of values) {
      const node = { id: id++, label: String(v), npl: 0 }
      nodes.push(node)
      root = merge(root,node,false)
    }
    return root
  }
  let x = build(a), y = build(b)
  if (pop) {
    show(1, x ? '删除最小值前，先取出原根 ' + x.label + '。' : '空堆无法删除，返回空。', x)
    if (!x) return frames
    removed = x.label
    y = x.right
    x = x.left
  }
  show(1, pop ? '原根的左右子树成为两棵待合并的堆。' : '比较两个入口。右侧只有一个结点时，这次合并就是插入。', x, y)
  const root = merge(x,y,true)
  show(skew ? 7 : 9, root ? '合并完成，最小值为 ' + root.label + '。' : '结果为空堆。', root)
  return frames
}

function operation(skew: boolean): TextVariant {
  const title = skew ? '斜堆' : '左偏堆'
  const rules: TextVariant['tips'] = skew
    ? [[6, '每个非空合并层都换边', '只交换本次递归路径上的结点。其余子树内部保持原样。']]
    : [[6, '只在左侧 NPL 更小时换边', '比较的是最短空路径长度，与结点个数、子树高度无关。相等时可以不动。'],
       [8, '换边后再更新 NPL', '此时右边的 NPL 更小或相等，用右孩子的值加 1。']]
  return {
    title, prompt: '合并两棵互不共享结点的最小' + title + '，返回合并后的根。' +
      (skew ? '不存储 NPL。' : 'rankOf(nullptr) 为 −1。'),
    code: `Node* meld(Node* a, Node* b) {
  if (!a) return b;
  if (!b) return a;
  if (a->key > b->key) swap(a, b);
  a->right = meld(a->right, b);
${skew ? '  swap(a->left, a->right);' : `  if (rankOf(a->left) < rankOf(a->right))
    swap(a->left, a->right);
  a->npl = rankOf(a->right) + 1;`}
  return a;
}`,
    tips: [[2, '递归到空堆就返回', '直接把剩下的整棵子树接回去。空堆出口不做左右交换。'],
      [4, '先交换根指针', '保留较小的根和它原有的子树。只交换关键字可能破坏另一棵树的堆序。'],
      [5, '沿右侧递归并接住返回值', '合并后子树根可能改变，必须写回 a->right。'],
      ...rules],
    traceText(raw) { return trace(raw,skew) }
  }
}

export const meld: Lesson = {
  name: '左偏堆与斜堆',
  cases: { '两堆归并': '2 6 5 8 9 7 11 | 3 10 4 12', '同权根': '2 4 5 | 2 8 7',
    '插入': '3 7 4 9 | 1', '删除堆顶': '2 6 5 8 9 7 11 | pop', '单元素删除': '4 | pop',
    '一侧为空': ' | 3 7 5', '两个空堆': '|' },
  hint: '用 | 分隔两个按插入顺序给出的序列，共至多 16 项。右侧写 pop 表示删除左堆的最小值。两种算法从同一对左偏堆出发。',
  variants: [operation(false), operation(true)]
}
