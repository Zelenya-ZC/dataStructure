<script setup lang="ts">
import type { Edge, Frame } from '../lab/model'
import { animate, attention, type Scene } from '../lab/motion'
import { computed, ref, shallowRef, onUnmounted, useId, watch } from 'vue'
const props = defineProps<{ frame: Frame,speed?:number }>()
const scene=shallowRef<Scene>(props.frame)
const focusId=ref(attention(props.frame))
const motion=ref(1)
const origin=shallowRef<{x:number,y:number,id:number}>()
const target=computed(()=>scene.value.dots.find(d=>d.id===focusId.value))
const focus=computed(()=>{
  const end=target.value,begin=origin.value
  if(!end||!begin||begin.id===end.id||motion.value>=1)return end
  const t=1-(1-motion.value)**3
  const lift=Math.abs(begin.y-end.y)<8?Math.min(18,Math.abs(begin.x-end.x)/5):0
  return {...end,x:begin.x+(end.x-begin.x)*t,y:begin.y+(end.y-begin.y)*t-4*t*(1-t)*lift}
})
const route=computed(()=>{
  const a=origin.value,b=target.value
  if(!a||!b||a.id===b.id||motion.value>=1)return ''
  const lift=Math.abs(a.y-b.y)<8?Math.min(36,Math.abs(a.x-b.x)*.4):0
  return 'M'+a.x+' '+a.y+' Q'+(a.x+b.x)/2+' '+((a.y+b.y)/2-lift)+' '+b.x+' '+b.y
})
const pad=computed(()=>scene.value.wide?67:scene.value.round?25:scene.value.compact?20:31)
let animation=0
onUnmounted(()=>cancelAnimationFrame(animation))
watch(()=>props.frame,(next,previous)=>{
  cancelAnimationFrame(animation)
  const old=focus.value
  origin.value=old
  focusId.value=attention(next,previous)
  motion.value=0
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    motion.value=1
    scene.value=next
    return
  }
  const render=animate(scene.value,next)
  const start=performance.now(),duration=Math.min(860,620/(props.speed||1))
  const tick=(now:number)=>{
    const t=Math.max(0,(now-start)/duration)
    motion.value=Math.min(1,t)
    scene.value=render(t)
    if(t<1) animation=requestAnimationFrame(tick)
  }
  animation=requestAnimationFrame(tick)
})
const uid = 'arrow' + useId().replaceAll(':', '')
const width = computed(() => scene.value.width || Math.max(300, scene.value.dots.length * 76 + 15))
const height = computed(() => scene.value.height || 125)
const edgeLabels = computed(() => {
  const dots = scene.value.dots
  return (scene.value.edges ?? []).filter(e => e.label).map(e => {
    const a = dots.find(d => d.id === e.from)!
    const b = dots.find(d => d.id === e.to)!
    const shift = e.lane === 'ring' ? 14 / (Math.hypot(b.x-a.x,b.y-a.y)||1) : 0
    return { ...e, x: (a.x+b.x)/2 + shift*(b.y-a.y), y: (a.y+b.y)/2 + 5 - shift*(b.x-a.x) }
  })
})
const plot = ref<HTMLElement>()
watch(() => props.frame, frame => {
  const box = plot.value
  const svg = box?.querySelector('svg')
  if (!box || !svg || box.scrollWidth <= box.clientWidth) return
  const active = frame.dots.find(d=>d.id===focusId.value) ?? frame.dots.find(dot => dot.tone === 'red' || dot.tone === 'blue') ??
    frame.dots.find(dot => dot.tone === 'gold') ??
    frame.dots.slice().reverse().find(dot => dot.tone === 'green') ??
    frame.dots.find(dot => dot.tone === 'purple')
  if (!active) return
  const x = active.x * svg.clientWidth / width.value
  const visible = x - box.scrollLeft
  if (visible < 40 || visible > box.clientWidth - 40) box.scrollLeft = x - box.clientWidth / 2
}, { flush: 'post' })
function path(edge: Edge) {
  const a = scene.value.dots.find(d => d.id === edge.from)!
  const b = scene.value.dots.find(d => d.id === edge.to)!
  const dx = b.x - a.x, dy = b.y - a.y
  if (edge.lane === 'direct') {
    const len = Math.hypot(dx,dy)||1
    const end = edge.arrow ? 27 : 22
    return `M${a.x+22*dx/len} ${a.y+22*dy/len} L${b.x-end*dx/len} ${b.y-end*dy/len}`
  }
  if (edge.lane === 'ring') {
    if (!dx && !dy) return `M${a.x-18} ${a.y-13} c-45 -63 81 -63 37 -3`
    const length = Math.hypot(dx, dy)
    const u = dx / length, v = dy / length
    return `M${a.x+22*u} ${a.y+22*v} Q${(a.x+b.x)/2+24*v} ${(a.y+b.y)/2-24*u} ${b.x-26*u} ${b.y-26*v}`
  }
  if (edge.lane) {
    const sign = edge.lane === 'next' ? -1 : 1
    if (Math.abs(dx) > 110) {
      const y = a.y + 19*sign
      return `M${a.x} ${y} q${dx/2} ${sign*105} ${dx} ${sign*6}`
    }
    const y = a.y + 8*sign
    return `M${a.x-28*sign} ${y} H${b.x+34*sign}`
  }
  if (dy === 0 && Math.abs(dx) > (edge.arrow ? 98 : 200)) {
    const bend = a.y > 100 ? 64 : -59
    const offset = edge.arrow ? -1 : Math.sign(bend)
    const y = a.y + offset * 19
    const cx = (a.x + b.x) / 2
    const cy = y + (edge.arrow ? -90 : bend)
    return 'M' + (a.x + Math.sign(dx) * 14) + ' ' + y + ' Q' + cx + ' ' + cy + ' ' + (b.x - Math.sign(dx) * 14) + ' ' + (y + 5 * offset)
  }
  if (!edge.arrow) return 'M' + a.x + ' ' + a.y + ' L' + b.x + ' ' + b.y
  if (dy !== 0) return 'M' + a.x + ' ' + (a.y + Math.sign(dy)*21) + ' Q' + b.x + ' ' + ((a.y + b.y) / 2) + ' ' + b.x + ' ' + (b.y - Math.sign(dy)*26)
  return 'M' + (a.x + Math.sign(dx)*28) + ' ' + a.y + ' H' + (b.x - Math.sign(dx)*34)
}
</script>

<template>
  <div class="scroll-plot" ref="plot">
    <svg v-if="scene.dots.length" :class="{ compact: frame.compact }" :viewBox="'0 -28 ' + width + ' ' + (height+38)"
      :style="{width: width+'px', minWidth: Math.round(width*(width<500 ? .66 : .74))+'px'}" role="img" :aria-label="frame.message">
      <defs><marker :id="uid" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10Z" fill="context-stroke"/>
      </marker></defs>
      <path v-for="(t,i) in scene.trails" :key="'trail'+i" :d="'M'+t.x+' '+t.y+' Q'+(t.x+t.u)/2+' '+((t.y+t.v)/2+2*t.bend)+' '+t.u+' '+t.v"
        fill="none" stroke="var(--blue)" stroke-width="2.3" stroke-dasharray="4 4" :opacity="t.alpha"/>
      <path v-for="edge in scene.edges" :opacity="edge.alpha" :pathLength="1" :key="edge.from+'-'+edge.to" :d="path(edge)" fill="none"
        :stroke="edge.hot ? 'var(--vp-c-brand-1)' : edge.lane==='prev' ? 'var(--blue)' : 'var(--wire)'" :stroke-width="edge.hot ? 3 : 1.8"
        :stroke-dasharray="edge.draw!==undefined ? edge.draw+' 1' : edge.lane==='prev' ? '.09 .06' : undefined"
        :marker-end="edge.arrow ? 'url(#'+uid+')' : undefined"/>
      <text v-for="edge in edgeLabels" :key="'bit'+edge.from+'-'+edge.to" :x="edge.x" :y="edge.y"
        text-anchor="middle" fill="var(--vp-c-text-1)" stroke="var(--paper)" stroke-width="6"
        paint-order="stroke" font-size="14">{{edge.label}}</text>
      <path v-if="route" :d="route" pathLength="1" :stroke-dasharray="(1-(1-motion)**3)+' 1'" stroke="var(--blue)" :opacity="1-motion" fill="none" stroke-width="3" stroke-linecap="round"/>
      <g v-for="dot in scene.dots" :opacity="dot.alpha" :key="dot.id" :class="['dot',dot.tone]" :style="{transform:'translate('+dot.x+'px,'+dot.y+'px) scale('+(dot.scale??1)+')'}">
        <rect :x="frame.wide ? -64 : frame.compact ? -18 : frame.round ? -22 : -28" :width="frame.wide ? 128 : frame.compact ? 36 : frame.round ? 44 : 56" y="-21" height="42" :rx="frame.round ? 21 : 8"/>
        <text y="6" :font-size="dot.label.length > 3 ? 14 : 17">{{ dot.label }}</text>
        <text v-if="dot.note" class="note" :y="frame.round || !frame.edges ? 39 : 43">{{ dot.note }}</text>
      </g>
      <g v-if="scene.transfer" :transform="'translate('+scene.transfer.x+' '+scene.transfer.y+')'" :opacity="scene.transfer.alpha">
        <rect x="-23" y="-18" width="46" height="36" rx="7" fill="var(--vp-c-brand-1)"/>
        <text y="5" fill="var(--vp-c-bg)" font-size="15" font-weight="700" text-anchor="middle">{{scene.transfer.label}}</text>
      </g>
      <g v-if="focus" class="pointer" :transform="'translate('+focus.x+' '+focus.y+')'" aria-hidden="true">
        <rect :x="-pad" :width="pad*2" y="-25" height="50" :rx="frame.round?25:10" fill="none" stroke="var(--blue)" stroke-width="1.8"/>
        <path d="M-6 -37 H6 L0 -28 Z" fill="var(--blue)"/>
        <text v-if="frame.action?.tag && focus.y<=76 && motion>.65" y="-41" fill="var(--blue)" text-anchor="middle" stroke="var(--paper)" stroke-width="5" paint-order="stroke" font-size="12" font-weight="700">{{frame.action.tag}}</text>
      </g>
    </svg>
    <div v-else class="empty">∅　空结构</div>
  </div>
</template>
