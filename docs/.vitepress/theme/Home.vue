<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { tree } from '../lab/tree'
import { runTrace } from '../lab/model'
import Diagram from './Diagram.vue'
const selected = ref(1)
const order = computed(() => runTrace(tree.variants[selected.value*2], '4 2 6 1 3 5 7').filter(f=>f.message.startsWith('输出')))
const step = ref(2)
import { chapters, href } from '../catalog'
</script>
<template>
  <main class="atlas">
    <section class="intro">
      <div class="intro-text">
        <div class="eyebrow">数据结构　/　C++</div>
        <h1>结构手记</h1>
        <p>看清每一步，再自己写出来。</p>
        <div class="jump"><a class="primary" :href="withBase('/interfaces.html')">从接口开始 →</a>
          <a :href="withBase('/practice.html')">默写练习</a></div>
      </div>
      <div class="sample">
        <div class="lab-head"><strong>二叉树遍历</strong><div class="choices">
          <button v-for="(v,i) in ['前序','中序','后序']" :key="v" :aria-pressed="selected===i" @click="selected=i;step=0">{{v}}</button>
        </div></div>
        <Diagram :frame="order[step]"/>
        <div class="sequence">
          <span>访问顺序</span>
          <button v-for="(f,i) in order" :key="i" :class="{past:i<step, current:i===step}" :aria-label="'第 '+(i+1)+' 步'" @click="step=i">{{f.dots.find(d=>d.tone==='blue')?.label}}</button>
          <button aria-label="访问下一个结点" @click="step=(step+1)%7">→</button>
        </div>
      </div>
    </section>
    <h2>数据结构</h2>
    <div class="groups">
      <section v-for="c in chapters.filter(c=>!c.section)" :key="c.title">
        <h3>{{c.title}}</h3>
        <a v-for="(name,id) in c.topics" :key="id" :href="withBase(href(id))">{{name}} <span>↗</span></a>
        <div v-if="c.problems" class="applications">
          <strong>应用与题型</strong>
          <a v-for="(name,id) in c.problems" :key="id" :href="withBase(href(id))">{{name}}</a>
        </div>
      </section>
    </div>
    <h2>算法与专项复习</h2>
    <div class="groups">
      <section v-for="c in chapters.filter(c=>c.section)" :key="c.title">
        <h3>{{c.title}}</h3>
        <a v-for="(name,id) in c.topics" :key="id" :href="withBase(href(id))">{{name}} <span>↗</span></a>
      </section>
    </div>
  </main>
</template>
