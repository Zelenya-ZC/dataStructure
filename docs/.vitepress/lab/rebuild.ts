import type { Lesson, Frame, TextVariant } from './model'
import { type Branch, drawForest } from './forest'

function build(post: boolean): TextVariant {
  const order = post ? '后序' : '前序'
  const rootAt = post ? 'b + n - 1' : 'b'
  const left = post ? 'b' : 'b + 1'
  const right = post ? 'b + k' : 'b + 1 + k'
  return {
    title: order + ' + 中序',
    prompt: '由合法且标识互异的' + order + '串 a 和中序串 in 重建二叉树。b、l 是两段的起点，n 是段长，初始传 0, 0, n。',
    code: `Node* build(const string& a, const string& in,
            int b, int l, int n) {
  if (n == 0) return nullptr;
  char root = a[${rootAt}];
  int k = 0;
  while (in[l+k] != root) ++k;
  Node* p = new Node{root, nullptr, nullptr};
  p->left = build(a, in, ${left}, l, k);
  p->right = build(a, in, ${right}, l+k+1, n-k-1);
  return p;
}`,
    tips: [[4, post ? '末项给出根' : '首项给出根', '在当前子区间内取根，每进一步都要更新起点与长度。'],
      [6, '中序的切分点决定左右规模', '根左边有 k 项，右边有 n−k−1 项。示例代码假定两串合法，动画会额外检查。'],
      [8, post ? '左段起点不动' : '左段越过根', post ? '后序是左右根，首项已属于某棵子树。' : '前序是根左右，第一项被根占用。'],
      [9, '右段从左段之后开始', '中序的右段起点始终是 l+k+1。' + order + '右段从 ' + right + ' 开始。']],
    traceText(raw) {
      const parts = raw.split('|').map(s => s.replace(/\s/g, ''))
      const [a, mid] = parts
      if (parts.length !== 2 || !/^[A-Za-z0-9]{0,12}$/.test(a) ||
          new Set(a).size !== a.length || [...a].sort().join('') !== [...mid].sort().join('')) {
        throw Error('请用 | 分隔两串。两边需包含相同的互异标识，每个标识为一个字母或数字，最多 12 个。')
      }
      const frames: Frame[] = []
      const roots: Branch[] = []
      const path: string[] = []
      const done = new Set<number>()
      function build(b: number, l: number, n: number, parent?: Branch, side: 'left' | 'right' = 'left') {
        const piece = a.slice(b, b+n)
        const middle = mid.slice(l,l+n)
        const label = a[post ? b+n-1 : b]
        const k = middle.indexOf(label)
        function show(line: number, message: string, current?: Branch) {
          frames.push({ ...drawForest(roots, node => ({
            tone: node === current ? 'blue' : done.has(node.id) ? 'green' : 'purple'
          })), line, message, rows: [[order + '段', piece || '空'], ['中序段', middle || '空'],
            ['递归路径', path.join(' → ') || '空']] })
        }
        if (!n) {
          show(3, parent ? parent.label + ' 的' + (side === 'left' ? '左' : '右') + '子树为空。' : '空序列得到空树。', parent)
          return
        }
        if (k < 0) throw Error('两串无法按当前遍历顺序构成同一棵树，冲突发生在结点 ' + label + '。')
        path.push(label)
        show(4, '取' + order + (post ? '末项 ' : '首项 ') + label + ' 为根。', parent)
        const node: Branch = { id: l + k, label }
        if (parent) parent[side] = node
        else roots.push(node)
        show(7, '中序分成 ' + (middle.slice(0,k) || '∅') + ' ｜ ' + label + ' ｜ ' + (middle.slice(k+1) || '∅') + '。', node)
        show(8, '左子树有 ' + k + ' 个结点。', node)
        const start = post ? b : b+1
        build(start, l, k, node, 'left')
        show(9, '右子树有 ' + (n-k-1) + ' 个结点。', node)
        build(start+k, l+k+1, n-k-1, node, 'right')
        done.add(node.id)
        path.pop()
        show(10, '返回以 ' + label + ' 为根的子树。')
      }
      build(0,0,a.length)
      return frames
    }
  }
}
export const rebuild: Lesson = {
  name: '由遍历序列重建二叉树',
  cases: { '分支': 'ABCDEFG | BAEDCGF', '三个结点': 'ABC | BAC', '单支': 'ABCD | ABCD', '单结点': 'X | X', '空树': '|' },
  hint: '左侧按所选方法解释为前序或后序，右侧始终是中序。用 | 分隔。每个结点用一个互异字母或数字表示。',
  variants: [build(false), build(true)]
}
