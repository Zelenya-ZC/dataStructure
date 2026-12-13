import type { Dot, Edge, Tone } from './model'

export type HeapNode = { id: number, value: number, children: HeapNode[] }
type Decoration = { tone?: Tone, note?: string }

// 由实际叶子数分配宽度，最后一层不满时也为每棵子树保留独立的水平区间。
export function drawHeaps(roots: HeapNode[], decorate: (node: HeapNode) => Decoration) {
  const dots: Dot[] = []
  const edges: Edge[] = []
  let leaves = 0, depth = 0
  function place(node: HeapNode, level: number): number {
    depth = Math.max(depth, level)
    const dot: Dot = { id: node.id, label: String(node.value), x: 0, y: 35+level*86, ...decorate(node) }
    dots.push(dot)
    if (!node.children.length) {
      dot.x = 38 + leaves * 72
      leaves++
    } else {
      const positions = node.children.map(child => {
        edges.push({ from: node.id, to: child.id })
        return place(child, level+1)
      })
      dot.x = (positions[0] + positions[positions.length-1]) / 2
    }
    return dot.x
  }
  for (const root of roots) place(root, 0)
  return { dots, edges, width: Math.max(80, leaves*72+4), height: 87+depth*86, round: true }
}

export function parseMeld(raw: string) {
  const parts = raw.split('|')
  if (parts.length !== 2) throw Error('请用 | 分隔两组整数。右侧写 pop 可删除左堆的最小值。')
  const pop = parts[1].trim().toLowerCase() === 'pop'
  function numbers(text: string) {
    const tokens = text.trim().split(/[\s,，]+/).filter(Boolean)
    if (tokens.some(t => !/^-?\d{1,2}$/.test(t))) throw Error('请输入 −99 到 99 之间的整数。')
    return tokens.map(Number)
  }
  const a = numbers(parts[0]), b = pop ? [] : numbers(parts[1])
  if (a.length + b.length > 16) throw Error('两组输入合计最多 16 个元素。')
  return { a, b, pop }
}
