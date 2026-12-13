<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { lessons } from '../lab'
import { runTrace } from '../lab/model'
import Readout from './Readout.vue'
import Diagram from './Diagram.vue'
const props = defineProps<{ topic: string }>()
const lesson = lessons[props.topic]
const sample = ref(Object.keys(lesson.cases)[0])
const left = ref(0)
const right = ref(['tree','stackOps','queueOps'].includes(props.topic) ? 2 : 1)
const step = ref(0)
const tracks = computed(() => [left.value, right.value].map(id => {
  const v = lesson.variants[id]
  const frames = runTrace(v, lesson.cases[sample.value], lesson.caseTargets?.[sample.value] ?? lesson.param?.[1])
  const visits = frames.filter(f => f.message.startsWith('输出') || f.message.startsWith('取队首'))
  return { title:v.title, frames:props.topic==='tree' && visits.length ? visits : frames }
}))
const script=computed(()=>tracks.value[0].frames[0]?.action?.commands)
const last=computed(()=>script.value?.length??(Math.max(...tracks.value.map(t=>t.frames.length))-1))
function current(frames:ReturnType<typeof runTrace>){
  return script.value?frames.filter(f=>(f.action?.index??-1)<step.value).at(-1)??frames[0]:frames[Math.min(step.value,frames.length-1)]
}
watch(tracks,()=>step.value=0,{flush:'sync'})
</script>
<template>
  <div class="compare">
    <div class="controls">
      <select v-model="sample" aria-label="对比输入"><option v-for="(_,name) in lesson.cases" :key="name">{{name}}</option></select>
      <select v-model.number="left" aria-label="左侧实现"><option v-for="(v,i) in lesson.variants" :value="i" :key="i">{{v.title}}</option></select>
      <select v-model.number="right" aria-label="右侧实现"><option v-for="(v,i) in lesson.variants" :value="i" :key="i">{{v.title}}</option></select>
    </div>
    <div class="comparison-state" v-if="script">{{step===0?'初始状态':'已执行第 '+step+' 条指令　'+script[step-1]}}　·　按完整操作同步</div>
    <div class="duo">
      <section v-for="(track,i) in tracks" :key="i">
        <strong>{{track.title}}</strong>
        <template v-for="f in [current(track.frames)]" :key="track.title">
          <Diagram :frame="f"/>
          <Readout :frame="f"/>
          <small>{{f.message}}</small>
        </template>
      </section>
    </div>
    <div class="controls">
      <button :disabled="!step" @click="step--">同步上一步</button>
      <input type="range" min="0" :max="last" v-model.number="step" aria-label="同步步骤">
      <button :disabled="step===last" @click="step++">同步下一步</button>
    </div>
  </div>
</template>
<style scoped>
.comparison-state {font-size:13px;color:var(--vp-c-brand-1);text-align:center;margin-top:12px}
.duo {display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin:16px 0}
.duo section {border:1px solid var(--rule); border-radius:10px; overflow:hidden}
.duo :deep(svg:not(.compact)) {min-width:0!important}
.duo :deep(.scroll-plot) {min-height:95px}
.duo strong,.duo small {display:block; padding:8px 12px}
@media(max-width:740px){.duo {grid-template-columns:1fr}}
</style>
