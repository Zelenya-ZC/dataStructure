export type Tone = 'blue' | 'gold' | 'green' | 'purple' | 'red'
export type Dot = { id: number, label: string, x: number, y: number, note?: string, tone?: Tone }
export type Edge = {
  from: number, to: number, arrow?: boolean, hot?: boolean
  lane?: 'next' | 'prev' | 'ring' | 'direct'
  label?: string
}
export type Frame = {
  action?: { commands: string[], index:number, focus?:number, tag?:string, result?:string }
  panel?: { label:string, cells:string[], active?:number, columns?:number }
  message: string
  dots: Dot[]
  edges?: Edge[]
  rows?: [string, string][]
  line?: number
  height?: number
  width?: number
  round?: boolean
  compact?: boolean
  wide?: boolean
}
type Exercise = {
  title: string
  prompt: string
  code: string
  tips: [number, string, string][]
}
export type Variant = Exercise & {
  parse?: (raw: string) => number[]
  valueLabel?: string
  trace: (values: number[], target: number, value: number) => Frame[]
}
export type TextVariant = Exercise & { traceText: (raw: string) => Frame[] }
export type Lesson = {
  name: string
  cases: Record<string, string>
  param?: [string, number]
  hint?: string
  caseTargets?: Record<string, number>
  variants: (Variant | TextVariant)[]
}
export function runTrace(variant: Variant | TextVariant, raw: string, target = 0, value = 9) {
  if ('traceText' in variant) return variant.traceText(raw)
  if (variant.parse) return variant.trace(variant.parse(raw), target, value)
  const parts = raw.trim().split(/[\s,，]+/).filter(Boolean)
  const params = variant.valueLabel ? [target, value] : [target]
  if (parts.length > 12 || parts.some(v => !/^-?\d{1,2}$/.test(v)) ||
      params.some(v => !Number.isInteger(v) || Math.abs(v) > 99)) {
    throw Error('请输入最多 12 个 −99 到 99 之间的整数，参数也需为此范围内的整数。')
  }
  return variant.trace(parts.map(Number), target, value)
}
export const records = (a: number[]) => a.map((value, index) => ({
  value, id: index, label: String(value) + (a.indexOf(value) === a.lastIndexOf(value) ? '' : String.fromCharCode(97 + index))
}))

export function strip(labels: string[], tags: Record<string, number>, colors: (i: number) => Tone | undefined): Dot[] {
  return labels.map((label, i) => ({
    id: i, label, x: 45 + 76 * i, y: 62,
    note: Object.keys(tags).filter(key => tags[key] === i).join(' · ') || String(i),
    tone: colors(i)
  }))
}

export function treeDots(labels: string[], color: (i: number) => Tone | undefined, offset = 0) {
  const dots = labels.map((label, id) => {
    const level = Math.floor(Math.log2(id + 1))
    const count = 2 ** level
    return { id, label, x: 640 * (id + 1.5 - count) / count, y: 39 + 86 * level,
      note: String(id + offset), tone: color(id) }
  })
  const edges = dots.slice(1).map(d => ({ from: Math.floor((d.id - 1) / 2), to: d.id }))
  return { dots, edges, width: 640, height: 110 + 86 * Math.floor(Math.log2(labels.length || 1)), round: true }
}

export const commonCases = { '一般': '6 2 8 1 5 3', '重复值': '4 2 4 1 2 4', '全相等': '3 3 3 3', '已升序': '1 2 3 4 5', '逆序': '5 4 3 2 1', '单元素': '7', '空': '' }
