import { drawForest, type Branch } from './forest'
import type { Frame, Lesson } from './model'

export const siblings: Lesson = {
  name: '树与森林转换',
  cases: { '两棵树': '-1 0 0 0 1 1 2 -1 7', '四个孩子': '-1 0 0 0 0', '单支树': '-1 0 1 2', '全是树根': '-1 -1 -1', '空森林': '' },
  hint: '输入双亲数组。下标从 0 开始，−1 表示树根，其他数字必须小于当前下标。同一双亲的孩子按输入顺序排列。',
  variants: [{
    title: '左孩子右兄弟', prompt: '给定双亲先于孩子出现的有序森林。parent[i] 为 −1 表示根。用左右孩子下标建立孩子兄弟表示，返回第一棵树的根下标。',
    code: `int convert(const vector<int>& parent,
            vector<int>& left, vector<int>& right) {
  int n = parent.size(), root = -1;
  left.assign(n, -1); right.assign(n, -1);
  vector<int> last(n+1, -1);
  for (int i=0; i<n; ++i) {
    int p = parent[i], group = p+1;
    if (last[group] != -1)
      right[last[group]] = i;
    else if (p == -1) root = i;
    else left[p] = i;
    last[group] = i;
  }
  return root;
}`,
    tips: [[7, '把所有树根看成一组兄弟', '用 p+1 做组号，根组正好使用下标 0，避免访问 last[−1]。'],
      [9, '后续孩子接到前一个兄弟右边', '右边表示同一层的下一个兄弟，双亲没有变化。'],
      [11, '只有长子占双亲的左边', '同一结点再有孩子时，应沿右兄弟链扩展。'],
      [12, '更新每组的末结点', '直接找到上一个兄弟，每条链接只需常数时间。']],
    trace(parent) {
      if (parent.some((p,i) => p < -1 || p >= i)) throw Error('结点 i 的双亲应为 −1 或比 i 小的非负下标。')
      const nodes: Branch[] = parent.map((_,id) => ({id,label:String(id)}))
      const groups = new Map<number,number>()
      const frames: Frame[] = []
      const left = parent.map(() => -1), right = parent.map(() => -1)
      function show(line: number, message: string, cur = -1, from = -1) {
        const roots = cur === -1 && !groups.size ? [] : nodes.slice(0,1)
        const scene = drawForest(roots, n => ({
          tone: n.id === cur ? 'blue' : n.id === from ? 'gold' : undefined
        }))
        for (const edge of scene.edges) edge.label = left[edge.from] === edge.to ? '孩' : '弟'
        function row(a: number[]) { return a.map(v => v < 0 ? '·' : String(v)).join('  ') || '空' }
        frames.push({ ...scene, line, message, rows: [
          ['结点编号', row(nodes.map(n => n.id))], ['原双亲', row(parent)],
          ['第一孩子', row(left)], ['下一兄弟', row(right)]
        ] })
      }
      show(5, '每个双亲各有一条孩子链，先处理根组。点表示没有对应结点。')
      parent.forEach((p,i) => {
        const last = groups.get(p)
        if (last !== undefined) {
          nodes[last].right = nodes[i]
          right[last] = i
          show(9, '结点 ' + i + ' 是 ' + last + ' 的下一兄弟，接到右边。', i, last)
        } else if (p === -1) {
          show(10, '结点 ' + i + ' 是第一棵树的根。', i)
        } else {
          nodes[p].left = nodes[i]
          left[p] = i
          show(11, '结点 ' + i + ' 是 ' + p + ' 的第一个孩子，接到左边。', i, p)
        }
        groups.set(p,i)
      })
      show(14, nodes.length ? '从根沿右链可读出森林中每棵树的根。' : '空森林对应空二叉树。')
      return frames
    }
  }]
}
