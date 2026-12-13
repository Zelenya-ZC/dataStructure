<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import Readout from './Readout.vue'
import Operations from './Operations.vue'
import { lessons } from '../lab'
import Diagram from './Diagram.vue'
import { runTrace } from '../lab/model'
const props = defineProps<{ topic: string }>()
const lesson = lessons[props.topic]
const index = ref(0)
const variant = computed(() => lesson.variants[index.value])
const raw = ref(Object.values(lesson.cases)[0])
const target = ref(lesson.param?.[1] ?? 0)
const value = ref(9)
function preset(label: string) {
  raw.value = lesson.cases[label]
  target.value = lesson.caseTargets?.[label] ?? lesson.param?.[1] ?? 0
  value.value = 9
  move(0)
}
const cursor = ref(0)
const playing = ref(false)
const mode = ref(0)
const speed = ref(1)
const focus = ref(0)
const picker=ref<HTMLDetailsElement>()
const selectedCase=computed(()=>Object.entries(lesson.cases).find(([name,v])=>v===raw.value && (lesson.caseTargets?.[name]??lesson.param?.[1]??0)===target.value)?.[0]??'')
function choose(i:number){
  index.value=i
  if(picker.value)picker.value.open=false
}
const drafts = ref<Record<number, string>>({})
const result = computed(() => {
  try {
    return { frames: runTrace(variant.value, raw.value, target.value, value.value), error: '' }
  } catch (e) { return { frames: [], error: (e as Error).message } }
})
const last = computed(() => result.value.frames.length - 1)
const frame = computed(() => result.value.frames[cursor.value])
const lines = computed(() => variant.value.code.split('\n'))
let timer: ReturnType<typeof setInterval>
function pause() {
  clearInterval(timer)
  playing.value = false
}
function move(i: number) {
  pause()
  cursor.value = i
  focus.value = 0
}
function play() {
  if (playing.value) return pause()
  if (cursor.value >= last.value) move(0)
  playing.value = true
  focus.value = 0
  timer = setInterval(() => {
    if (cursor.value < last.value) cursor.value++
    if (cursor.value >= last.value) pause()
  }, 1080 / speed.value)
}
watch(speed, () => { if (playing.value) { pause(); play() } })
watch([raw, target, index, value], () => move(0), { flush: 'sync' })
watch(mode, pause)
onUnmounted(pause)
onMounted(() => {
  const query = new URLSearchParams(location.search)
  if (query.has('recall')) mode.value = 2
  const id = Number(query.get('v'))
  if (Number.isInteger(id) && lesson.variants[id]) index.value = id
})
const previous=computed(()=>result.value.frames[cursor.value-1])
function jump(index:number){
 const position=result.value.frames.findIndex(f=>f.action?.index===index)
 if(position>=0)move(position)
}
</script>
<template>
  <Operations :topic="topic" />
  <section class="lab">
    <details v-if="lesson.variants.length>1" ref="picker" class="variant">
      <summary>
        <span><small>运算与实现 · 共 {{lesson.variants.length}} 种</small><strong>{{variant.title}}</strong></span>
        <b>切换写法与运算</b>
      </summary>
      <button v-for="(v,i) in lesson.variants" :key="v.title" :aria-pressed="index===i" @click="choose(i)">
        <span>{{String(i+1).padStart(2,'0')}}</span><strong>{{v.title}}</strong><small>{{v.prompt}}</small>
      </button>
    </details>
    <div v-else class="single-title">{{variant.title}}</div>
    <div class="lab-head">
      <label v-if="mode!==2" class="select-label">样例
        <select :value="selectedCase" @change="preset(($event.target as HTMLSelectElement).value)">
          <option value="" disabled>自定义</option>
          <option v-for="(_,name) in lesson.cases" :key="name" :value="name">{{name}}</option>
        </select>
      </label>
      <label class="select-label">练习方式
        <select v-model.number="mode">
          <option :value="0">推演与实现</option><option :value="1">隐藏代码</option><option :value="2">默写</option>
        </select>
      </label>
    </div>
    <template v-if="mode!==2">
      <div class="stage">
        <div class="settings">
          <div class="fields">
            <label>输入 <input type="text" v-model="raw" placeholder="空" spellcheck="false"></label>
            <label v-if="lesson.param && (topic!=='list'||index!==0)">{{ lesson.param[0] }} <input v-model.number="target" type="number" min="-99" max="99"></label>
            <label v-if="'valueLabel' in variant && variant.valueLabel">{{ variant.valueLabel }} <input v-model.number="value" type="number" min="-99" max="99"></label>
          </div>
          <small>{{ lesson.hint || '空格分隔，最多 12 个两位以内的整数。' }}</small>
        </div>
        <div v-if="result.error" role="alert" class="error">{{ result.error }}</div>
        <template v-else-if="frame">
          <div class="command-tape" v-if="frame.action?.commands.length">
            <span>操作序列</span>
            <button v-for="(item,i) in frame.action.commands" :key="i" :aria-current="frame.action.index===i?'step':undefined"
              :class="{past:i<frame.action.index}" :title="'跳到第 '+(i+1)+' 个操作'" @click="jump(i)">{{item}}</button>
          </div>
          <div class="cue" aria-live="polite"><b>{{cursor+1}} / {{last+1}}</b>{{frame.message}}</div>
          <Diagram :key="index+'-'+raw+'-'+target+'-'+value" :frame="frame" :speed="speed"/>
          <Readout :frame="frame" :previous="previous"/>
          <div class="transport">
            <input aria-label="步骤" type="range" min="0" :max="last" :value="cursor" @input="move(Number(($event.target as HTMLInputElement).value))"/>
            <div class="controls">
              <button @click="move(0)">重置</button>
              <button :disabled="!cursor" @click="move(cursor-1)">上一步</button>
              <button class="primary" :disabled="last===0" @click="play">{{ playing ? '暂停' : cursor===last ? '重播' : '播放' }}</button>
              <button :disabled="cursor>=last" @click="move(cursor+1)">下一步</button>
              <select aria-label="播放速度" v-model.number="speed"><option v-for="s in [0.5,1,1.5,2,3]" :key="s" :value="s">{{s}}×</option></select>
            </div>
          </div>
        </template>
      </div>
    </template>
    <div class="ask" v-if="mode===2 || drafts[index]">
      <strong>{{mode===2 ? '默写题' : '我的实现'}}</strong><p>{{ variant.prompt }}</p><code>{{ lines[0] }}</code>
      <textarea v-model="drafts[index]" rows="9" aria-label="默写区" spellcheck="false" placeholder="在此默写，也可以在纸上写。离开页面会清空草稿。" />
      <template v-if="mode===2">
      <button class="primary" @click="mode=0">展开核对</button>
      </template>
    </div>
    <template v-if="mode!==2">
      <div class="subhead">实现关键点 <small>C++17</small></div>
      <p v-if="!drafts[index]" class="task-context">{{ variant.prompt }}</p>
      <div class="implementation" :class="{ recall: mode===1 }">
        <div class="tips">
          <button v-for="[line,title,body] in variant.tips" :key="title" :aria-pressed="focus===line"
            @click="pause(); focus=focus===line ? 0 : line">
            <strong>{{ title }}</strong><span>{{ body }}</span>
          </button>
        </div>
        <div v-if="mode===0" class="snippet" tabindex="0">
          <div v-for="(line,i) in lines" :key="i" :class="{ active: (focus || frame?.line) === i+1 }"><em>{{i+1}}</em>{{line}}</div>
        </div>
      </div>
    </template>
  </section>
</template>
