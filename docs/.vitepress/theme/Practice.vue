<script setup lang="ts">
import { computed, ref } from 'vue'
import { lessons } from '../lab'
import { withBase } from 'vitepress'
import { chapters } from '../catalog'
const query=ref('')
const sections=computed(()=>chapters.flatMap(c=>[c.topics,c.problems].map((links,i)=>({
  name:c.title+(i?' · 应用与题型':''),
  entries:Object.entries(links||{}).filter(([id,name])=>{
    const lesson=lessons[id]
    return lesson && [name,lesson.name,id,...lesson.variants.map(v=>v.title)].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())
  })
}))).filter(s=>s.entries.length))
const visible=computed(()=>sections.value.flatMap(s=>s.entries))
const exerciseCount=computed(()=>visible.value.reduce((n,[id])=>n+lessons[id].variants.length,0))
</script>
<template>
  <div class="practice">
    <div class="fields">
      <label>筛选主题 <input type="text" v-model="query" placeholder="如 链栈、旋转、BFS" /></label>
      <small>{{visible.length}} 个主题 · {{exerciseCount}} 种练习</small>
    </div>
    <template v-for="section in sections" :key="section.name">
      <h3>{{section.name}}</h3>
      <section v-for="[id,name] in section.entries" :key="id">
        <a :href="withBase('/'+id+'.html')">{{ name }}</a>
        <div class="choices">
          <a v-for="(v,i) in lessons[id].variants" :key="i" :href="withBase('/'+id+'.html?recall=1&v='+i+'#lab')">{{ v.title }}</a>
        </div>
      </section>
    </template>
    <p v-if="!visible.length">没有匹配的练习，请换一个关键词。</p>
  </div>
</template>
