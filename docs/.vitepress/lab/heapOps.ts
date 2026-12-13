import type { Frame, Lesson, Variant } from './model'
import { drawHeaps, type HeapNode } from './heapLayout'

type Operation = 'push' | 'pop' | 'build'
type Entry = { id: number, value: number }

function heapTrace(op: Operation, multi: boolean, min: boolean): Variant['trace'] {
  return (input, arity, x = 9) => {
    const d = multi ? arity : 2
    if (!Number.isInteger(d) || d < 2 || d > 6) throw Error('分支数 d 取 2 到 6 的整数。')
    const a: Entry[] = input.map((value,id) => ({ value, id }))
    const frames: Frame[] = []
    let comparisons = 0
    let removed: number | undefined
    function better(i: number, j: number) {
      comparisons++
      return min ? a[i].value < a[j].value : a[i].value > a[j].value
    }
    function show(line: number, message: string, cur = -1, other = -1, done = false) {
      const nodes: HeapNode[] = a.map(e => ({ ...e, children: [] }))
      for (let i = 1; i < nodes.length; ++i) nodes[Math.floor((i-1)/d)].children.push(nodes[i])
      const scene = drawHeaps(nodes.slice(0,1), node => {
        const i = nodes.indexOf(node)
        return { note: String(i), tone: done ? 'green' : i === cur ? 'blue' : i === other ? 'gold' : undefined }
      })
      const rows: [string,string][] = [
        ['层序数组', a.map(e=>e.value).join('   ') || '空'],
        ['关键字比较', String(comparisons)]
      ]
      if (removed !== undefined) rows.push(['出队元素', String(removed)])
      frames.push({ ...scene, line, message, rows })
    }
    function down(i: number, visible: boolean) {
      const base = op === 'build' ? 5 : 7
      while (d*i+1 < a.length) {
        const first = d*i+1
        let best = first
        if (visible) show(base+1, '第一个孩子在下标 ' + first + '，先把它当作候选。', i, best)
        for (let j = first+1; j < Math.min(first+d, a.length); j++) {
          const wins = better(j, best)
          if (visible) show(base+3, '比较下标 ' + j + ' 和 ' + best + '，保留下标 ' + (wins ? j : best) + '。', j, best)
          if (wins) best = j
        }
        const swap = better(best, i)
        if (visible) show(base+4, swap ? '候选孩子优先级更高，需要交换。' : '父结点已经满足堆序，结束这条路径。', i, best)
        if (!swap) break
        ;[a[i],a[best]] = [a[best],a[i]]
        i = best
        if (visible) show(base+5, '沿交换路径向下检查。', i)
      }
    }
    if (op === 'build') show(1, '从最后一个非叶结点开始，按下标递减调整。')
    for (let i = Math.floor((a.length-2)/d); i >= 0; --i) {
      if (op === 'build') show(3, '本轮以 ' + a[i].value + ' 为子树根。', i)
      down(i, op === 'build')
    }
    if (op === 'build') {
      show(13, '建堆结束。每个父结点都不小于它的孩子。', -1,-1,true)
      return frames
    }
    comparisons = 0
    show(1, '已将输入预建为' + (min ? '小根堆' : '大根堆') + '，比较计数从本次操作开始。')
    if (op === 'push') {
      let i = a.length
      a.push({ value: x, id: i })
      show(2, '把新元素 ' + x + ' 追加到数组末尾。', i)
      while (i > 0) {
        const p = Math.floor((i-1)/d)
        const swap = better(i,p)
        show(6, swap ? '新元素应排在父结点上方。' : '优先级没有超过父结点，在这里停止。', i,p)
        if (!swap) break
        ;[a[p],a[i]] = [a[i],a[p]]
        i = p
        show(7, '交换后沿父链继续上浮。', i)
      }
      show(9, '插入结束，堆顶为 ' + a[0].value + '。', -1,-1,true)
    } else if (!a.length) {
      show(2, '队列为空，返回 false。')
    } else {
      removed = a[0].value
      show(3, '先保存堆顶 ' + removed + '。', 0)
      a[0] = a[a.length-1]
      a.pop()
      show(4, a.length ? '移走末元素，用它填补根的空位。' : '唯一的元素已出队，堆为空。', 0)
      down(0,true)
      show(14, '删除结束，返回原堆顶。', -1,-1,true)
    }
    return frames
  }
}

function insertion(multi: boolean, min = false): Variant {
  const d = multi ? 'd' : '2'
  const title = min ? '小根堆插入' : '大根堆插入'
  return {
    title, valueLabel: '插入 x', prompt: '给定已经满足堆序的' + (multi ? 'd 叉' : '二叉') + '堆，执行' + title + '。下标从 0 开始。',
    code: `void push(vector<int>& a, int x${multi ? ', int d' : ''}) {
  a.push_back(x);
  int i = int(a.size()) - 1;
  while (i > 0) {
    int p = (i - 1) / ${d};
    if (a[i] ${min ? '>=' : '<='} a[p]) break;
    swap(a[i], a[p]); i = p;
  }
}`,
    tips: [[2, '先确定新叶子的位置', '追加到数组末尾能保持完全树的形状，可能违反堆序的边只有新结点到父结点这一条。'],
      [5, '到根就停止', '先检查 i > 0，再算父下标。0 起始编号要先减 1 再整除。'],
      [6, '相等时不用交换', min ? '小根堆中只有更小的值需要向上走。' : '大根堆中只有更大的值需要向上走。'],
      [7, '交换之后同步更新 i', '下一轮检查的是新元素和它的新父结点。']],
    trace: heapTrace('push',multi,min)
  }
}

function downward(build: boolean, multi: boolean, min = false): Variant {
  const d = multi ? 'd' : '2'
  const header = build ? `void build(vector<int>& a, int d) {
  int n = int(a.size());
  for (int i = n < 2 ? -1 : (n-2)/d; i >= 0; --i) {
    int p = i;` : `bool pop(vector<int>& a, int& x${multi ? ', int d' : ''}) {
  if (a.empty()) return false;
  x = a[0];
  a[0] = a.back(); a.pop_back();
  int n = int(a.size());
  int p = 0;`
  const body = `while (${d}*p+1 < n) {
  int f = ${d}*p+1, best = f;
  for (int j = f+1; j < n && j < f+${d}; ++j)
    if (a[j] ${min ? '<' : '>'} a[best]) best = j;
  if (a[p] ${min ? '<=' : '>='} a[best]) break;
  swap(a[p], a[best]); p = best;
}`
  const indent = build ? '    ' : '  '
  const first = build ? 5 : 7
  return {
    title: build ? '自底向上建堆' : min ? '删除最小值' : '删除最大值',
    prompt: build ? '把 0 起始数组自底向上调整为 d 叉大根堆。' : '删除' + (min ? '最小值' : '最大值') + '并通过 x 返回。空堆返回 false。',
    code: [header, ...body.split('\n').map(s => indent+s), build ? '  }' : '  return true;', '}'].join('\n'),
    tips: [[build ? 3 : 4, build ? '从最后一个孩子反推双亲' : '末元素补根，再缩小范围',
      build ? '最后元素下标为 n−1。n 小于 2 时没有非叶结点，单独处理，避免负数除法向零取整。' : '先保存旧根。只有一个元素时先自赋值再删除，不会访问已删除的元素。'],
      [first+3, '孩子区间同时受两端限制', '从第一个孩子 f 开始，检查到数组末尾或本组末尾为止。最后一组可能只有一个孩子。'],
      [first+4, '先选出' + (min ? '最小' : '最大') + '的孩子', '只和任意一个孩子比较会漏掉更高优先级的兄弟。候选确定后再判断是否交换。'],
      [first+5, '继续沿同一条路径下沉', '交换修好了上一层，下一处可能失序的位置是刚刚换下去的元素。']],
    trace: heapTrace(build ? 'build' : 'pop',multi,min)
  }
}

export const binaryOperations = [insertion(false), downward(false,false), insertion(false,true), downward(false,false,true)]
export const dHeap: Lesson = {
  name: 'd 叉堆', cases: { '三叉': '4 7 5 8 1 2 6 3', '二叉': '4 7 5 8 1 2 6 3', '四叉': '8 1 6 5 9 4 2',
    '全相等': '5 5 5 5', '单元素': '4', '空堆': '' },
  param: ['分支数 d', 3], caseTargets: { '二叉': 2, '四叉': 4 },
  hint: 'd 取 2 至 6。插入或删除时先自动建好大根堆。每个结点下方标出它的数组下标。',
  variants: [downward(true,true), insertion(true), downward(false,true)]
}
