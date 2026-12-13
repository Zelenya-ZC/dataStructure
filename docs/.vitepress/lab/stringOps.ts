import type {Dot,Edge,Frame,Lesson,TextVariant} from './model'
function stringStorage(block:boolean):TextVariant{
  return {title:block?'块链串 · 分裂与接合':'顺序串 · 连续字符',prompt:block?'块容量为 3，cut(i) 在字符边界 i 切开块，返回右段入口的引用。实现插入、删除、取子串。':'s 存放连续字符，n 为逻辑长度。输入片段是独立副本，追加调用 insert(n,t)。',
    code:block?`Node*& cut(int i) {
  Node** p=&head;
  while (*p && i>=(*p)->len) { i-=(*p)->len; p=&(*p)->next; }
  if (!i) return *p;
  split(*p,i); return (*p)->next;
}
void insert(int i,string t) {
  if (i<0 || i>n || t.empty()) return;
  Node*& p=cut(i);
  p=makeBlocks(t,p); n+=t.size();
  compact();
}
void remove(int i,int k) {
  if (i<0 || i>=n || k<=0) return;
  k=min(k,n-i); Node* stop=cut(i+k);
  Node*& p=cut(i);
  while (p!=stop) { auto q=p; p=p->next; delete q; }
  n-=k; compact();
}
string sub(int i,int k) {
  string t;
  for (auto p=head;p && k>0;p=p->next)
    for(int j=0;j<p->len && k>0;++j)
      if(i>0) --i; else { t+=p->a[j]; --k; }
  return t;
}`:`void insert(int i,string t) {
  if(i<0 || i>n) return;
  int k=t.size(); s.resize(n+k);
  for(int j=n-1;j>=i;--j) s[j+k]=s[j];
  copy(t.begin(),t.end(),s.begin()+i); n+=k;
}
void remove(int i,int k) {
  if(i<0 || i>=n || k<=0) return;
  k=min(k,n-i);
  for(int j=i+k;j<n;++j) s[j-k]=s[j];
  n-=k; s.resize(n);
}
string sub(int i,int k) {
  if(i<0 || i>=n || k<=0) return {};
  return string(s.begin()+i,s.begin()+i+min(k,n-i));
}`,
    tips:block?[[3,'边界在块末时前进到下一块','块内偏移归零，无需分裂。'],[10,'新块链的尾接右段','makeBlocks 将输入每三项打包，末块指向原后继。'],[15,'先切右界，记住停止地址','再切左界，左闭右开地释放完整块。'],[18,'短块能装下才合并','compact 扫描相邻块，长度和不超过 3 才合并。']]:
     [[4,'向右搬从末尾开始','扩展后按新偏移写回，避免覆盖源字符。'],[9,'实际长度截到串尾','长度参数不是终止下标。'],[15,'子串复制，原串保留','访问半开区间 [i,i+k)。']],
    traceText(raw){
      const commands=raw.trim().split(/\s+/).filter(Boolean)
      if(commands.length>10||commands.some(s=>!/^([+]\d{1,2}:[A-Za-z]{1,9}|[?-]\d{1,2}:\d{1,2}|=[A-Za-z]{1,9})$/.test(s)))throw Error('最多 10 条指令，如 +0:hello +2:XYZ ?1:4 -0:2 =hello。')
      type Char={label:string,id:number}
      let b:Char[][]=[],index=-1,serial=0
      const out:string[]=[],frames:Frame[]=[]
      const str=(a:Char[])=>a.map(c=>c.label).join('')
      function show(line:number,message:string,focus?:number){
        const dots:Dot[]=[],edges:Edge[]=[]
        if(block){
          b.forEach((q,i)=>{
            const id=q[0].id
            dots.push({id,label:str(q).padEnd(3,'·'),x:48+100*i,y:72,note:'长度 '+q.length,tone:q.some(c=>c.id===focus)?'gold':undefined})
            if(i)edges.push({from:b[i-1][0].id,to:id,arrow:true})
          })
        }else b.flat().forEach((c,i)=>dots.push({...c,x:40+68*i,y:72,note:String(i),tone:c.id===focus?'gold':undefined}))
        frames.push({line,message,dots,edges,width:Math.max(300,dots.length*(block?100:68)+12),height:145,
          action:{commands,index,focus:dots.find(d=>d.tone)?.id,tag:block?'当前块':'字符'},rows:[['逻辑串',str(b.flat())||'空串'],['返回值',out.join(' ｜ ')||'—']]})
      }
      function cut(i:number){
        let j=0
        while(j<b.length&&i>=b[j].length){i-=b[j].length;j++}
        if(i){
          const right=b[j].splice(i);b.splice(++j,0,right)
          show(5,'块内出现边界，拆出右半块。',right[0].id)
        }
        return j
      }
      function compact(){
        for(let j=0;j+1<b.length;){
          if(b[j].length+b[j+1].length>3){j++;continue}
          b[j].push(...b.splice(j+1,1)[0]);show(commands[index][0]==='+'?11:18,'两个短块可装进一块，合并。',b[j][0].id)
        }
      }
      show(1,'从空串开始，字符位置从 0 计。')
      commands.forEach((op,no)=>{
        index=no
        const a=b.flat(),s=str(a),[p,t]=op.slice(1).split(':'),i=Number(p),k=Math.min(Number(t),a.length-i)
        if(op[0]==='='){
          let j=0
          while(j<s.length&&s[j]===p[j])j++
          out.push(s===p?'相等':s<p?'较小':'较大')
          show(1,'比较 '+p+'，在首个不同字符或一方结束处判定。',a[j]?.id);return
        }
        if(i<0||i>a.length){show(block?8:2,'起点不在串内或末尾，忽略本次操作。');return}
        if(op[0]==='?'){
          out.push(s.slice(i,i+k)||'空串');show(block?25:15,'复制 '+k+' 个字符，原串不变。',a[i]?.id);return
        }
        if(op[0]==='+'){
          if(a.length+t.length>20)throw Error('演示串长上限 20，请缩短输入。')
          const part=[...t].map(label=>({label,id:serial++}))
          if(block){
            const j=cut(i),groups:Char[][]=[]
            for(let u=0;u<part.length;u+=3)groups.push(part.slice(u,u+3))
            b.splice(j,0,...groups)
          }else{
            show(4,'从右向左为 '+t+' 腾出 '+t.length+' 格。',a[i]?.id)
            a.splice(i,0,...part);b=[a]
          }
          show(block?10:5,'插入 '+t+'。',part[0].id)
        }else{
          if(block){const r=cut(i+k),stop=b[r],l=cut(i);b.splice(l,(stop?b.indexOf(stop):b.length)-l)}
          else{a.splice(i,k);b=[a]}
          show(block?17:10,'删除 '+k+' 个字符，剩余两段接合。',b.flat()[i]?.id)
        }
        if(block)compact()
      })
      return frames
    }}
}
export const stringOps:Lesson={name:'串的存储与编辑',cases:{'跨块插删':'+0:abcdefg +2:XYZ ?1:5 -3:4','首尾连接':'+0:cd +0:ab +4:ef =abcdef','截到末尾':'+0:ABCDE ?2:9 -1:8','删空再写':'+0:a -0:1 +0:b'},
 hint:'英文字符，+位置:串 插入，-位置:长度 删除，?位置:长度 取子串，=串 按字典序比较。',variants:[stringStorage(false),stringStorage(true)]}
