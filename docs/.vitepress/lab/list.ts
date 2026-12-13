import type { Lesson, Frame, Dot, Edge } from './model'

function listTrace(mode: 'reverse' | 'insert' | 'remove') {
  return (values: number[], target: number) => {
    const frames: Frame[] = []
    const nodes = ['H', ...values.map(String), '∅']
    const nil = nodes.length - 1
    const next = nodes.map((_, i) => i + 1)
    let removed = -1
    let detached = -1
    function show(line: number, message: string, vars: Record<string, number>, active = -1) {
      const edges: Edge[] = []
      const dots: Dot[] = []
      nodes.forEach((label, id) => {
        if (id === removed) return
        const tags = Object.keys(vars).filter(key => vars[key] === id)
        const floating = id === detached
        dots.push({ id, label, x: id === nil + 1 ? 135 : 45 + id * 86,
          y: floating ? 45 : 154, note: tags.join(' · ') || (id === 0 ? '头结点' : ''),
          tone: floating ? 'purple' : tags.length ? 'blue' : id !== nil && active === id ? 'green' : undefined })
        if (id !== nil && next[id] !== undefined) edges.push({ from: id, to: next[id], arrow: true, hot: active === id })
      })
      frames.push({ dots, edges, line, message, height: 220, width: Math.max(280, nil * 86 + 95),
        rows: [['指针', Object.entries(vars).map(([key, id]) => key + ' → ' + nodes[id]).join('    ') || 'H 为哨兵，∅ 为空指针']] })
    }
    show(1, 'H 是固定的头结点，数据从 H 的后继开始。', {})
    if (mode === 'insert') {
      const s = nil + 1
      nodes.push(String(target))
      detached = s
      show(2, '创建新结点，暂时独立于链表。', { s })
      next[s] = next[0]
      show(3, '新结点先接住原来的首结点。空表时接住空指针。', { s }, s)
      next[0] = s
      show(4, '再让头结点指向新结点，沿箭头即可读出新顺序。', { s }, 0)
    } else if (mode === 'remove') {
      let p = 0
      while (next[p] !== nil && Number(nodes[next[p]]) !== target) {
        show(3, '后继不匹配，前驱向右移动。', { p, q: next[p] })
        p = next[p]
      }
      if (next[p] === nil) show(4, '已到链尾，没有找到目标，返回 false。', { p })
      else {
        const q = next[p]
        show(5, '找到第一个匹配结点，保存它的地址。', { p, q })
        detached = q
        next[p] = next[q]
        show(6, '绕过 q，前驱接到 q 的后继。', { p, q }, p)
        removed = q
        show(7, '释放 q，后续不再访问它。', { p })
      }
    } else {
      let prev = nil
      let cur = next[0]
      show(2, 'prev 指向已逆置部分，cur 指向尚未处理的部分。', { prev, cur })
      while (cur !== nil) {
        const rest = next[cur]
        show(4, '先保存后继，确保剩余链表可达。', { prev, cur, rest })
        next[cur] = prev
        show(5, '反转当前结点的出边。', { prev, cur, rest }, cur)
        prev = cur
        cur = rest
        show(6, '已逆置部分增长一个结点，继续处理 rest。', { prev, cur })
      }
      next[0] = prev
      show(8, '头结点接到新表首。从 H 沿箭头读取结果。', { prev, cur }, 0)
    }
    return frames
  }
}

export const list: Lesson = {
  name: '单链表', cases: { '一般': '8 3 6 1', '重复值': '3 5 3', '单结点': '3', '空表': '' },
  param: ['插入或删除的值', 3],
  variants: [{
    title: '原地逆置', prompt: '给定哨兵 H，逆置其后的所有数据结点。保持每个结点的地址和数据不变。',
    code: `void reverse(Node* H) {
  Node *prev = nullptr, *cur = H->next;
  while (cur) {
    Node* rest = cur->next;
    cur->next = prev;
    prev = cur; cur = rest;
  }
  H->next = prev;
}`,
    tips: [[2, '把链表分成两段', 'prev 是逆置段的首结点。初始为空，第一次翻边会把原表首变成尾结点。'],
      [4, '覆盖之前先保存', 'cur 只有一条出边，直接翻转会丢失剩余链。'],
      [5, '每次只反转一条边', '当前结点接到已逆置段的前面。'],
      [8, '最后更新入口', '循环结束时 cur 为空，新的首结点保存在 prev 中。']],
    trace: listTrace('reverse')
  }, {
    title: '头插', prompt: '在带哨兵的链表首部插入 x。Node 依次含 int data 和 Node* next。',
    code: `void prepend(Node* H, int x) {
  Node* s = new Node{x, nullptr};
  s->next = H->next;
  H->next = s;
}`,
    tips: [[3, '先保住旧入口', '在修改 H 之前，让 s 指向原表首。'], [4, '再提交新入口', '若交换两句，s 会指向自身。空表也能用同一写法。']],
    trace: listTrace('insert')
  }, {
    title: '删除首个匹配', prompt: '从带哨兵链表删除第一个值为 x 的结点，并返回是否成功。',
    code: `bool erase(Node* H, int x) {
  Node* p = H;
  while (p->next && p->next->data != x) p = p->next;
  if (!p->next) return false;
  Node* q = p->next;
  p->next = q->next;
  delete q;
  return true;
}`,
    tips: [[3, '停在目标前面', '先检查后继是否存在，再读数据。哨兵使删除表首也有前驱。'],
      [6, '先断链，再释放', '释放后读取 q 的成员会产生未定义行为。'],
      [7, '删除全部时保留前驱', '删除成功后继续检查新的 p->next，避免跳过连续相等的结点。']],
    trace: listTrace('remove')
  }]
}
