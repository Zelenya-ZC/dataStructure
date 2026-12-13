import { drawForest, type Branch } from './forest'
import type { Frame, Lesson } from './model'

function huffmanTrace(weights: number[], coding: boolean) {
  if (weights.length > 8 || weights.some(w => w <= 0)) throw Error('输入最多 8 个正整数权重，每个不超过 99。')
  const frames: Frame[] = []
  const pool: Branch[] = weights.map((w,id) => ({ id, label: String(w) }))
  const symbol = (id: number) => String.fromCharCode(65 + id)
  const code = new Map<number, string>()
  let total = 0
  let nextId = pool.length
  const sort = () => pool.sort((a,b) => Number(a.label)-Number(b.label) || a.id-b.id)
  function show(line: number, message: string, active: Branch[] = [], path = '') {
    const drawing = drawForest(pool, node => {
      const leaf = node.id < weights.length
      const recorded = code.has(node.id)
      return {
        note: leaf ? symbol(node.id) : '',
        tone: active.includes(node) ? 'blue' : recorded ? 'green' : leaf ? 'purple' : undefined
      }
    }, true)
    frames.push({ ...drawing, line, message, rows: [
      coding ? ['路径', path || 'ε'] : ['待合并权重', pool.map(node=>node.label).join('  ') || '空'],
      ['累计 WPL', String(total)],
      ['编码', Array.from(code, ([id, bits]) => symbol(id) + ' = ' + bits).join('    ') || '—']
    ] })
  }
  sort()
  if (!coding) show(3, '每个符号单独成树，按权重和创建序号排序。')
  while (pool.length > 1) {
    if (!coding) show(6, '取最轻的两棵树，较早取出的放左边。', pool.slice(0,2))
    const left = pool.shift()!, right = pool.shift()!
    const weight = Number(left.label) + Number(right.label)
    const node = { id: nextId++, label: String(weight), left, right }
    total += weight
    pool.push(node)
    sort()
    if (!coding) show(9, left.label + ' + ' + right.label + ' = ' + weight + '，新根重新参与选择。', [node])
  }
  function visit(node: Branch, path: string) {
    if (!node.left || !node.right) {
      code.set(node.id, path || '0')
      if (coding) show(4, '到达叶子 ' + symbol(node.id) + '，记录码字 ' + (path || '0') + '。', [node], path)
      return
    }
    if (coding) show(7, '走左边，路径追加 0。', [node, node.left], path + '0')
    visit(node.left, path + '0')
    if (coding) show(9, '回到当前根，改走右边，路径末位换为 1。', [node, node.right], path + '1')
    visit(node.right, path + '1')
    if (coding) show(11, '左右子树均已处理，撤销当前添加的那一位。', [node], path)
  }
  if (coding) show(2, pool.length ? '从根开始，ε 表示空路径。' : '空树没有码字。')
  if (pool.length) visit(pool[0], '')
  show(!weights.length ? (coding ? 2 : 11) : 12, weights.length === 1 ? '唯一符号的树深为 0，编码约定为 0。' :
    '生成 ' + weights.length + ' 个码字，带权路径长度为 ' + total + '。')
  return frames
}

export const huffman: Lesson = {
  name: '哈夫曼树与编码',
  cases: { '经典六权值': '5 9 12 13 16 45', '相等权重': '2 2 2 2', '新旧同权': '2 3 5 8', '单符号': '7', '空树': '' },
  hint: '从 A 开始依次给符号赋权，最多 8 个正整数。权重相同时先取较早创建的结点。左边为 0，右边为 1。',
  variants: [{
    title: '最小堆建树', prompt: '给定非负权重数组 w，vector<Node> t 初始为空，Node 存权重、左右孩子下标。返回根下标，空树返回 −1。',
    code: `int build(const vector<int>& w, vector<Node>& t) {
  using Entry = pair<int,int>;
  priority_queue<Entry,vector<Entry>,greater<Entry>> q;
  for (int x : w) { q.emplace(x, t.size()); t.push_back({x,-1,-1}); }
  while (q.size() > 1) {
    auto [a,l] = q.top(); q.pop();
    auto [b,r] = q.top(); q.pop();
    q.emplace(a+b, t.size());
    t.push_back({a+b,l,r});
  }
  if (q.empty()) return -1;
  return q.top().second;
}`,
    tips: [[3, '用最小堆取两个最轻的根', 'pair 先按权重再按下标比较，创建序号可打破同权时的平局。'],
      [5, '堆中至少两棵树才合并', 'n 个叶子需要 n−1 次合并。空输入不可以直接取堆顶。'],
      [8, '父权等于两棵子树权重之和', '每次合并使两个子树中的每个叶子都加深一层，累计父权即 WPL。'],
      [9, '保存孩子下标', 'vector 增长可能重分配，结点下标仍然有效；指向旧元素的指针可能失效。']],
    trace(a) { return huffmanTrace(a, false) }
  }, {
    title: '从根读取编码', prompt: '从根开始按左 0 右 1 生成码字。t 为结点表，code 按叶子下标存结果，path 初始为空。',
    code: `void encode(int p, string& path) {
  if (p < 0) return;
  if (t[p].left == -1) {
    code[p] = path.empty() ? "0" : path;
    return;
  }
  path.push_back('0');
  encode(t[p].left, path);
  path.back() = '1';
  encode(t[p].right, path);
  path.pop_back();
}`,
    tips: [[3, '只在叶子上分配码字', '哈夫曼树的非叶结点有两个孩子。每个符号是叶子，因此任意码字都不会是另一条的前缀。'],
      [7, '共享一条可回退的路径', '进入左孩子时添加 0，左子树处理完后把末位换成 1。'],
      [11, '离开当前结点前恢复路径', '每个内部结点增加一位，也只撤回这一位。叶子直接返回，避免多弹一位。']],
    trace(a) { return huffmanTrace(a, true) }
  }]
}
