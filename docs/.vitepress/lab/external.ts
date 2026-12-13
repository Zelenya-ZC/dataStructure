import {records,strip,commonCases,type Frame,type Lesson,type Variant} from './model'
function external(merge:boolean):Variant['trace']{
  return input=>{
    const a=records(input),frames:Frame[]=[],out:typeof a=[]
    const runs:(typeof a)[]=[]
    let active=a.slice(0,3),frozen:typeof a=[],pos=active.length
    const cmp=(x:typeof a[number],y:typeof a[number])=>x.value-y.value||x.id-y.id
    const labels=(b:typeof a)=>b.map(x=>x.label).join(' ')||'—'
    function show(line:number,message:string){
      const dots=strip(a.map(v=>v.label),{},k=>out.includes(a[k])?'green':frozen.includes(a[k])?'purple':active.includes(a[k])?'blue':undefined)
      frames.push({line,message,dots,rows:[[merge?'各路首项':'活动区',labels(active)],merge?['输出',labels(out)]:['冻结区',labels(frozen)],
        ['归并段',runs.map((r,i)=>(i+1)+' 〔'+labels(r)+'〕').join('  ')||'—']]})
    }
    while(active.length){
      const run:typeof a=[]
      runs.push(run)
      while(active.length){
        active.sort(cmp)
        if(!merge)show(3,'在活动区取最小项 '+active[0].label+'。')
        const x=active.shift()!
        run.push(x)
        if(!merge)out.push(x)
        if(pos<a.length){
          const v=a[pos++],defer=v.value<x.value
          ;(defer?frozen:active).push(v)
          if(!merge)show(6,defer?'新项 '+v.label+' 比刚输出的小，留给下一段。':'新项 '+v.label+' 可进入本段。')
        }else if(!merge)show(4,'输入读完，继续排空活动区。')
      }
      active=frozen;frozen=[]
      if(!merge)show(9,'本段结束，解冻下一段。')
    }
    if(merge){
      active=runs.map(r=>r[0])
      while(active.length){
        const x=active.slice().sort(cmp)[0],i=runs.findIndex(r=>r[0]===x)
        show(5,'取第 '+(i+1)+' 路首项 '+x.label+'。')
        out.push(runs[i].shift()!)
        active=runs.flatMap(r=>r.slice(0,1))
        show(7,'只从胜出的一路补充，耗尽则撤掉该路。')
      }
    }
    show(1,merge?'多路归并结束。':'初始归并段生成完毕。')
    return frames
  }
}
export const externalSort:Lesson={name:'外部排序',cases:{'分成三段':'8 6 9 2 1 5 0 4 3 7','相等边界':'4 4 4 4 1 2 4',...commonCases},
 hint:'内存工作区可放 3 条记录。蓝色为候选，紫色为冻结，绿色为已输出。多路归并从同一输入生成的初始段开始。',variants:[{
  title:'置换选择',prompt:'live 和 nextRun 为按键和原序号排序的小根堆，live 已预读至多三项。生成初始段。',
  code:`while (!live.empty()) {
  while (!live.empty()) {
    auto x=live.top(); live.pop();
    write(x);
    if (read(y))
      (y.key<x.key?nextRun:live).push(y);
  }
  finishRun();
  live.swap(nextRun);
}`,
  tips:[[3,'每次只从活动记录选最小项','已冻结的记录本段不能再次参选。'],[6,'相等仍可接在本段','仅当新键小于最近输出键才冻结。'],[9,'活动区空才换段','输入耗尽仍要输出剩余记录。']],trace:external(false)
 },{
  title:'多路归并',prompt:'q 是按键和原序号比较的小根堆，每项附来源段编号，read 从对应的段读取下一项。',
  code:`for (int i=0;i<k;++i)
  if (read(i,x)) q.push({x,i});
while (!q.empty()) {
  auto t=q.top(); q.pop();
  write(t.record);
  int i=t.source;
  if (read(i,x)) q.push({x,i});
}`,
  tips:[[2,'只让非空段参赛','每一段内部已有序，最小值只可能是段首。'],[6,'随记录保存来源段','每步只补一个段，其余段的首项保留。'],[7,'空段不补虚构的最大键','所有段耗尽后队列自然为空。']],trace:external(true)
 }]}
