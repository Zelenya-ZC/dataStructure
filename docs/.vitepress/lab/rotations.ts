import { drawForest } from './forest'
import type { Frame, Variant, Tone } from './model'

type Side = 'left'|'right'
type Link = { left?:Node, right?:Node }
type Node = Link & { id:number, label:string, key:number, red:boolean, level:number }
type Mode = 'bst'|'avl'|'red'|'aa'|'splay'
const height = (p?:Node):number => p ? 1+Math.max(height(p.left),height(p.right)) : 0
const bf = (p:Node) => height(p.left)-height(p.right)

export function simulation(mode:Mode, action:'insert'|'erase'|'find'='insert'):Variant['trace'] {
  return (input,key) => {
    const head:Link={}
    const nodes:Node[]=[]
    const frames:Frame[]=[]
    let logging=action==='insert'
    let current=0
    function show(line:number,message:string,active?:Node) {
      if(!logging)return
      const scene=drawForest(head.left?[head.left]:[],n=>{
        const node=nodes[n.id]
        let note='',tone:Tone|undefined=node===active?'blue':undefined
        if(mode==='avl')note='BF '+bf(node)
        if(mode==='aa')note='层 '+node.level
        if(mode==='red'){
          note=node.red?'红':'黑'
          if(node.red)tone='red'
        }
        return {note,tone}
      })
      frames.push({...scene,line,message,rows:[['当前键',String(current)],['树高',String(height(head.left))]]})
    }
    function rotate(parent:Link,side:Side,up:Side,line:number,reason:string) {
      const down=up==='left'?'right':'left'
      const p=parent[side]!,q=p[up]!
      const row=mode==='avl'&&action==='erase'?14:line
      show(row,reason+'，提升 '+q.key+'。',p)
      p[up]=q[down]
      q[down]=p
      parent[side]=q
      if(mode==='red'){q.red=p.red;p.red=true}
      show(row,(up==='left'?'右旋':'左旋')+'完成，原根 '+p.key+' 成为 '+q.key+' 的'+(down==='right'?'右':'左')+'孩子。',q)
    }
    function fix(parent:Link,side:Side){
      let p=parent[side]
      if(!p)return
      if(mode==='avl'){
        const diff=bf(p)
        if(Math.abs(diff)<2)return
        const heavy=diff>0?'left':'right',other=diff>0?'right':'left'
        const inner=bf(p[heavy]!)*diff<0
        const type=diff>0?(inner?'LR':'LL'):(inner?'RL':'RR')
        if(inner)rotate(p,heavy,other,diff>0?4:8,type+' 先消除内侧弯折')
        rotate(parent,side,heavy,diff>0?5:9,type+' 调整失衡根')
      }
      if(mode==='red'){
        if(p.right?.red&&!p.left?.red)rotate(parent,side,'right',3,'孤立右红边改成左倾')
        p=parent[side]!
        if(p.left?.red&&p.left.left?.red)rotate(parent,side,'left',4,'出现连续两条左红边')
        p=parent[side]!
        if(p.left?.red&&p.right?.red){
          p.red=!p.red
          p.left.red=p.right.red=false
          show(5,'两个红孩子变黑，红色上移一层。',p)
        }
      }
      if(mode==='aa'){
        if(p.left?.level===p.level)rotate(parent,side,'left',2,'skew 消除左水平边')
        p=parent[side]!
        if(p.right?.right?.level===p.level){
          rotate(parent,side,'right',4,'split 消除连续右水平边')
          parent[side]!.level++
          show(5,'新根层级加一。',parent[side])
        }
      }
    }
    function insert(parent:Link,side:Side,v:number) {
      const p=parent[side]
      if(!p){
        const created={id:nodes.length,label:String(v),key:v,level:1,red:mode==='red'}
        nodes.push(created)
        parent[side]=created
        show(mode==='bst'?2:1,'在空链接上创建 '+v+'。',created)
        return
      }
      if(v===p.key){show(1,'已有相同关键字，集合中只保留一个。',p);return}
      const dir=v<p.key?'left':'right'
      show(mode==='bst'?(dir==='left'?3:4):1,'比较 '+v+' 与 '+p.key+'，向'+(dir==='left'?'左':'右')+'下降。',p)
      insert(p,dir,v)
      fix(parent,side)
    }
    function erase(parent:Link,side:Side,v:number) {
      const p=parent[side]
      if(!p){show(2,'没有找到该键。');return}
      if(p.key!==v){
        show(v<p.key?3:4,'继续寻找 '+v+'。',p)
        erase(p,v<p.key?'left':'right',v)
      }else if(!p.left||!p.right){
        parent[side]=p.left??p.right
        show(7,'摘下 '+v+'，由唯一孩子或空指针接替。',parent[side])
      }else{
        let next=p.right
        while(next.left)next=next.left
        show(10,'右子树最小值 '+next.key+' 是中序后继。',next)
        p.key=next.key
        p.label=next.label
        show(11,'复制后继键，再删除后继原结点。',p)
        erase(p,'right',next.key)
      }
      fix(parent,side)
    }
    function access(){
      const path:{parent:Link,side:Side}[]=[]
      let parent:Link=head,side:Side='left'
      while(parent[side]){
        const p:Node=parent[side]!
        path.push({parent,side})
        show(2,'访问 '+p.key+'。',p)
        if(p.key===key)break
        parent=p
        side=key<p.key?'left':'right'
      }
      const last=path.at(-1)
      const node=last?.parent[last.side]
      show(3,node?.key===key?'目标命中。':'未命中，搜索到达空链接。',node)
      if(mode!=='splay')return
      while(path.length>1){
        const x=path.pop()!,p=path.pop()!
        const g=path.at(-1)
        if(!g){rotate(p.parent,p.side,x.side,4,'Zig 单旋');break}
        if(x.side===p.side){
          rotate(g.parent,g.side,p.side,6,'Zig-Zig 先提升父亲')
          rotate(g.parent,g.side,x.side,7,'再提升访问结点')
        }else{
          rotate(p.parent,p.side,x.side,9,'Zig-Zag 第一次提升访问结点')
          rotate(g.parent,g.side,p.side,10,'再提升一次')
        }
      }
    }
    for(const v of input) {
      current=v
      insert(head,'left',v)
      if(mode==='red'&&head.left){
        head.left.red=false
        show(1,'根染黑，本次插入完成。',head.left)
      }
    }
    logging=true
    if(action==='insert')show(1,'插入完成，中序遍历得到递增序列。',head.left)
    else{
      current=key
      show(1,'初始树已按输入顺序建好，准备处理目标键 '+key+'。')
      if(action==='erase')erase(head,'left',key)
      else access()
    }
    return frames
  }
}
