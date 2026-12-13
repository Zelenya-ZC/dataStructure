import type { Dot, Frame, Lesson } from './model'
import { type Branch, drawForest } from './forest'

const priority: Record<string,number> = { '+': 1, '-': 1, '*': 2, '/': 2 }

function tokens(raw: string) {
  const parts = raw.match(/\d+|[^\s]/g) ?? []
  if (!parts.length || parts.length > 21) throw Error('请输入含 1 至 21 个记号的表达式。')
  let needNumber = true
  let depth = 0
  for (const token of parts) {
    if (needNumber && /^\d{1,2}$/.test(token)) needNumber = false
    else if (needNumber && token === '(') depth++
    else if (!needNumber && token === ')' && depth > 0) depth--
    else if (!needNumber && token in priority) needNumber = true
    else throw Error('请检查 “' + token + '” 的位置。支持 0 到 99 的整数、二元四则运算和圆括号。')
  }
  if (depth || needNumber) throw Error('请补齐操作数或右括号。')
  return parts
}

function ribbon(input: string[], cursor: number, failed = false) {
  const dots: Dot[] = input.map((label, id) => ({
    id, x: 31 + (id % 11)*50, y: 37 + Math.floor(id/11)*82, label,
    tone: id < cursor ? 'green' : id === cursor ? (failed ? 'red' : 'gold') : undefined,
    note: id === cursor ? '当前' : ''
  }))
  return { dots, compact: true, width: Math.max(240, Math.min(11, input.length)*50+12),
    height: input.length > 11 ? 179 : 100 }
}

function postfix(input: string[], frames?: Frame[]) {
  const output: string[] = [], ops: string[] = []
  let cursor = 0
  function show(line: number, message: string) {
    frames?.push({ ...ribbon(input, cursor), message, line,
      rows: [['运算符栈', ops.join('  ') || '空'], ['后缀输出', output.join('  ') || '—']] })
  }
  show(2, '栈顶在右。按从左到右的顺序读取记号。')
  for (const t of input) {
    if (/^\d/.test(t)) {
      output.push(t)
      show(5, '数字直接送到输出序列。')
    } else if (t === '(') {
      ops.push(t)
      show(6, '左括号隔开内外两层运算。')
    } else if (t === ')') {
      while (ops.at(-1) !== '(') {
        output.push(ops.pop()!)
        show(8, '遇到右括号，输出括号内尚未处理的运算符。')
      }
      ops.pop()
      show(9, '弹出对应左括号，两个括号都不进入输出。')
    } else {
      while (ops.length && priority[ops.at(-1)!] >= priority[t]) {
        output.push(ops.pop()!)
        show(12, '栈顶优先级更高或相同，先输出栈顶运算符。')
      }
      ops.push(t)
      show(13, '当前运算符入栈。')
    }
    cursor++
  }
  while (ops.length) {
    output.push(ops.pop()!)
    show(16, '输入结束，依次输出栈中剩余的运算符。')
  }
  show(17, '后缀表达式已经生成。')
  return output
}

export const expression: Lesson = {
  name: '表达式求值',
  cases: { '混合优先级': '12-2*(3+1)', '左结合': '8-3-2', '嵌套括号': '2*(3+(8-5)*2)', '负数除法': '(2-9)/3', '除零': '5/(3-3)' },
  hint: '输入含 0 至 99 的整数、二元 + − * / 和圆括号的中缀式。最多 21 个记号。减号用英文 -，整数除法向零截断。',
  variants: [{
    title: '中缀转后缀', prompt: '输入已分词的合法中缀表达式。prec 返回加减 1、乘除 2、左括号 0。按左结合规则生成后缀序列。',
    code: `vector<string> postfix(const vector<string>& in) {
  stack<string> s;
  vector<string> out;
  for (auto t : in) {
    if (isdigit(t[0])) out.push_back(t);
    else if (t == "(") s.push(t);
    else if (t == ")") {
      while (s.top() != "(") { out.push_back(s.top()); s.pop(); }
      s.pop();
    } else {
      while (!s.empty() && prec(s.top()) >= prec(t))
        { out.push_back(s.top()); s.pop(); }
      s.push(t);
    }
  }
  while (!s.empty()) { out.push_back(s.top()); s.pop(); }
  return out;
}`,
    tips: [[5, '先分词再处理', '12 是一个操作数。运算符栈只保存尚未输出的运算符和左括号。'],
      [8, '右括号触发局部清栈', '一直输出到左括号为止，随后单独丢弃左括号。输入已预先检查配对。'],
      [11, '同级也要弹出', '减法和除法左结合。8−3−2 应先算 8−3，漏写等号会改变结果。'],
      [16, '处理完输入后清栈', '已经没有下一个运算符来触发剩余输出。']],
    traceText(raw) {
      const frames: Frame[] = []
      postfix(tokens(raw), frames)
      return frames
    }
  }, {
    title: '后缀求值', prompt: '给定合法后缀序列，以整数运算求值。假设各步结果可由 long long 表示，除零时抛出异常。',
    code: `long long evaluate(const vector<string>& post) {
  stack<long long> s;
  for (auto t : post) {
    if (isdigit(t[0])) { s.push(stoll(t)); continue; }
    auto b = s.top(); s.pop();
    auto a = s.top(); s.pop();
    if (t == "/" && b == 0) throw domain_error("zero");
    if (t == "+") s.push(a+b);
    else if (t == "-") s.push(a-b);
    else if (t == "*") s.push(a*b);
    else s.push(a/b);
  }
  return s.top();
}`,
    tips: [[4, '遇到数字就入栈', '多位数作为一个记号压入。栈中每一项是已完成的子表达式值。'],
      [5, '先弹出右操作数', '先取 b，再取 a，计算 a−b 或 a/b。减法与除法最适合检查顺序。'],
      [7, '除法前检查除数', '中间结果也可能为零。C++ 整数除法向零截断，−7/3 得 −2。'],
      [13, '最后栈中恰有一个值', '每个二元运算符使值的数量净减一。若输入未预检，每次运算前还要确认至少有两个值。']],
    traceText(raw) {
      const post = postfix(tokens(raw))
      const stack: number[] = []
      const frames: Frame[] = []
      let cursor = 0
      function show(line: number, message: string, failed = false) {
        frames.push({ ...ribbon(post, cursor, failed), line, message, rows: [
          ['中缀式', raw], ['操作数栈', stack.join('  ') || '空']] })
      }
      show(2, '上方已经转成后缀式，栈顶在右。')
      for (const t of post) {
        if (/^\d/.test(t)) {
          stack.push(Number(t))
          show(4, '将 ' + t + ' 压入操作数栈。')
        } else {
          const b = stack.pop()!
          show(5, '先取右操作数 b = ' + b + '。')
          const a = stack.pop()!
          show(6, '再取左操作数 a = ' + a + '。')
          if (t === '/' && b === 0) {
            show(7, '除数为零，终止求值。', true)
            return frames
          }
          let result: number
          switch (t) {
            case '+': result = a + b; break
            case '-': result = a - b; break
            case '*': result = a * b; break
            default: result = Math.trunc(a / b)
          }
          if (!Number.isSafeInteger(result)) throw Error('中间结果超出动画可精确表示的整数范围，请缩小输入。')
          stack.push(result)
          show(8 + '+-*/'.indexOf(t), a + ' ' + t + ' ' + b + ' = ' + result + '，结果压回栈。')
        }
        cursor++
      }
      show(13, '求值完成，结果为 ' + stack[0] + '。')
      return frames
    }
  }]
}

export const expressionTree: Lesson = {
  name: '表达式树', cases: { ...expression.cases, '单个数字': '42' },
  hint: '输入中缀式，先自动转为后缀式。紫色为栈中各子树的根，蓝色为当前处理的结点。',
  variants: [{
    title: '由后缀式建树',
    prompt: '输入合法的二元后缀式，Node 依次存 token、left、right。用栈保存已经建好的子树根，返回最终树根。',
    code: `Node* build(const vector<string>& post) {
  stack<Node*> s;
  for (const auto& t : post) {
    Node* p = new Node{t, nullptr, nullptr};
    if (!isdigit(t[0])) {
      p->right = s.top(); s.pop();
      p->left = s.top(); s.pop();
    }
    s.push(p);
  }
  return s.top();
}`,
    tips: [[4, '每个记号创建一个结点', '操作数直接成为叶子，运算符需要两棵已完成的子树。'],
      [6, '先弹出右子树', '后缀式按左右根排列，因此离根更近的子树是右边那棵。'],
      [9, '把整棵新树压回去', '栈中只存根指针，左右孩子仍能沿根访问。'],
      [11, '最终只剩一棵树', '对二元运算符，操作数数目应比运算符数目多一。']],
    traceText(raw) {
      const post = postfix(tokens(raw))
      const frames: Frame[] = []
      const roots: Branch[] = []
      function show(line: number, message: string, index: number, node?: Branch) {
        const trees = node && !roots.includes(node) ? [...roots, node] : roots
        frames.push({ ...drawForest(trees, p => ({
          tone: p === node ? 'blue' : roots.includes(p) ? 'purple' : undefined
        })), line, message, rows: [
          ['后缀式', post.map((t,i) => i === index ? '[' + t + ']' : t).join('  ')],
          ['栈底 → 栈顶', roots.map(r => r.label).join('  ') || '空']
        ] })
      }
      show(2, '每个操作数先单独成树。', -1)
      post.forEach((label,id) => {
        const node: Branch = { id, label }
        show(4, '为 ' + label + ' 创建结点。', id, node)
        if (label in priority) {
          node.right = roots.pop()
          show(6, '先接右子树。', id, node)
          node.left = roots.pop()
          show(7, '再接左子树。', id, node)
        }
        roots.push(node)
        show(9, '新子树以 ' + label + ' 为根，压入栈顶。', id, node)
      })
      show(11, '栈中只剩一棵树，后序遍历可恢复后缀式。', -1, roots[0])
      return frames
    }
  }]
}

export const brackets: Lesson = {
  name: '括号匹配', cases: { '嵌套': '{[()()]()}', '交错': '([)]', '多余右括号': '())', '缺右括号': '([]', '空串': '' },
  hint: '只输入英文圆括号、方括号和花括号，最多 21 个字符。',
  variants: [{
    title: '最近未配对的左括号', prompt: '输入只含三种括号的字符串，判断各层括号是否正确配对。空串合法。',
    code: `bool balanced(const string& text) {
  stack<char> s;
  for (char c : text) {
    if (c == '(' || c == '[' || c == '{') s.push(c);
    else {
      if (s.empty()) return false;
      char left = s.top(); s.pop();
      if ((c == ')' && left != '(') ||
          (c == ']' && left != '[') ||
          (c == '}' && left != '{')) return false;
    }
  }
  return s.empty();
}`,
    tips: [[4, '只保存仍待匹配的左括号', '栈顶是当前层最靠近的未闭合括号。'],
      [6, '先判空再访问栈顶', '多余的右括号在扫描途中即可判错。'],
      [8, '数量相等也可能交错', '([)] 中右圆括号先遇到左方括号，必须立即判错。'],
      [13, '结束再检查一次', '还有左括号留在栈中说明缺少右括号。']],
    traceText(text) {
      if (text.length > 21 || /[^()\[\]{}]/.test(text)) throw Error('仅支持 21 个以内的英文括号。')
      const stack: string[] = [], frames: Frame[] = []
      const chars = Array.from(text)
      let i = 0
      function show(line: number, message: string, failed = false) {
        frames.push({ ...ribbon(chars, i, failed), line, message, rows: [['栈底 → 栈顶', stack.join('  ') || '空']] })
      }
      show(2, '从空栈开始，栈顶在右。')
      for (const c of chars) {
        if ('([{'.includes(c)) {
          stack.push(c)
          show(4, '左括号入栈。')
        } else {
          if (!stack.length) { show(6, '空栈遇到右括号，匹配失败。', true); return frames }
          const left = stack.pop()!
          if ('([{'.indexOf(left) !== ')]}'.indexOf(c)) {
            show(8 + ')]}'.indexOf(c), left + ' 与 ' + c + ' 类型不同，匹配失败。', true)
            return frames
          }
          show(7, '弹出 ' + left + '，与 ' + c + ' 配成一对。')
        }
        i++
      }
      show(13, stack.length ? '仍有左括号未闭合，匹配失败。' : '栈已空，匹配成功。')
      return frames
    }
  }]
}
