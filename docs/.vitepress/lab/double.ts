import type { Dot, Edge, Frame, Lesson, Variant } from './model'

function rewire(insert: boolean): Variant['trace'] {
  return (a, pos, value) => {
    const labels = ['H', ...a.map(String), 'T']
    const tail = labels.length - 1
    const prev = labels.map((_, i) => i - 1)
    const next = labels.map((_, i) => i + 1)
    const order = labels.map((_, i) => i)
    const frames: Frame[] = []
    const p = pos + 1
    const s = labels.length
    function show(line: number, message: string, source = -1, field = '') {
      const edges: Edge[] = []
      const dots: Dot[] = order.map((id, slot) => {
        if (next[id] !== undefined && id !== tail) {
          edges.push({ from: id, to: next[id], arrow: true, lane: 'next', hot: id === source && field === 'next' })
        }
        if (prev[id] >= 0) edges.push({ from: id, to: prev[id], arrow: true, lane: 'prev', hot: id === source && field === 'prev' })
        return { id, label: labels[id], x: 45 + slot * 100, y: 95,
          note: id === s ? 's' : id === p ? 'p' : '',
          tone: id === s ? 'purple' : id === p ? 'gold' : undefined }
      })
      const links = order.map(id => labels[id] + (id === p ? '(p)' : id === s ? '(s)' : ''))
      frames.push({ dots, edges, height: 190, width: order.length * 100, line, message,
        rows: [['图中位置', links.join('   ')], ['箭头', '实线 next 向右，虚线 prev 向左']] })
    }
    if (pos < 0 || p > tail || (!insert && p === tail)) {
      show(1, '此下标无效。插入允许指向尾哨兵，删除只能选数据结点。')
      return frames
    }
    show(1, '已定位 p。H、T 分别是永久的头哨兵与尾哨兵。')
    if (insert) {
      labels.push(String(value))
      order.splice(p, 0, s)
      show(2, '创建 s，前驱与后继仍直接相连。')
      prev[s] = prev[p]
      show(3, 's 的前驱取原来的 p->prev。', s, 'prev')
      next[s] = p
      show(4, 's 的后继指向 p。', s, 'next')
      next[prev[s]] = s
      show(5, '让左邻的 next 指向 s。', prev[s], 'next')
      prev[p] = s
      show(6, '让 p 的 prev 指向 s，两个方向都已连好。', p, 'prev')
    } else {
      next[prev[p]] = next[p]
      show(2, '前驱的 next 绕过 p，此时反向链仍经过 p。', prev[p], 'next')
      prev[next[p]] = prev[p]
      show(3, '后继的 prev 也绕过 p。', next[p], 'prev')
      order.splice(p, 1)
      show(4, '释放 p。其余结点的地址保持不变。')
    }
    return frames
  }
}

export const double: Lesson = {
  name: '双链表', param: ['下标 p', 1],
  cases: { '中间': '4 6 8', '表首': '1 2 3', '唯一结点': '7', '空表': '' },
  caseTargets: { '表首': 0, '唯一结点': 0, '空表': 0 },
  hint: '输入数据结点，从 0 编号。按下标先定位指针 p，推演从定位完成后开始。',
  variants: [{
    title: '在 p 前插入', valueLabel: '新值 x', prompt: '双哨兵链表中，p 指向数据结点或尾哨兵 T。Node 依次含 data、prev、next。',
    code: `void insertBefore(Node* p, int x) {
  Node* s = new Node{x, nullptr, nullptr};
  s->prev = p->prev;
  s->next = p;
  s->prev->next = s;
  p->prev = s;
}`,
    tips: [[3, '先保存原左邻', '若提前改 p->prev，再从它取左邻就会读到 s 自己。'],
      [4, '让新结点先认识两侧', '新结点的两条出边都准备好，再修改原链。'],
      [5, '检查两对互逆关系', '左邻向右、右邻向左都应到达 s。空表时两侧分别是 H 和 T。']],
    trace: rewire(true)
  }, {
    title: '删除 p', prompt: '给定有效数据结点 p，删除并释放它。两端各有一个哨兵。',
    code: `void erase(Node* p) {
  p->prev->next = p->next;
  p->next->prev = p->prev;
  delete p;
}`,
    tips: [[2, '先接通向右的边', 'p 的两个指针仍可访问，无须额外寻找前驱。'],
      [3, '再接通向左的边', '漏掉这一步，正向遍历仍可能看起来正确。'],
      [4, '最后释放结点', '左右邻居都不再依赖 p 才能释放。哨兵不能作为删除目标。']],
    trace: rewire(false)
  }]
}
