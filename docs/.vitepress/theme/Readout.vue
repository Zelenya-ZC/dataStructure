<script setup lang="ts">
import {computed} from 'vue'
import type {Frame} from '../lab/model'
const props=defineProps<{frame:Frame,previous?:Frame}>()
const rows=computed(()=>{
 const old=new Map(props.previous?.rows)
 return props.frame.rows?.map(([key,value])=>{
   const before=old.get(key)
   const tokens=(s:string)=>s.trim().split(/\s+/)
   const cells=tokens(value)
   const track=/^(调用栈|显式栈|队列|待处理栈|输出|读出记录|已出队|访问顺序|前驱|距离|入度|顶点|最早时刻|最迟时刻|检查下标|父数组|底 → 顶|首 → 尾)$/.test(key)
   return {key,value,before,changed:before!==undefined&&before!==value,
     cells:track&&cells.length<19&&cells.every(c=>c.length<9)?cells.map((c,i)=>({c,diff:before!==undefined&&tokens(before)[i]!==c})):null}
 })
})
</script>
<template>
  <div v-if="frame.panel" class="memory">
    <span>{{frame.panel.label}}</span>
    <div :style="{gridTemplateColumns:frame.panel.columns?'repeat('+frame.panel.columns+', minmax(0,1fr))':'repeat(auto-fit,minmax(82px,1fr))'}">
      <b v-for="(cell,i) in frame.panel.cells" :key="i" :class="{modified:frame.panel.active===i}">{{cell}}</b>
    </div>
    <i v-if="!frame.panel.cells.length">∅</i>
  </div>
  <div v-if="rows?.length" class="readout">
    <div v-for="r in rows" :key="r.key" :class="{changed:r.changed}">
      <span>{{r.key}}</span>
      <b v-if="r.cells" class="cells"><i v-for="({c,diff},i) in r.cells" :key="i+'-'+c" :class="{modified:diff}">{{c}}</i></b>
      <b v-else><small v-if="r.changed && r.before && r.before.length<=9 && r.value.length<=12">{{r.before}} → </small>{{r.value}}</b>
    </div>
  </div>
</template>
<style scoped>
.memory{font-size:12px;color:var(--vp-c-text-2);padding:10px 16px;border-top:1px solid var(--rule)}
.memory div{display:grid;gap:3px;margin-top:5px}
.memory b,.cells i{font:500 13px/1.55 var(--vp-font-family-mono);color:var(--vp-c-text-1);padding:2px 6px;background:var(--vp-c-bg-soft);text-align:center;border-radius:4px;overflow-wrap:anywhere}
.cells{display:flex;flex-wrap:wrap;gap:3px;min-width:0}
.cells i{min-width:28px;background:var(--vp-c-bg);border:1px solid var(--rule)}
.readout div{align-items:center;padding:2px 0}
.readout small{font-size:12px;color:var(--vp-c-text-2);font-weight:400}
.readout .changed>span{color:var(--vp-c-brand-1);font-weight:650}
.memory .modified,.cells .modified{background:var(--vp-c-brand-soft);border-color:var(--vp-c-brand-1);color:var(--vp-c-brand-1)}
</style>
