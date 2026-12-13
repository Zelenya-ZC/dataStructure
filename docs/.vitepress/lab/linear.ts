import { strip, type Lesson, type Frame } from './model'

export const stack: Lesson = {
  name: '栈与递归', cases: { '一般': '8 3 6 1', '单个': '5', '空': '' },
  variants: [{
    title: '显式栈逆序输出', prompt: '模拟递归返回时输出数组元素的过程。用显式栈保存待输出的值。',
    code: `void printReverse(const int a[], int n) {
  std::stack<int> s;
  for (int i = 0; i < n; ++i) s.push(a[i]);
  while (!s.empty()) {
    std::cout << s.top() << ' ';
    s.pop();
  }
}`,
    tips: [[3, '下探对应压栈', '每个递归层返回后只需输出一个值，保存这个值就足够了。'],
      [5, '先访问再出栈', '标准库 pop 只移除栈顶。判空应发生在 top 之前。'],
      [6, '多次递归需要保存阶段', '如果返回后还要进入另一个子问题，需要像二叉树遍历那样记录返回位置。']],
    trace(a) {
      const s: number[] = [], output: number[] = []
      const frames: Frame[] = []
      function show(line: number, message: string) {
        frames.push({ line, message, dots: strip(a.map((_, i) => String(s[i] ?? '·')), { top: s.length - 1 }, i =>
          i === s.length - 1 ? 'blue' : i < s.length ? 'purple' : undefined),
          rows: [['输入', a.join('  ') || '空'], ['输出', output.join('  ') || '—']] })
      }
      show(2, '栈底在左，栈向右增长。')
      for (const value of a) {
        s.push(value)
        show(3, '保存 ' + value + '，等待返回时处理。')
      }
      while (s.length) {
        output.push(s[s.length - 1])
        show(5, '读取栈顶，加入输出。')
        s.pop()
        show(6, '移除刚刚输出的栈顶。')
      }
      show(4, '栈已空，输出结束。')
      return frames
    }
  }]
}

export const queue: Lesson = {
  name: '循环队列', hint: '数组共 5 格，保留一个空位。每个非零整数表示入队，0 表示出队。',
  cases: { '回绕': '1 2 3 4 0 0 5 6', '队满': '1 2 3 4 5', '队空': '1 0 0', '空': '' },
  variants: [{
    title: '留一空位', prompt: '用定长数组实现循环队列。front 指队首，rear 指向下一个可写位置。',
    code: `struct Queue {
  static constexpr int N = 5;
  int a[N], front = 0, rear = 0;
  bool push(int x) {
    if ((rear + 1) % N == front) return false;
    a[rear] = x;
    rear = (rear + 1) % N;
    return true;
  }
  bool pop(int& x) {
    if (front == rear) return false;
    x = a[front];
    front = (front + 1) % N;
    return true;
  }
};`,
    tips: [[5, '先试走一步', 'rear 再向前一步就碰到 front 时已满。实际容量 N−1。'],
      [7, '先写再推进', 'rear 是下一个可写下标。若定义为队尾元素下标，写入顺序也会变。'],
      [13, '出队只移动入口', '原单元的旧值无需物理清除，图中用点表示逻辑空位。']],
    trace(ops) {
      const a = Array(5).fill('·')
      let f = 0, r = 0
      const frames: Frame[] = []
      function show(line: number, message: string) {
        const len = (r - f + 5) % 5
        frames.push({ line, message, dots: strip(a.slice(), { F: f, R: r }, i =>
          i === f ? 'blue' : i === r ? 'gold' : a[i] !== '·' ? 'green' : undefined),
          rows: [['队首 → 队尾', Array.from({ length: len }, (_, i) => a[(f + i) % 5]).join('  ') || '空'],
            ['长度', len + ' / 4']] })
      }
      show(3, 'F 与 R 重合，表示空队。')
      for (const op of ops) {
        if (op !== 0) {
          if ((r + 1) % 5 === f) { show(5, '队满，拒绝写入 ' + op + '。'); continue }
          a[r] = String(op)
          r = (r + 1) % 5
          show(7, op + ' 入队，R ' + (r === 0 ? '回绕到下标 0。' : '前进一步。'))
        } else {
          if (f === r) { show(11, '空队无法出队。'); continue }
          const value = a[f]
          a[f] = '·'
          f = (f + 1) % 5
          show(13, value + ' 出队，F 前进一步。')
        }
      }
      return frames
    }
  }]
}
