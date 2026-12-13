import type { Frame, Lesson, Dot, TextVariant } from './model'

function split(raw: string) {
  const parts = raw.split('|').map(part => part.trim())
  if (parts.length !== 2 || parts[0].length > 18 || parts[1].length > 10 ||
      !parts.every(part => /^[A-Za-z0-9]*$/.test(part))) {
    throw Error('用 | 分开主串与模式串。可输入英文字母和数字，长度上限分别为 18 和 10。')
  }
  return parts
}

function prefix(pattern: string, frames?: Frame[]) {
  const pi = Array<number>(pattern.length).fill(0)
  function show(line: number, message: string, i: number, j: number, written: number) {
    if (!frames) return
    const dots: Dot[] = Array.from(pattern, (label, id) => ({
      label, id, x: 41 + 66 * id, y: 46, note: id === i ? 'i' : id === j ? 'j' : String(id),
      tone: id === i ? 'gold' : id === j ? 'blue' : undefined
    }))
    for (let k = 0; k < pi.length; k++) {
      dots.push({ id: k + pi.length, x: 41 + 66*k, y: 139, label: k <= written ? String(pi[k]) : '·',
        note: 'π[' + k + ']', tone: k <= written ? 'green' : undefined })
    }
    frames.push({ line, message, dots, width: Math.max(240, 66*pi.length+16), height: 196,
      rows: [['模式串', pattern || '空'], ['候选长度 j', String(j)],
        ['已填写 π', pi.slice(0, written + 1).join('  ') || '空']] })
  }
  show(2, pattern.length ? '首字符没有非空真前缀，π[0] 为 0。' : '空模式的前缀表为空。', 0, 0, 0)
  let j = 0
  for (let i = 1; i < pattern.length; i++) {
    show(4, '尝试用当前字符延长上一个位置的公共前后缀。', i, j, i-1)
    while (j && pattern[i] !== pattern[j]) {
      j = pi[j-1]
      show(5, '候选太长，回退到它的最长相等真前后缀。', i, j, i-1)
    }
    if (pattern[i] === pattern[j]) j++
    pi[i] = j
    show(7, '写入 π[' + i + '] = ' + j + '。', i, j, i)
  }
  return pi
}

function search(kmp: boolean, all = false): TextVariant['traceText'] {
  return raw => {
    const [s, p] = split(raw)
    const pi = kmp ? prefix(p) : []
    const frames: Frame[] = []
    const matches: number[] = []
    let i = 0, j = 0, checks = 0
    function show(line: number, message: string, mismatch = false) {
      const start = i - j
      const dots: Dot[] = []
      for (let t = 0; t < s.length; t++) {
        dots.push({ id: t, label: s[t], x: 28 + 43*t, y: 38,
          note: t === i ? 'i=' + t : String(t),
          tone: t >= start && t < i ? 'green' : t === i && j < p.length ? (mismatch ? 'red' : 'blue') : undefined })
      }
      for (let t = 0; t < p.length; t++) {
        dots.push({ id: t + s.length, label: p[t], x: 28 + 43*(start+t), y: 126,
          note: t === j ? 'j=' + t : String(t),
          tone: t < j ? 'green' : t === j ? (mismatch ? 'red' : 'gold') : 'purple' })
      }
      const rows: [string,string][] = [['对齐起点', String(start)], ['字符比较', String(checks)]]
      if (kmp) rows.push(['前缀表 π', pi.join('  ') || '空'])
      if (all) rows.push(['已找到', matches.join('  ') || '—'])
      frames.push({ line, message, dots, rows, compact: true, height: 185,
        width: Math.max(240, 43 * Math.max(s.length, start + p.length) + 14) })
    }
    show(2, '上行是主串，下行是模式串。相等的部分标绿。')
    if (!p.length) {
      if (all) {
        for (let t = 0; t <= s.length; t++) matches.push(t)
        show(4, '空模式在每个字符间隙以及两端都匹配。')
      } else show(2, '空模式在下标 0 匹配。')
      return frames
    }
    while (i < s.length && j < p.length) {
      checks++
      const equal = s[i] === p[j]
      const comparison = all ? 10 : kmp ? 6 : 5
      show(comparison, equal ? '两字符相同。' : '失配，检查可保留的前缀。', !equal)
      if (equal) {
        i++
        j++
        show(comparison, '已匹配 ' + j + ' 个字符。')
        if (all && j === p.length) {
          matches.push(i-j)
          show(14, '记录匹配起点 ' + (i-j) + '。')
          j = pi[j-1]
          show(15, '保留 ' + j + ' 个字符，继续寻找重叠匹配。')
        }
      } else if (kmp && j > 0) {
        j = pi[j-1]
        show(all ? 11 : 7, '主串指针不动，保留 ' + j + ' 个字符并重新对齐。')
      } else if (kmp) {
        i++
        show(all ? 12 : 8, '首字符就失配，主串指针前进。')
      } else {
        i = i - j + 1
        j = 0
        show(6, '原起点右移一位，从模式串首字符重新比较。')
      }
    }
    if (all) show(18, '共找到 ' + matches.length + ' 处匹配。')
    else show(kmp ? 10 : 8, j === p.length ? '首次匹配的起点是 ' + (i-j) + '。' : '主串已结束，返回 −1。')
    return frames
  }
}

export const strings: Lesson = {
  name: '字符串与模式匹配',
  cases: { '多次回退': 'abababaababacb | ababacb', '重叠出现': 'aaaaa | aaa',
    '匹配失败': 'aaaaaaa | aaab', '空模式': 'abc |', '空主串': '| abc', '模式更长': 'ab | abc' },
  hint: '主串 | 模式串。输入英文字母或数字，区分大小写。主串最多 18 字符，模式串最多 10 字符。建表只用模式串。',
  variants: [{
    title: '朴素匹配 BF', prompt: '返回模式 p 在主串 s 中首次出现的下标，失败返回 −1，空模式返回 0。',
    code: `int brute(const string& s, const string& p) {
  if (p.empty()) return 0;
  int i = 0, j = 0;
  while (i < s.size() && j < p.size()) {
    if (s[i] == p[j]) { ++i; ++j; }
    else { i = i - j + 1; j = 0; }
  }
  return j == p.size() ? i - j : -1;
}`,
    tips: [[5, '匹配段是左闭右开区间', '已匹配 j 个字符，占主串 [i−j, i)。'],
      [6, '先用旧 j 算出新起点', '原起点是 i−j。若先清零 j，会跳过可能重叠的匹配。'],
      [8, '先判模式是否用完', '最后一个字符匹配时，主串与模式可能同时用完。']],
    traceText: search(false)
  }, {
    title: 'KMP 搜索', prompt: '用前缀表 pi 找第一次匹配，失配时主串下标不回退。prefix 的实现见“构造前缀表”。',
    code: `int kmp(const string& s, const string& p) {
  if (p.empty()) return 0;
  auto pi = prefix(p);
  int i = 0, j = 0;
  while (i < s.size() && j < p.size()) {
    if (s[i] == p[j]) { ++i; ++j; }
    else if (j) j = pi[j-1];
    else ++i;
  }
  return j == p.size() ? i - j : -1;
}`,
    tips: [[7, '查已匹配部分最后一格', 'j 是长度，最后一个匹配下标为 j−1。保留它的最长相等真前后缀。'],
      [8, 'j 为 0 才放弃当前字符', '回退候选时 i 不动，同一个字符可能要比较多次。'],
      [10, '找全部出现时要保留重叠', '每次成功记录 i−j，再令 j = pi[j−1]，继续扫描剩余主串。']],
    traceText: search(true)
  }, {
    title: '构造前缀表', prompt: '计算模式串每个前缀的最长相等真前后缀长度。空串返回空表。',
    code: `vector<int> prefix(const string& p) {
  vector<int> pi(p.size(), 0);
  int j = 0;
  for (int i = 1; i < p.size(); ++i) {
    while (j && p[i] != p[j]) j = pi[j-1];
    if (p[i] == p[j]) ++j;
    pi[i] = j;
  }
  return pi;
}`,
    tips: [[2, '整段自身不能算', '单字符的真前缀只有空串，所以从第二个字符开始计算。'],
      [5, '沿着更短的候选继续试', '一次失败后仍可能失败，使用 while。j 为 0 时禁止读取 pi[−1]。'],
      [7, '存长度，下一轮直接沿用', 'j 表示匹配长度，也就是下一个待比较的模式字符下标。']],
    traceText(raw) {
      const frames: Frame[] = []
      prefix(split(raw)[1], frames)
      return frames
    }
  }, {
    title: 'KMP 全部匹配', prompt: '按升序返回所有出现位置，允许重叠。空模式返回从 0 到主串长度的所有下标。',
    code: `vector<int> findAll(const string& s, const string& p) {
  vector<int> hits;
  if (p.empty()) {
    for (int i = 0; i <= s.size(); ++i) hits.push_back(i);
    return hits;
  }
  auto pi = prefix(p);
  int i = 0, j = 0;
  while (i < s.size()) {
    if (s[i] == p[j]) { ++i; ++j; }
    else if (j) j = pi[j-1];
    else ++i;
    if (j == p.size()) {
      hits.push_back(i-j);
      j = pi[j-1];
    }
  }
  return hits;
}`,
    tips: [[4, '约定空模式的结果', '长度为 n 的串有 n+1 个间隙。提前返回也避免读取空模式。'],
      [14, '记录起点后继续', '此时 i 已经指向匹配结束的下一个位置。'],
      [15, '保留可以重叠的后缀', '用 aaaaa 与 aaa 验证。成功后保留长度 2，接下来只需再读一个 a。']],
    traceText: search(true, true)
  }]
}
