import { records, strip, commonCases, type Lesson, type Variant, type Frame } from './model'

function sortTrace(method: string): Variant['trace'] {
  return values => {
    const a = records(values)
    const frames: Frame[] = []
    let swaps = 0, checks = 0
    function show(line: number, message: string, i = -1, j = -1, done = false) {
      const dots = strip(a.map(v => v.label), {}, k =>
        done ? 'green' : i === k ? 'blue' : j === k ? 'gold' : undefined)
      dots.forEach((dot, k) => { dot.id = a[k].id })
      frames.push({ line, message, dots,
        rows: [['关键字比较', String(checks)], ['交换次数', String(swaps)]] })
    }
    function less(i: number, j: number) {
      checks++
      show(4, '比较 ' + a[i].label + ' 与 ' + a[j].label + '。', i, j)
      return a[i].value < a[j].value
    }
    function swap(i: number, j: number) {
      ;[a[i], a[j]] = [a[j], a[i]]
      swaps++
      show(5, '交换两个记录，字母随记录一起移动。', i, j)
    }
    show(1, '字母表示重复记录原来的位置。')
    if (method === 'select') {
      for (let i = 0; i + 1 < a.length; i++) {
        let m = i
        for (let j = i + 1; j < a.length; j++) if (less(j, m)) m = j
        if (m !== i) swap(i, m)
      }
    } else if (method === 'insert') {
      for (let i = 1; i < a.length; i++) {
        for (let j = i; j > 0 && less(j, j - 1); j--) swap(j - 1, j)
      }
    } else {
      for (let i = a.length - 1; i > 0; i--) {
        let changed = false
        for (let j = 0; j < i; j++) if (less(j + 1, j)) {
          swap(j, j + 1)
          changed = true
        }
        if (!changed) break
      }
    }
    show(1, '排序结束。检查相等记录的相对顺序。', -1, -1, true)
    return frames
  }
}

export const sort: Lesson = {
  name: '基础排序对比', cases: { '稳定性反例': '2 2 1', ...commonCases },
  variants: [{
    title: '直接选择', prompt: '每轮将未排序段的最小记录换到段首。',
    code: `void selection(int a[], int n) {
  for (int i = 0; i + 1 < n; ++i) {
    int m = i;
    for (int j=i+1; j<n; ++j) if (a[j]<a[m]) m=j;
    if (m != i) std::swap(a[m], a[i]);
  }
}`,
    tips: [[3, '保存最小值的位置', '扫描结束才交换，一轮至多一次。'], [5, '跨越相等元素', '2a、2b、1 首轮交换后成为 1、2b、2a。']],
    trace: sortTrace('select')
  }, {
    title: '直接插入', prompt: '通过相邻交换把当前记录插入左侧有序段。',
    code: `void insertion(int a[], int n) {
  for (int i = 1; i < n; ++i) {
    for (int j = i; j > 0; --j) {
      if (a[j] >= a[j-1]) break;
      std::swap(a[j], a[j-1]);
    }
  }
}`,
    tips: [[2, '首个元素自然有序', '从下标 1 开始，每次使有序前缀增加一项。'], [4, '相等时停止', '后来者留在相等记录之后。也可暂存待插入值，连续后移较大元素再填入。']],
    trace: sortTrace('insert')
  }, {
    title: '冒泡', prompt: '相邻逆序即交换。某轮没有交换时提前结束。',
    code: `void bubble(int a[], int n) {
  for (int i = n-1; i > 0; --i) {
    bool changed = false;
    for (int j=0; j<i; ++j) if (a[j+1]<a[j]) {
      std::swap(a[j], a[j+1]);
      changed = true;
    }
    if (!changed) break;
  }
}`,
    tips: [[3, '每轮重置标记', '无交换意味着当前段已按序排列。'], [4, '比较到 i−1', '最后一次读 j+1，最大值将到达 i。严格小于才交换，保持稳定。']],
    trace: sortTrace('bubble')
  }]
}
