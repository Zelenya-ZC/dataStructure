import type { Lesson, Frame, Variant } from './model'
import { drawForest, fromLevel, parseLevel, treeCases, treeHint } from './forest'

function traversal(order: number, recursive: boolean): Variant {
  const name = ['前序', '中序', '后序'][order]
  const actions = ['walk(p->left);', 'walk(p->right);']
  actions.splice(order, 0, 'visit(p);')
  const code = recursive ? [
    'void walk(Node* p) {', '  if (!p) return;', ...actions.map(s => '  ' + s), '}'
  ] : [
    'void walk(Node* root) {', '  if (!root) return;', '  std::stack<std::pair<Node*, int>> s;',
    '  s.push({root, 0});', '  while (!s.empty()) {', '    auto [p, phase] = s.top();', '    s.pop();',
    '    if (phase == ' + order + ') visit(p);', '    if (phase == 2) continue;',
    '    s.push({p, phase + 1});', '    Node* q = phase == 0 ? p->left : p->right;',
    '    if (q) s.push({q, 0});', '  }', '}'
  ]
  return {
    title: name + (recursive ? ' · 递归' : ' · 栈'),
    prompt: '实现' + name + '遍历，使用' + (recursive ? '递归' : '显式栈') + '。结点含 left、right，visit 输出当前结点。',
    code: code.join('\n'),
    tips: recursive ? [[2, '空树是递归出口', '子树缺失时直接返回，父调用从下一条语句继续。'],
      [3 + order, '只移动 visit', '前序在两棵子树之前，中序在两者之间，后序在两者之后。左右子树的相对顺序固定。']]
      : [[3, '栈帧同时记录进度', '0 表示刚到达，1 表示左子树已结束，2 表示右子树也已结束。'],
        [6, '复制栈顶再弹出', '使用 C++17 结构化绑定按值取出，不能在 pop 后继续使用原栈顶的引用。'],
        [8, '访问时机决定次序', '只在阶段 ' + order + ' 输出一次。其余阶段只改变控制流程。'],
        [10, '先压入返回位置', '先放父结点下一阶段，再放孩子，孩子才会先执行。']],
    parse: parseLevel,
    trace(input) {
      const { nodes, values: a, children } = fromLevel(input)
      const frames: Frame[] = []
      const output: number[] = []
      const stack: [number, number][] = []
      function show(line: number, message: string, cur = -1) {
        frames.push({ ...drawForest(nodes.slice(0, 1), ({ id }) => ({
            tone: id === cur ? 'blue' : output.includes(id) ? 'green' : undefined
          })),
          line, message, rows: [[recursive ? '调用栈' : '显式栈', stack.map(([i, p]) => a[i] + (recursive ? '' : '·' + p)).join('   ') || '空'],
            ['输出', output.map(i => a[i]).join('  ') || '—']] })
      }
      show(2, '从根开始。蓝色表示当前结点，绿色表示已输出。')
      function walk(i: number) {
        if (i >= a.length) return
        stack.push([i, 0])
        show(2, '进入以 ' + a[i] + ' 为根的子树。', i)
        actions.forEach((action, index) => {
          if (action === 'visit(p);') {
            output.push(i)
            show(index + 3, '输出 ' + a[i] + '。', i)
          } else {
            const left = action.includes('left')
            const child = children[i][left ? 0 : 1]
            show(index + 3, (left ? '左' : '右') + (child < a.length ? '子树递归。' : '子树为空，立即返回。'), i)
            walk(child)
          }
        })
        stack.pop()
        show(6, '当前调用结束，返回上一层。')
      }
      if (recursive) walk(0)
      else if (a.length) {
        stack.push([0, 0])
        show(4, '根结点以阶段 0 入栈。栈顶在右。', 0)
        while (stack.length) {
          const [i, p] = stack.pop()!
          show(7, '取出 ' + a[i] + '，进入阶段 ' + p + '。', i)
          if (p === order) {
            output.push(i)
            show(8, '到达访问时机，输出 ' + a[i] + '。', i)
          }
          if (p === 2) continue
          stack.push([i, p + 1])
          show(10, '保存回来后要执行的阶段。', i)
          const child = children[i][p]
          if (child < a.length) stack.push([child, 0])
          show(12, child < a.length ? '子结点压到栈顶。' : '孩子为空，跳过。', i)
        }
      }
      show(2, '遍历完成，每个结点恰好输出一次。')
      return frames
    }
  }
}

export const tree: Lesson = {
  name: '二叉树遍历',
  cases: treeCases,
  hint: treeHint,
  variants: [0, 1, 2].flatMap(i => [traversal(i, true), traversal(i, false)]).concat({
    title: '层序', prompt: '用队列实现逐层访问，左右孩子依次入队。',
    code: `void level(Node* root) {
  if (!root) return;
  std::queue<Node*> q;
  q.push(root);
  while (!q.empty()) {
    Node* p = q.front(); q.pop();
    visit(p);
    if (p->left) q.push(p->left);
    if (p->right) q.push(p->right);
  }
}`,
    tips: [[2, '空树不入队', '队列中只保留待访问的有效结点。'], [6, '先取值再出队', '标准库 pop 没有返回值。'], [8, '先左后右', '队列先进先出，同一层按入队顺序输出。']],
    parse: parseLevel,
    trace(input) {
      const { nodes, values: a, children } = fromLevel(input)
      const q = a.length ? [0] : []
      const frames: Frame[] = []
      const output: number[] = []
      function show(line: number, message: string, cur = -1) {
        frames.push({ ...drawForest(nodes.slice(0, 1), ({ id }) => ({
            tone: id === cur ? 'blue' : output.includes(id) ? 'green' : q.includes(id) ? 'purple' : undefined
          })),
          line, message, rows: [['队列', q.map(i => a[i]).join('  ') || '空'], ['输出', output.join('  ') || '—']] })
      }
      show(4, '队首在左，队尾在右。')
      while (q.length) {
        const i = q.shift()!
        output.push(a[i])
        show(7, '取队首并访问。', i)
        for (const c of children[i]) if (c < a.length) {
          q.push(c)
          show(c === children[i][0] ? 8 : 9, '孩子从队尾进入。', c)
        }
      }
      show(5, '队列为空，遍历结束。')
      return frames
    }
  })
}
