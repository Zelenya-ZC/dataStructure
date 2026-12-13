import type { Dot, Edge, Tone } from './model'

export type Branch = { id: number, label: string, left?: Branch, right?: Branch }
type Style = { tone?: Tone, note?: string }

// 中序排名决定横坐标，单孩子的方向也能保留。
export function drawForest(roots: Branch[], style: (node: Branch) => Style, bits = false) {
  const dots: Dot[] = []
  const edges: Edge[] = []
  let depth = 0
  function place(node: Branch, level: number) {
    depth = Math.max(depth, level)
    if (node.left) {
      edges.push({ from: node.id, to: node.left.id, label: bits ? '0' : undefined })
      place(node.left, level + 1)
    }
    dots.push({ id: node.id, label: node.label, x: 38 + dots.length * 58,
      y: 37 + level * 86, ...style(node) })
    if (node.right) {
      edges.push({ from: node.id, to: node.right.id, label: bits ? '1' : undefined })
      place(node.right, level + 1)
    }
  }
  roots.forEach(root => place(root, 0))
  return { dots, edges, round: true, width: Math.max(76, 58*dots.length+18), height: 88 + 86*depth }
}

export const treeCases = {
  '七结点': '4 2 6 1 3 5 7', '缺右孩子': '8 3 6 2', '稀疏树': '5 # 7 4 9 # 6',
  '右单支': '1 # 2 # 3 # 4', '重复值': '5 2 2 # 5', '单结点': '1', '空树': ''
}
export const treeHint = '层序输入，# 占一个空孩子位置。只为非空结点依次填写左右孩子，末尾空位可省略。最多 12 个结点。'

export function parseLevel(raw: string) {
  const parts = raw.trim().split(/[\s,，]+/).filter(Boolean)
  if (parts.length > 25 || parts.some(t => !/^(#|-?\d{1,2})$/.test(t))) {
    throw Error('请用空格分开 −99 至 99 的整数或 #，最多 12 个结点。')
  }
  return parts.map(Number)
}

export function fromLevel(parts: number[]) {
  const nodes: Branch[] = []
  function make(value: number) {
    const node: Branch = { id: nodes.length, label: String(value) }
    nodes.push(node)
    return node
  }
  if (parts.length && Number.isFinite(parts[0])) make(parts[0])
  let parent = 0
  for (let i = 1; i < parts.length; i++) {
    if (!nodes[parent]) throw Error('已没有可接孩子的结点，请检查多余的输入。')
    if (Number.isFinite(parts[i])) {
      const node = make(parts[i])
      if (i % 2) nodes[parent].left = node
      else nodes[parent].right = node
    }
    if (!(i % 2)) parent++
  }
  if (nodes.length > 12) throw Error('最多输入 12 个非空结点。')
  const values = nodes.map(n => Number(n.label))
  const children = nodes.map(n => [n.left?.id ?? nodes.length, n.right?.id ?? nodes.length])
  return { nodes, values, children }
}
