import { commonCases, strip, treeDots, type Lesson, type Frame } from './model'
import { binaryOperations } from './heapOps'

function bound(upper:boolean):import('./model').Variant{
  return {
    title:upper?'右边界 · upper_bound':'左边界 · lower_bound', prompt:'在非降序数组 [0, n) 中找到第一个 '+(upper?'>':'≥')+' x 的位置。',
    code: `int ${upper?'upper':'lower'}(const int a[], int n, int x) {
  int l = 0, r = n;
  while (l < r) {
    int m = l + (r - l) / 2;
    if (a[m] ${upper?'<=':'<'} x) l = m + 1;
    else r = m;
  }
  return l;
}`,
    tips: [[2, '右侧界外也是答案', '没有元素满足条件时返回 n，使用 a[l] 前先确认 l < n。'],
      [4, '下中位数', 'l < r 时必有 l ≤ m < r，差值写法避免左右端直接相加溢出。'],
      upper?[5,'等值也要排除','相等项不能做严格大于 x 的候选，左端移到 m+1。']:[6, '相等也要向左收缩', 'm 已经满足条件，仍需排查前面有没有更早的满足者。找右边界时把第 5 行改为 ≤。']],
    trace(input, x) {
      const a = [...input].sort((a, b) => a - b)
      let l = 0, r = a.length
      const frames: Frame[] = []
      function show(line: number, message: string, m = -1) {
        frames.push({ line, message, dots: strip([...a.map(String), '∅'], { l, r, m }, i =>
          i === m ? 'gold' : i === l && l === r ? 'green' : i >= l && i < r ? 'blue' : undefined),
          rows: [['候选区间', '[' + l + ', ' + r + ')'], ['目标', String(x)]] })
      }
      show(2, '右端是界外位置。蓝色为尚待检查的范围。')
      while (l < r) {
        const m = l + Math.floor((r - l) / 2)
        show(4, '比较中间元素 ' + a[m] + ' 和 ' + x + '。', m)
        if (upper?a[m]<=x:a[m]<x) { l = m + 1; show(5, '中点不满足条件，连同左侧一起排除。') }
        else { r = m; show(6, '中点达标，保留它作为右边界。') }
      }
      show(8, '返回下标 ' + l + (upper?'，这是所有等值项之后的插入点。':a[l] === x ? '，找到首次出现的位置。' : '，目标没有出现。'))
      return frames
    }
  }
}
export const binary:Lesson={
  name:'二分查找', cases:{'重复值':'1 3 3 3 7 9','缺失':'1 2 4 7','单元素':'3','全相等':'3 3 3 3','空':''},
  param:['查找值',3],hint:'输入自动按升序排列。左边界找第一个 ≥ x，右边界找第一个 > x，两者都可返回 n。',
  variants:[bound(false),bound(true)]
}

export const heap: Lesson = {
  name: '完全二叉树与堆', cases: commonCases,
  hint: '下标从 0 开始。插入和删除会先按所选堆序自动建堆，再从本次操作开始计数。',
  variants: [{
    title: '自底向上建大根堆', prompt: '对下标从 0 开始的数组原地建大根堆。每个父结点都不小于它的孩子。',
    code: `void build(int a[], int n) {
  for (int k = n / 2 - 1; k >= 0; --k) {
    int i = k;
    while (2 * i + 1 < n) {
      int j = 2 * i + 1;
      if (j + 1 < n && a[j+1] > a[j]) ++j;
      if (a[i] >= a[j]) break;
      std::swap(a[i], a[j]);
      i = j;
    }
  }
}`,
    tips: [[2, '从最后一个双亲开始', '叶子单独成堆。用有符号下标避免递减越过 0 时回绕。'],
      [6, '先检查右孩子是否存在', '有左孩子也可能没有右孩子。大根堆优先选较大的孩子。'],
      [9, '只沿下沉路径继续', '交换后上方满足堆序，潜在破坏只在原孩子的位置。']],
    trace(input) {
      const a = input.slice()
      const frames: Frame[] = []
      function show(line: number, message: string, i = -1, j = -1) {
        frames.push({ ...treeDots(a.map(String), t => t === i ? 'blue' : t === j ? 'gold' : line === 12 ? 'green' : undefined),
          line, message, rows: [['数组', a.join('   ') || '空'],
            ['下标', '父 ' + (i < 0 ? '—' : i) + '    孩子 ' + (j < 0 ? '—' : j)]] })
      }
      show(2, '数组按层序映射到完全二叉树。')
      for (let k = Math.floor(a.length / 2) - 1; k >= 0; k--) {
        let i = k
        show(3, '从这个子树的根开始下沉。', i)
        while (2 * i + 1 < a.length) {
          let j = 2 * i + 1
          if (j + 1 < a.length && a[j + 1] > a[j]) j++
          show(6, '在存在的孩子中选出较大者。', i, j)
          if (a[i] >= a[j]) { show(7, '已经满足堆序，停止下沉。', i, j); break }
          ;[a[i], a[j]] = [a[j], a[i]]
          i = j
          show(9, '交换后继续向下检查。', i)
        }
      }
      show(12, '建堆完成。父子满足堆序，兄弟之间无顺序要求。')
      return frames
    }
  }, ...binaryOperations]
}
