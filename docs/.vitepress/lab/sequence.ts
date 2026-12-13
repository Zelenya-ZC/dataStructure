import { strip, type Frame, type Lesson, type Variant } from './model'

function movement(insert: boolean): Variant['trace'] {
  return (input, pos, value) => {
    let n = input.length
    let capacity = n === 0 ? 0 : 2 ** Math.ceil(Math.log2(n))
    const cells = input.map((v, id) => ({ id, label: String(v) }))
    const frames: Frame[] = []
    let moves = 0
    function show(line: number, message: string, current = -1) {
      const labels = Array.from({ length: capacity }, (_, i) => cells[i]?.label ?? '·')
      const dots = strip(labels, { p: pos }, i => i === current ? 'blue' : i === pos ? 'gold' : undefined)
      dots.forEach((dot, i) => { dot.id = cells[i]?.id ?? -i - 1 })
      frames.push({ line, message, dots, rows: [
        ['长度 / 容量', n + ' / ' + capacity], ['移位次数', String(moves)],
        ['位置 p', String(pos)]
      ] })
    }
    show(1, '橙色标出操作位置，点表示未使用的槽位。')
    if (pos < 0 || pos > n || (!insert && pos === n)) {
      show(2, insert ? '插入位置必须在 0 到 n 之间。' : '这里没有元素可删，返回 false。')
      return frames
    }
    if (insert) {
      if (capacity === n) {
        const size = n ? 2 * n : 1
        for (let copied = 0; copied <= n; copied++) {
          const old = strip(input.map(String), {}, i => i === copied - 1 ? 'blue' : undefined)
          const labels = Array.from({ length: size }, (_, i) => i < copied ? String(input[i]) : '·')
          const fresh = strip(labels, {}, i => i < copied ? 'green' : undefined)
          fresh.forEach((dot, i) => {
            dot.id = 100 + i
            dot.y += 96
          })
          frames.push({
            dots: [...old, ...fresh], line: copied ? 6 : 5, width: Math.max(260, size * 76 + 15), height: 215,
            message: copied ? '把下标 ' + (copied - 1) + ' 的元素复制到新数组。' : '先分配容量为 ' + size + ' 的新数组。',
            rows: [['上排旧数组', '容量 ' + capacity], ['下排新数组', '已复制 ' + copied + ' / ' + n]]
          })
        }
        capacity = size
        show(7, '释放旧数组，切换到新存储区。')
      }
      for (let i = n; i > pos; i--) {
        cells[i] = cells[i - 1]
        delete cells[i - 1]
        moves++
        show(9, '从右往左搬，将下标 ' + (i - 1) + ' 的元素移到 ' + i + '。', i)
      }
      cells[pos] = { id: input.length, label: String(value) }
      show(10, '空位就绪，写入 ' + value + '。', pos)
      n++
      show(11, '长度加一，插入成功。')
    } else {
      delete cells[pos]
      show(3, '删除位置成为逻辑空位。', pos)
      for (let i = pos; i + 1 < n; i++) {
        cells[i] = cells[i + 1]
        delete cells[i + 1]
        moves++
        show(3, '从左往右搬，用下标 ' + (i + 1) + ' 的元素填补空位。', i)
      }
      n--
      show(4, '长度减一，尾部旧值退出有效范围。')
    }
    return frames
  }
}

export const sequence: Lesson = {
  name: '顺序表', param: ['下标 p', 1],
  cases: { '满表扩容': '3 5 7 8', '首部': '2 4 6', '尾部插入': '3 5 7', '单元素': '6', '空表': '' },
  caseTargets: { '首部': 0, '尾部插入': 3, '单元素': 0, '空表': 0 },
  hint: '从 0 编号。初始容量取能容纳输入的最小 2 的幂，空表从 0 开始。移位次数单独统计。',
  variants: [{
    title: '插入与扩容', valueLabel: '新值 x',
    prompt: 'a 指向动态数组，n 是有效长度，cap 是容量。把 x 插到下标 p，容量不足时翻倍。',
    code: `bool insert(int*& a, int& n, int& cap, int p, int x) {
  if (p < 0 || p > n) return false;
  if (n == cap) {
    int size = cap ? 2 * cap : 1;
    int* b = new int[size];
    for (int i = 0; i < n; ++i) b[i] = a[i];
    delete[] a; a = b; cap = size;
  }
  for (int i = n; i > p; --i) a[i] = a[i-1];
  a[p] = x;
  ++n;
  return true;
}`,
    tips: [[2, '尾插允许 p 等于 n', '原来有 n 个元素，就有 n+1 个插入位置。'],
      [4, '空表先取得第一个槽位', '容量为 0 时直接翻倍仍然是 0。a 用指针引用传入，确保调用方能收到新地址。'],
      [7, '先复制再释放', 'new[] 对应 delete[]。扩容后旧数组上的指针和引用失效。'],
      [9, '右移从原表尾开始', '第一个写入位置是 n，最后一次读取 p。正序覆盖会把同一个值不断复制。']],
    trace: movement(true)
  }, {
    title: '按下标删除', prompt: '从顺序表中删除下标 p 的元素，保持剩余元素相对次序。',
    code: `bool erase(int a[], int& n, int p) {
  if (p < 0 || p >= n) return false;
  for (int i = p; i + 1 < n; ++i) a[i] = a[i+1];
  --n;
  return true;
}`,
    tips: [[2, '删除要求 p 小于 n', '空表没有合法的删除位置。'],
      [3, '左移从空位开始', '最后一次读取 n−1，写入 n−2。删除末尾时循环执行零次。'],
      [4, '缩短有效区间', '数组容量不变，旧尾部无须清零。']],
    trace: movement(false)
  }]
}
