import type { Frame, Lesson, Dot, Edge } from './model'

export const circle: Lesson = {
  name: '循环链表', cases: { '七人报数': '1 2 3 4 5 6 7', '从 1 报到 1': '1 2 3 4', '只剩两人': '1 2', '单结点': '8', '空环': '' },
  param: ['步长 k', 3], caseTargets: { '从 1 报到 1': 1 },
  hint: '首人报 1，报到 k 的人离开，从其后继重新报 1。步长取 1 到 20。',
  variants: [{
    title: '约瑟夫问题', prompt: '给定无哨兵单循环链表的尾指针 tail。按报数顺序输出并释放全部结点，结束后 tail 为空。',
    code: `void josephus(Node*& tail, int k) {
  if (!tail || k < 1) return;
  while (tail) {
    for (int i = 1; i < k; ++i) tail = tail->next;
    Node* q = tail->next;
    visit(q);
    if (q == tail) tail = nullptr;
    else tail->next = q->next;
    delete q;
  }
}`,
    tips: [[4, '让 tail 始终指向前驱', 'tail 的后继报 1。移动 k−1 次后，后继正好报 k。'],
      [7, '单结点自环要单独断开', '此时 q 与 tail 是同一个地址，若仅绕过 q，释放后仍会留下悬空指针。'],
      [8, '删除后停在原前驱', '新后继就是下轮报 1 的人。再移动一次会漏掉这个人。']],
    trace(a, k) {
      if (k < 1 || k > 20) throw Error('步长 k 取 1 到 20 的整数。')
      const frames: Frame[] = []
      const next = a.map((_, i) => (i + 1) % a.length)
      const alive = new Set(a.keys())
      const output: number[] = []
      let tail = a.length - 1
      const radius = Math.max(88, a.length * 15)
      const center = radius + 70
      function show(line: number, message: string, count = 0) {
        const edges: Edge[] = []
        const dots: Dot[] = Array.from(alive, (id, slot) => {
          const angle = Math.PI * 2 * slot / alive.size
          const x = center + radius * Math.sin(angle)
          const y = alive.size === 1 ? center : center - radius * Math.cos(angle)
          edges.push({ from: id, to: next[id], lane: 'ring', arrow: true, hot: id === tail })
          return { id, x, y, label: String(a[id]), tone: id === next[tail] ? 'gold' : id === tail ? 'blue' : undefined }
        })
        frames.push({ dots, edges, round: true, width: center * 2, height: center * 2, line, message,
          rows: [['前驱 tail', tail < 0 ? '∅' : String(a[tail])],
            ['当前报数', count ? a[next[tail]] + ' 报 ' + count : '—'],
            ['出列顺序', output.join('  ') || '—']] })
      }
      show(2, tail < 0 ? '空环直接返回。' : '绿色箭头从前驱指向当前报数者。')
      while (tail >= 0) {
        show(3, '从当前后继报 1。', 1)
        for (let i = 1; i < k; i++) {
          tail = next[tail]
          show(4, '前驱沿环前进一步。', i + 1)
        }
        const q = next[tail]
        output.push(a[q])
        show(6, '报到 ' + k + '，输出 ' + a[q] + '。', k)
        if (q === tail) tail = -1
        else next[tail] = next[q]
        alive.delete(q)
        show(tail < 0 ? 7 : 8, tail < 0 ? '释放最后一个结点，环已空。' : '绕过并释放该结点，后继成为新起点。')
      }
      return frames
    }
  }]
}
