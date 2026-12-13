import type { Lesson, Frame } from './model'
import { drawHeaps, parseMeld, type HeapNode } from './heapLayout'

type Queue = (HeapNode | undefined)[]
function link(a: HeapNode, b: HeapNode) {
  const parent = a.value <= b.value ? a : b
  parent.children.push(parent === a ? b : a)
  return parent
}

function trace(raw: string) {
  const {a,b,pop} = parseMeld(raw)
  let nextId = 0
  const frames: Frame[] = []
  function build(input: number[]) {
    const queue: Queue = []
    for (const value of input) {
      let tree: HeapNode = { value, children: [], id: nextId++ }
      while (queue[tree.children.length]) {
        const i = tree.children.length
        tree = link(queue[i]!, tree)
        queue[i] = undefined
      }
      queue[tree.children.length] = tree
    }
    return queue
  }
  const x = build(a)
  let y = build(b)
  const output: Queue = []
  let carry: HeapNode | undefined
  let removed = ''
  function show(line: number, message: string, rank = -1, selected?: HeapNode) {
    const roots: HeapNode[] = []
    const groups = new Map<number,string>()
    function collect(queue: Queue, name: string) {
      for (const tree of queue) if (tree) {
        roots.push(tree)
        groups.set(tree.id, name)
      }
    }
    collect(output,'结果')
    collect(x,'A')
    collect(y,'B')
    collect([carry],'进位')
    const scene = drawHeaps(roots, n => {
      const tag = groups.get(n.id)
      const r = n.children.length
      return { note: tag ? tag + '·B' + r : '',
        tone: selected === n ? 'red' : !tag ? undefined : tag === '结果' ? 'green' :
          tag === '进位' ? 'purple' : r === rank ? 'gold' : 'blue' }
    })
    const rows: [string,string][] = [
      ['当前阶', rank < 0 ? '—' : 'B' + rank],
      ['进位树', carry ? 'B' + carry.children.length + '，根为 ' + carry.value : '无'],
      ['已定阶数', output.flatMap((t,i) => t ? ['B' + i] : []).join('  ') || '无']
    ]
    if (removed) rows.push(['出队元素', removed])
    frames.push({ ...scene, rows, line, message })
  }
  if (pop) {
    let best = -1
    x.forEach((t,i) => {
      if (t && (best < 0 || t.value < x[best]!.value)) best = i
    })
    if (best < 0) {
      show(1, '队列为空，无法取出最小值。')
      return frames
    }
    const tree = x[best]!
    show(1, '只扫描各树根，找到最小值 ' + tree.value + '。', best, tree)
    removed = String(tree.value)
    x[best] = undefined
    y = tree.children.slice()
    show(1, '移除该根，按阶放好它的孩子，作为待并队列 B。')
  } else {
    show(1, '每棵树根下标注所属队列与阶数，从 0 阶向上处理。')
  }
  for (let i = 0; i < Math.max(x.length, y.length) || carry; ++i) {
    const trees = [x[i], y[i], carry].filter((t): t is HeapNode => !!t)
    show(5, '当前有 ' + trees.length + ' 棵 ' + i + ' 阶树，按二进制加法处理。', i)
    const count = trees.length
    x[i] = undefined
    y[i] = undefined
    carry = undefined
    if (trees.length % 2 === 1) output[i] = trees.pop()
    if (trees.length === 2) carry = link(trees[0],trees[1])
    const message = [
      '本阶空缺，进入下一阶。',
      '只有一棵树，直接留在本阶。',
      '两棵同阶树相连，较小根保留，向高一阶进位。',
      '三棵同阶树并存，留下原进位树，另外两棵继续进位。'
    ]
    show(carry ? 11 : output[i] ? 10 : 9, message[count], i)
  }
  const size = a.length+b.length-(pop ? 1 : 0)
  show(13, '共 ' + size + ' 个元素，二进制为 ' + size.toString(2) + '。每个 1 对应一棵树。')
  return frames
}

export const binomial: Lesson = {
  name: '二项队列',
  cases: { '三树同阶': '4 8 2 | 1 7 6', '连续进位': '9 7 2 8 6 5 3 | 1', '异阶共存': '2 5 9 4 | 1 7 8',
    '删除最小值': '4 1 6 8 3 9 5 | pop', '相等关键字': '2 2 2 | 2 2', '单树删除': '5 | pop', '空队': '|' },
  hint: '输入 A | B，两队共最多 16 个元素。右侧单个值演示插入，写 pop 演示删除最小值。B0、B1、B2 表示树的阶数。',
  variants: [{
    title: '按阶归并', prompt: 'Q 是按阶存放根指针的数组。合并两个不共享结点的最小二项队列。take 取走指定阶的树，link 连接同阶树。',
    code: `Q meld(Q& a, Q& b) {
  Q out;
  Node* carry = nullptr;
  for (int i=0; i<a.size() || i<b.size() || carry; ++i) {
    Node* t[3];
    int n = 0;
    for (Node* p : {take(a,i), take(b,i), carry})
      if (p) t[n++] = p;
    carry = nullptr;
    out.push_back(n % 2 ? t[--n] : nullptr);
    if (n == 2) carry = link(t[0], t[1]);
  }
  return out;
}`,
    tips: [[4, '最后一次进位也要处理', '7 个元素再插入 1 个会形成 B3，即使原来都没有第 3 阶，也要继续循环。'],
      [7, '同一阶至多有三个来源', 'A、B 在这一阶各至多一棵，加上低一阶的进位树。取走原来的根可以避免重复所有权。'],
      [10, '奇数留一棵，偶数留空位', '有三棵时保留最后加入的进位树。即使这一阶为空也要写 nullptr，维持下标和阶数的一一对应。'],
      [11, '余下两棵合成高一阶', '只比较两棵同阶树的根。较大根连同整棵子树成为较小根的新孩子。']],
    traceText: trace
  }]
}
