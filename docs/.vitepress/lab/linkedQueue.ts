import type { Lesson, Dot, Edge, Frame } from './model'

export const linkedQueue: Lesson = {
  name: '链式队列', cases: { '交替操作': '4 7 0 0 5', '连续出队': '1 0 0', '单元素': '8 0', '空队': '' },
  hint: '非零整数表示入队，0 表示出队。F 是队首，R 是队尾。图中 ∅ 表示空指针。',
  variants: [{
    title: '入队与出队', prompt: '用无头结点的单链表实现队列。Node 包含 data、next。操作失败返回 false。',
    code: `struct Queue {
  Node *F = nullptr, *R = nullptr;
  void push(int x) {
    Node* s = new Node{x, nullptr};
    if (R) R->next = s;
    else F = s;
    R = s;
  }
  bool pop(int& x) {
    if (!F) return false;
    Node* q = F;
    x = q->data;
    F = q->next;
    if (!F) R = nullptr;
    delete q;
    return true;
  }
};`,
    tips: [[5, '先接旧尾，再改尾指针', '若先改 R，R->next = s 会形成自环。'],
      [6, '空队首次入队要补队首', '此时 F 和 R 最终指向同一结点。'],
      [13, '移动队首前保存旧地址', '先取值再释放，保证能返回原队首数据。'],
      [14, '最后一个元素离开时清空 R', '否则下一次入队可能写入已经释放的地址。']],
    trace(ops) {
      const frames: Frame[] = []
      const queue: number[] = []
      const out: number[] = []
      let front = -1, rear = -1, pending = -1, detached = -1
      function show(line: number, message: string) {
        const edges: Edge[] = []
        const order = queue.slice()
        if (pending !== -1) order.push(pending)
        order.push(-1)
        const dots: Dot[] = order.map((id, slot) => {
          const tags = [id === front ? 'F' : '', id === rear ? 'R' : '',
            id !== -1 && id === pending ? 's' : '', id !== -1 && id === detached ? 'q' : ''].filter(Boolean)
          if (id !== -1) {
            edges.push({ from: id, to: queue[slot + 1] ?? -1, arrow: true })
          }
          return { id, label: id === -1 ? '∅' : String(ops[id]),
            x: 44 + slot * 98, y: 110, note: tags.join(' · '),
            tone: id === -1 ? undefined : id === detached || id === pending ? 'purple' : tags.length ? 'blue' : undefined }
        })
        frames.push({ line, message, dots, edges, width: Math.max(110, order.length * 98), height: 180,
          rows: [['已出队', out.join('  ') || '—'], ['指针', 'F → ' + (ops[front] ?? '∅') + '    R → ' + (ops[rear] ?? '∅')]] })
      }
      show(2, '初始化时两个指针均为空。')
      ops.forEach((op, id) => {
        if (op !== 0) {
          pending = id
          show(4, '创建新结点，next 初始化为空。')
          queue.push(id)
          pending = -1
          if (rear === -1) {
            front = id
            show(6, '首次入队，F 接住新结点。')
          } else show(5, '将新结点接到旧队尾。')
          rear = id
          show(7, '更新 R，入队完成。')
        } else if (front === -1) show(10, '队列为空，出队失败。')
        else {
          detached = front
          out.push(ops[front])
          show(12, '保存旧队首地址 q，读取数据。')
          front = queue[1] ?? -1
          show(13, 'F 移至后继。')
          if (front === -1) {
            rear = -1
            show(14, '队列已空，释放前同步清空 R。')
          }
          queue.shift()
          detached = -1
          show(15, '释放旧队首。')
        }
      })
      return frames
    }
  }]
}

export const service: Lesson = {
  name: '单窗口排队', cases: { '集中到达': '0 1 1 4 10', '同时到达': '0 0 0', '恰好衔接': '0 3 6', '空队': '' },
  param: ['服务时长', 3], hint: '按非降序输入顾客到达时刻，范围 0 至 99。相同时刻按输入顺序服务。',
  variants: [{
    title: '先到先服务', prompt: '队列 q 存储按时间排序的到达时刻。单窗口服务每人耗时 d，计算总等待时间。',
    code: `long long waiting(std::queue<int> q, int d) {
  long long freeAt = 0, total = 0;
  while (!q.empty()) {
    int t = q.front(); q.pop();
    long long start = std::max<long long>(freeAt, t);
    total += start - t;
    freeAt = start + d;
  }
  return total;
}`,
    tips: [[4, '按到达顺序取人', '队列中含尚未处理的全部预约，可能有人尚未到场。'],
      [5, '窗口和顾客都就绪才能开始', '服务开始时刻取两者较晚值。空闲时间不计入等待。'],
      [6, '等待止于服务开始', '离开时刻减到达时刻还包含服务时长。']],
    trace(a, d) {
      if (d < 1 || a.some((t,i) => t < 0 || (i > 0 && t < a[i-1]))) throw Error('到达时刻须非负且非降序，服务时长须为正整数。')
      const frames: Frame[] = []
      let free = 0, total = 0
      function show(line: number, message: string, current: number) {
        const dots: Dot[] = a.map((t,i) => ({ id: i, label: String(t), note: '顾客 ' + (i+1),
          x: 45+i*76, y: 56, tone: i === current ? 'blue' : i < current ? 'green' : undefined }))
        frames.push({ line, message, dots, rows: [['窗口空闲于', String(free)], ['累计等待', String(total)]] })
      }
      show(2, '按先到先服务顺序处理，每格是到达时刻。', -1)
      a.forEach((t, i) => {
        const start = Math.max(free, t)
        show(5, '顾客 ' + (i+1) + ' 在 ' + t + ' 到达，服务从 ' + start + ' 开始。', i)
        total += start - t
        free = start + d
        show(7, '本次等待 ' + (start-t) + '，服务结束于 ' + free + '。', i)
      })
      show(9, a.length ? '平均等待时间为 ' + (total/a.length).toFixed(2) + '。' : '没有顾客，总等待时间为 0。', a.length)
      return frames
    }
  }]
}
