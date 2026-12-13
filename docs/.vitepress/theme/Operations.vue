<script setup lang="ts">
import { ref, computed } from 'vue'
import { withBase } from 'vitepress'
import { families,contracts,contractFor,order,verbs,type Verb } from '../lab/contracts'
const props=defineProps<{topic?:string}>()
const current=computed(()=>contractFor(props.topic||''))
const filter=ref<Verb|''>('')
const visible=computed(()=>contracts.filter(c=>!filter.value||c.ops[filter.value]))
</script>
<template>
  <details v-if="current" class="ops">
    <summary><strong>接口 · {{current.name}}</strong><span>{{current.rule}}</span></summary>

    <template v-for="(list,family) in families" :key="family"><dl v-if="list.some(v=>current?.ops[v])"><strong>{{family}}</strong><template v-for="v in list" :key="v"><template v-if="current.ops[v]">
      <dt>{{v}}</dt><dd>{{current.ops[v]}}</dd>
    </template></template></dl></template>
    <a :href="withBase('/interfaces.html')">跨结构对照同类运算 →</a>
  </details>
  <div v-else-if="!topic" class="atlas-ops">
    <label>对照行为 <select v-model="filter"><option value="">全部运算</option><optgroup v-for="(list,family) in families" :key="family" :label="family"><option v-for="v in list" :key="v" :value="v">{{v}} · {{verbs[v]}}</option></optgroup></select></label>
    <p v-if="filter">{{verbs[filter]}}　共 {{visible.length}} 组</p>
    <article v-for="c in visible" :key="c.name">
      <a :href="withBase('/'+c.topics[0]+'.html')">{{c.name}} ↗</a>
      <p v-if="!filter">{{c.rule}}</p>
      <dl><template v-for="v in order" :key="v"><template v-if="(!filter||filter===v)&&c.ops[v]">
        <dt>{{v}}</dt><dd>{{c.ops[v]}}</dd>
      </template></template></dl>
    </article>
  </div>
</template>
<style scoped>
.ops,.atlas-ops article{border-top:1px solid var(--rule);padding:14px 0;font-size:14px}
.ops{border-bottom:1px solid var(--rule);margin:22px 0 26px}
.ops summary{cursor:pointer;color:var(--vp-c-brand-1);line-height:1.8}
.ops summary span{display:block;margin-left:17px;font-size:13px;color:var(--vp-c-text-2)}
.ops[open] summary span{display:none}
.atlas-ops article>a{font-weight:650;font-size:17px}
.atlas-ops label{display:block;margin:18px 0;font-weight:600}
.atlas-ops select{max-width:100%;padding:8px;border:1px solid var(--rule);border-radius:6px;appearance:auto;background:var(--vp-c-bg);font-size:14px}
.ops p,.atlas-ops p{margin:8px 0;color:var(--vp-c-text-2)}
dl{display:grid;grid-template-columns:48px 1fr;line-height:1.85;gap:6px;margin:12px 0;overflow-wrap:anywhere}
dl strong{grid-column:1/-1;font-size:12px;color:var(--vp-c-text-2);letter-spacing:.08em;border-top:1px solid var(--rule);padding-top:10px}
dt{font-weight:bold;color:var(--vp-c-brand-1)}
dd{margin:0}
</style>
