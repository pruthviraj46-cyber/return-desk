// Return Desk | DSA reference project | AI-assisted
// Node.js 24. Run node desk.cjs --test or node desk.cjs
'use strict';
// Return Desk | teaching implementation. No framework or sort library.
function createDeskTools(){
  const clean=s=>String(s??'').trim().replace(/\s+/g,' ');
  const key=s=>clean(s).toLowerCase();
  const requireThat=(ok,why)=>{if(!ok)throw Error(why)};
  const day=ms=>new Date(ms).toISOString().slice(0,10);
  const groups=['Stationery','Electronics','Clothing','Books','Keys','Sports','Bags','Other'];
  function examples(n=72){
    const samples=[
      ['Scientific calculator',0,'Lab 3','Silver cover with initials inside'],
      ['Scientific calculator',0,'Lab 3','Left beside a power supply'],
      ['Black sports cap',2,'South gate','White stitching'],
      ['Copper key ring',4,'Studio','Three small keys'],
      ['Wooden flute',7,'Music room','In a cotton sleeve'],
      ['Graph notebook',3,'Bus stop','Blue cover'],
      ['Canvas tote',6,'Cafeteria','Yellow print'],
      ['Tennis racket',5,'Court B','White grip'],
      ['USB cable',1,'Lecture hall','Braided cable'],
      ['Pocket calculator',0,'Bookshop','Black plastic case'],
      ['Running shoes',5,'Court A','Red laces'],
      ['Phone charger',1,'Auditorium','Two ports']
    ];
    let z=415, records=[];
    for(let i=0;i<n;i++){
      z=(z*48271)%2147483647;
      let j=i<12?i:z%11;
      if(i>=12 && j===4) j=11;
      let [name,g,place,note]=samples[j];
      records.push({id:'R'+(101+i),name,group:groups[g],place,note,
        date:day(Date.UTC(2026,11,i===0?27:i===1?28:i===9?29:i<12?26:1+z%24)),
        type:i%2?'Found':'Lost',status:'Open',owner:'seed'});
    }
    return records;
  }
  class Chain{
    constructor(){this.first=this.last=null}
    add(row){
      let node={row,prev:this.last,next:null};
      if(this.last)this.last.next=node;
      else this.first=node;
      this.last=node;
      return node;
    }
    unlink(node){
      if(node.prev)node.prev.next=node.next;
      else this.first=node.next;
      if(node.next)node.next.prev=node.prev;
      else this.last=node.prev;
    }
    *rows(){for(let p=this.first;p;p=p.next)yield p.row}
  }
  // Linear probing. null ends a search. A deleted slot must not stop it.
  class Index{
    constructor(n){this.cells=Array(2*n+13).fill(null)}
    start(k){
      let v=7;
      for(const c of k)v=(v*37+c.charCodeAt(0))%this.cells.length;
      return v;
    }
    locate(k,stats){
      const cap=this.cells.length, home=this.start(k);
      let free=-1;
      for(let offset=0;offset<cap;offset++){
        let i=(home+offset)%cap, cell=this.cells[i];
        if(cell===null)return free<0?i:free;
        if(cell===false){if(free<0)free=i;continue}
        if(stats)stats.count++;
        if(cell.k===k)return i;
      }
      return free;
    }
    put(k,v){
      let i=this.locate(k);
      requireThat(i>=0,'Full index');
      this.cells[i]={k,v};
    }
    get(k,stats){return this.cells[this.locate(k,stats)]?.v??null}
    drop(k){if(this.get(k)!==null)this.cells[this.locate(k)]=false}
  }
  class Line{
    constructor(cap=250){this.a=Array(cap);this.head=0;this.size=0}
    join(x){
      requireThat(this.size<this.a.length,'Claim limit reached');
      this.a[(this.head+this.size)%this.a.length]=x;
      this.size++;
    }
    take(){
      if(!this.size)return null;
      const x=this.a[this.head];
      this.a[this.head]=undefined;
      this.head=(this.head+1)%this.a.length;
      this.size--;
      return x;
    }
    *all(){for(let i=0;i<this.size;i++)yield this.a[(this.head+i)%this.a.length]}
  }
  class Undo{
    constructor(){this.top=null}
    push(x){this.top={x,below:this.top}}
    pop(){if(!this.top)return null;let n=this.top;this.top=n.below;return n.x}
    *all(){for(let p=this.top;p;p=p.below)yield p.x}
  }
  function order(a,field,method,stats,reverse=false){
    function after(x,y){
      stats.count++;
      return reverse?x[field]<y[field]:x[field]>y[field];
    }
    if(method==='Bubble'){
      let end=a.length-1;
      while(end>0){
        let last=0;
        for(let i=0;i<end;i++)if(after(a[i],a[i+1])){
          let t=a[i];a[i]=a[i+1];a[i+1]=t;last=i;
        }
        end=last;
      }
    }else{
      for(let i=1;i<a.length;i++){
        let at=i,x=a[i];
        while(at>0 && after(a[at-1],x)){a[at]=a[at-1];at--}
        a[at]=x;
      }
    }
    return a;
  }
  class Register{
    constructor(rows){
      this.list=new Chain();
      this.ids=new Index(rows.length+2);
      this.categories=new Index(groups.length);
      for(let x of rows)this.insert(x);
    }
    insert(x){
      requireThat(!this.ids.get(x.id),'Duplicate ID');
      this.ids.put(x.id,this.list.add(x));
      if(x.type==='Found' && x.status==='Open'){
        let group=this.categories.get(x.group);
        if(!group){group=new Chain();this.categories.put(x.group,group)}
        group.add(x);
      }
    }
    remove(x){
      this.list.unlink(this.ids.get(x.id));
      this.ids.drop(x.id);
      let g=this.categories.get(x.group);
      for(let p=g?.first;p;p=p.next)if(p.row.id===x.id){g.unlink(p);break}
    }
    search(query,mode,stats={count:0}){
      if(mode==='ID'){
        let node=this.ids.get(clean(query).toUpperCase(),stats);
        return node?[node.row]:[];
      }
      let a=[],needle=key(query);
      for(const x of this.list.rows()){
        stats.count++;
        if(mode==='Scan'){
          if(x.id===query)return [x];
        }else if(key(x[mode]).includes(needle))a.push(x);
      }
      return a;
    }
    matches(x){
      let out=[],g=this.categories.get(x.group);
      if(!g||x.type!=='Lost'||x.status!=='Open')return out;
      for(const y of g.rows()){
        let days=(Date.parse(y.date)-Date.parse(x.date))/86400000;
        if(days<0||days>7)continue;
        let reasons=[],score=0;
        if(key(x.name)===key(y.name)){score+=3;reasons.push('same name')}
        else if(key(x.name).split(/\W+/).some(w=>w.length>=4 && key(y.name).split(/\W+/).includes(w))){
          score++;reasons.push('shared word');
        }
        if(key(x.place)===key(y.place)){score+=2;reasons.push('same place')}
        if(!score)continue;
        reasons.push(days===0?'same day':days+' day'+(days===1?'':'s')+' later');
        out.push({id:y.id,name:y.name,score:score+(days<=1?1:0),reasons});
      }
      return order(out,'score','Insertion',{count:0},true);
    }
  }
  function seed(){return {rows:examples(),trash:[],line:[],log:[],next:173,ticket:1,rev:0}}
  const allowed=(x,a)=>a.admin||x.owner===a.id;
  function view(s,a){
    const rows=s.rows.map(({owner,...r})=>({...r,can:r.status==='Open' && allowed({owner},a) && !s.line.some(c=>c.item===r.id)}));
    return {rows,rev:s.rev,admin:a.admin,undo:!!s.trash.length && allowed(s.trash[0],a),
      line:a.admin?s.line.map(({owner,...c})=>c):[],mine:[...s.line,...s.log].filter(c=>c.owner===a.id).map(({item,no,result})=>({item,no,result}))};
  }
  function update(state,a,b){
    requireThat(b.rev===state.rev,'Records changed. Refresh first.');
    const s=JSON.parse(JSON.stringify(state)), book=new Register(s.rows);
    let q=new Line(), stack=new Undo();
    for(let c of s.line)q.join(c);
    for(let i=s.trash.length-1;i>=0;i--)stack.push(s.trash[i]);
    const x=typeof b.id==='string'?book.ids.get(b.id)?.row:null;
    function field(k,min,max){
      const v=clean(b[k]);
      requireThat(typeof b[k]==='string'&&v.length>=min&&v.length<=max,'Check '+k);
      return v;
    }
    function details(){
      const date=field('date',10,10);
      requireThat(/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))&&day(Date.parse(date))===date&&date>='2000-01-01'&&date<=day(Date.now()+19800000),'Check the date');
      requireThat(groups.includes(b.group)&&['Found','Lost'].includes(b.type),'Check type and category');
      return {name:field('name',2,60),place:field('place',2,60),note:field('note',3,180),group:b.group,date,type:b.type};
    }
    if(b.op==='new'){
      requireThat(s.next<1101,'Register full');
      book.insert({...details(),owner:a.id,id:'R'+s.next++,status:'Open'});
    }else if(b.op==='undo'){
      let last=stack.pop();
      requireThat(last && allowed(last,a),'No available undo');
      book.insert(last);
    }else if(b.op==='decide'){
      let c=q.take();
      requireThat(a.admin && c && c.no===b.no && b.checked===true,'Verify the first request');
      requireThat(['Approved','Rejected'].includes(b.result),'Choose a decision');
      c.result=b.result;s.log.push(c);
      if(c.result==='Approved'){
        let item=book.ids.get(c.item).row;
        book.remove(item);item.status='Returned';book.insert(item);
        for(let k=q.size;k>0;k--){
          let other=q.take();
          if(other.item===c.item){other.result='Rejected';s.log.push(other)}
          else q.join(other);
        }
      }
    }else{
      requireThat(x && x.status==='Open','Item unavailable');
      if(b.op==='claim'){
        requireThat(x.type==='Found'&&s.ticket<=1000,'Claims unavailable');
        requireThat(!s.line.some(c=>c.item===x.id&&c.owner===a.id),'Claim already queued');
        q.join({no:s.ticket++,item:x.id,owner:a.id,clue:field('clue',8,180),result:'Waiting'});
      }else{
        requireThat(allowed(x,a)&&!s.line.some(c=>c.item===x.id),'Report locked');
        book.remove(x);
        if(b.op==='delete')stack.push(x);
        else if(b.op==='edit')book.insert({...x,...details()});
        else throw Error('Unknown operation');
      }
    }
    return {...s,rev:s.rev+1,rows:[...book.list.rows()],trash:[...stack.all()],line:[...q.all()]};
  }
  function measure(clock=()=>performance.now()){
    let results=[];
    for(const n of [50,100,500]){
      let data=examples(n), book=new Register(data), id=data[n-1].id;
      function run(label,reps,fn){
        const stats={count:0};
        for(let i=0;i<4;i++)fn(stats);
        stats.count=0;
        const start=clock();
        let res;
        for(let i=0;i<reps;i++)res=fn(stats);
        let ms=clock()-start;
        results.push({n,label,count:stats.count/reps,us:1000*ms/reps,reps});
        return res.map(x=>x.id).join(',');
      }
      for(let m of ['Scan','ID'])requireThat(run(m==='Scan'?'Linear ID':'Hash ID',20000,s=>book.search(id,m,s))===id,'Wrong ID');
      for(let f of ['name','date']){
        let compare=m=>run(m+' · '+f,n===500?15:120,s=>order(data.slice(),f,m,s));
        requireThat(compare('Bubble')===compare('Insertion'),'Orders differ');
      }
    }
    return results;
  }
  return {Chain,Index,Line,Undo,Register,examples,order,seed,view,update,measure,groups,day};
}


function checkDesk(t){
  let passed=[];
  const ok=(name,condition)=>{if(!condition)throw Error(name);passed.push(name)};
  function fails(fn){try{fn();return false}catch{return true}}
  const {Chain,Index,Undo,Line,Register,seed,view,update,examples,order}=t;
  const a={id:'a',admin:false},b={id:'b',admin:false},desk={id:'d',admin:true};
  let s=seed(),reg=new Register(s.rows);
  let apply=(who,op,data={})=>{s=update(s,who,{rev:s.rev,op,...data})};
  ok('balanced sample',s.rows.length===72 && s.rows.filter(x=>x.type==='Found').length===36);
  const chain=new Chain(),one=chain.add(1),two=chain.add(2),three=chain.add(3);
  chain.unlink(two);chain.unlink(one);chain.unlink(three);
  ok('empty list',!chain.first&&!chain.last);
  const table=new Index(0);
  table.put('A',1);table.put('N',2);table.drop('A');
  ok('collision and deletion',table.start('A')===table.start('N')&&table.get('N')===2&&!table.get('A'));
  let q=new Line(2);ok('empty structures',q.take()===null && new Undo().pop()===null);
  q.join(4);q.join(8);q.take();q.join(9);
  ok('wraparound',[...q.all()].join() === '8,9');
  ok('duplicate names',reg.search(' Scientific   CALCULATOR ','name').length>=2);
  ok('category substring',reg.search('lectro','group').every(x=>x.group==='Electronics') && reg.search('lectro','group').length>0);
  ok('two misses',!reg.search('zeppelin','name').length&&!reg.search('R9999','ID').length);
  ok('explained matches',reg.matches(s.rows[0]).map(y=>y.id+'='+y.score).join()==='R102=6,R110=1');
  ok('unmatched flute',reg.matches(s.rows[4]).length===0);
  const gap=days=>new Register([{...s.rows[1],date:t.day(Date.UTC(2026,11,27+days))}]).matches(s.rows[0]).length;
  ok('date boundaries',[gap(-1),gap(0),gap(7),gap(8)].join()==='0,1,1,0');
  for(const field of ['name','date']){
    let all=true;
    for(const n of [0,1,5,50,100,500]){
      let rows=examples(n);
      const expect=rows.slice().sort((x,y)=>x[field]>y[field]?1:x[field]===y[field]?0:-1);
      for(let m of ['Bubble','Insertion']){
        let got=order(rows.slice(),field,m,{count:0});
        all=all&&got.every((x,i)=>x===expect[i])&&got.length===n;
      }
    }
    ok('stable '+field,all);
  }
  const form={...s.rows[0],type:'Found',group:'Other'};
  ok('invalid date',fails(()=>apply(a,'new',{...form,date:'2026-02-29'})));
  apply(a,'new',form);
  ok('new report',s.rows.at(-1).id==='R173'&&s.rows.at(-1).owner==='a');
  ok('owner restriction',fails(()=>apply(b,'delete',{id:'R173'})));
  apply(a,'edit',{...form,id:'R173',group:'Stationery'});
  ok('edit changes group',new Register(s.rows).matches(s.rows[0]).some(y=>y.id==='R173'));
  apply(desk,'delete',{id:'R102'});apply(a,'delete',{id:'R173'});
  apply(a,'undo');let restored=s.rows.at(-1).id;
  apply(desk,'undo');
  ok('LIFO and reindex',restored==='R173'&&s.rows.at(-1).id==='R102'&&new Register(s.rows).matches(s.rows[0]).some(y=>y.id==='R102'));
  const submit=(user,id)=>apply(user,'claim',{id,clue:'Blue strip on the inside'});
  submit(a,'R102');submit(a,'R104');submit(b,'R104');submit(b,'R106');
  ok('no evidence in public data',!JSON.stringify(view(s,b)).includes('Blue strip'));
  ok('no duplicate',fails(()=>submit(a,'R102')));
  ok('pending lock',fails(()=>apply(desk,'delete',{id:'R104'})));
  let decide=(user,no,result,checked=true)=>apply(user,'decide',{no,result,checked});
  ok('FIFO enforcement',fails(()=>decide(desk,2,'Approved')));
  ok('role and verification',fails(()=>decide(a,1,'Approved'))&&fails(()=>decide(desk,1,'Approved',false)));
  decide(desk,1,'Rejected');
  ok('rejection leaves open',s.rows.find(x=>x.id==='R102').status==='Open');
  decide(desk,2,'Approved');
  ok('close competing claim',s.line.length===1 && s.line[0].no===4 && s.log[2].result==='Rejected' && s.rows.find(x=>x.id==='R104').status==='Returned');
  ok('no second handover',fails(()=>submit(b,'R104')));
  ok('stale update refused',fails(()=>apply(a,'undo',{rev:0})));
  return passed;
}

if(process.argv.includes("--test")){
  const t=createDeskTools();
  console.log(checkDesk(t));
  console.table(t.measure());
}else{
// Node 24. Run one process. Public demo data must be fictional.
const http=require('node:http');
const {randomBytes,timingSafeEqual}=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs');
const path=require('node:path');
const tools=createDeskTools();
const host=process.env.HOST||'127.0.0.1';
const local=host==='127.0.0.1';
let secret=process.env.REVIEW_KEY;
if(!secret && local){
  secret=randomBytes(18).toString('hex');
  console.log('Local reviewer key for this session',secret);
}
if(!secret||!/^[A-Za-z0-9_-]{24,100}$/.test(secret))throw Error('Set a random REVIEW_KEY of 24–100 letters, digits, hyphens or underscores.');
const dir=path.join(__dirname,'.private');
fs.mkdirSync(dir,{recursive:true});
const db=new DatabaseSync(path.join(dir,'returns.db'));
db.exec('CREATE TABLE IF NOT EXISTS desk(id INTEGER PRIMARY KEY, state TEXT NOT NULL)');
db.prepare('INSERT OR IGNORE INTO desk VALUES(1,?)').run(JSON.stringify(tools.seed()));
const read=db.prepare('SELECT state FROM desk WHERE id=1');
const save=db.prepare('UPDATE desk SET state=? WHERE id=1');
const html=String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Return Desk | Campus lost and found</title><style>body{margin:0;color-scheme:light dark;background:light-dark(#fffdf7,#201f1c)}</style></head>
<body><style>
#return-desk{color-scheme:light dark;--sheet:light-dark(#fffdf7,#201f1c);--ink:light-dark(#24241e,#f8f6ea);--soft:light-dark(#66655a,#c0bfb4);--rule:light-dark(#dad8ce,#474640);--hot:light-dark(#aa391b,#ff987a);--pale:light-dark(#f5f1e6,#302e27);--ok:light-dark(#32603d,#aed4a9);background:var(--sheet);color:var(--ink);font:15px/1.45 system-ui,sans-serif;margin:auto;padding:clamp(14px,3vw,36px);max-width:1010px;container-type:inline-size;overflow-wrap:anywhere}
#return-desk *{box-sizing:border-box}
#return-desk h1,#return-desk h2{font:normal 34px/1.15 Georgia,serif;letter-spacing:-1px;margin:0}
#return-desk h2{font-size:26px;letter-spacing:-.6px}
#return-desk header,#return-desk .bar,#return-desk nav,#return-desk .spread{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
#return-desk .spread,#return-desk header{justify-content:space-between}
#return-desk header{padding-bottom:18px}
#return-desk header b{font:600 12px/1.7 monospace;letter-spacing:1.8px;color:var(--hot)}
#return-desk nav{border-block:1px solid var(--rule);gap:16px;margin-bottom:22px}
#return-desk button,#return-desk input,#return-desk select{background:var(--sheet);color:var(--ink);font:inherit;border:1px solid var(--rule);border-radius:5px;padding:9px 12px;min-height:42px;max-width:100%;min-width:0}
#return-desk button{cursor:pointer;font-weight:500}
#return-desk button:hover{border-color:var(--hot);color:var(--hot)}
#return-desk button.main{background:var(--hot);color:var(--sheet);border-color:var(--hot)}
#return-desk nav button{border:none;border-bottom:2px solid transparent;border-radius:0;padding:10px 1px;color:var(--soft)}
#return-desk nav button[aria-current=true]{border-color:var(--hot);color:var(--ink)}
#return-desk .line{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) 85px;gap:12px;align-items:center;text-align:left;padding:13px 1px;width:100%;border:0;border-radius:0;border-bottom:1px solid var(--rule);font-weight:400}
#return-desk button.line:hover{background:var(--pale);color:var(--ink)}
#return-desk small{display:block;font-size:13px;font-weight:400;color:var(--soft)}
#return-desk .line em{font:500 13px/1.4 ui-monospace,monospace;text-align:right;color:var(--soft)}
#return-desk .line .Found{color:var(--ok)}
#return-desk .line .Lost,#return-desk .danger,#return-desk [role=alert]{color:var(--hot)}
#return-desk .spread,#return-desk .bar{margin:12px 0}
#return-desk .bar input{flex:1 1 170px}
#return-desk .fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(205px,100%),1fr));gap:13px;margin-block:20px}
#return-desk .fields input,#return-desk .fields select{display:block;width:100%;margin-top:5px}
#return-desk .wide{grid-column:1/-1}
#return-desk p{margin:14px 0}
#return-desk .block{background:var(--pale);padding:14px;margin-block:16px;border-left:3px solid var(--hot)}
#return-desk table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
#return-desk td,#return-desk th{padding:8px 4px;border-bottom:1px solid var(--rule);text-align:right}
#return-desk td:first-child,#return-desk th:first-child{text-align:left}
#return-desk .check{display:flex;align-items:center;gap:8px}
#return-desk input[type=checkbox]{width:20px}
#return-desk :focus-visible{outline:2px solid var(--hot);outline-offset:2px}
@container (max-width:510px){
#return-desk .line{grid-template-columns:minmax(0,1fr) 72px;gap:3px}
#return-desk .line span:nth-child(2){grid-row:2}
#return-desk .line em{grid-column:2;grid-row:1/3}
#return-desk nav{gap:9px}
#return-desk input,#return-desk select{font-size:16px;min-height:44px}
#return-desk .bar>*{flex:1 1 auto}
#return-desk button{min-height:44px}
#return-desk h1{font-size:30px}
}
</style>
<div id="return-desk">
<header><div><b>CU &nbsp; / &nbsp; LOST &amp; FOUND</b><h1>Return Desk</h1></div><button data-go="new" class="main">+ Report item</button></header>
<nav aria-label="Main"><button data-go="list">Register</button><button data-go="mine">My claims</button><button data-go="review">Review</button><button data-go="lab">Timings</button></nav>
<div role="alert" id="rd-error"></div>
<div role="status" aria-live="polite" id="rd-msg"></div>
<div id="rd-screen"></div>
<small>Campus demonstration · Fictional items and clues only</small>
</div>
<script>${createDeskTools.toString()}</script>
<script>
const t=createDeskTools();
let pin='';
async function exchange(body){
  if(body?.op==='lock'){pin='';body=null}
  let unlocking=body?.op==='unlock';
  let r=await fetch('/register',{method:'POST',headers:{'Content-Type':'application/json','X-Desk':unlocking?body.pin:pin},
    body:JSON.stringify(unlocking?null:body||null),cache:'no-store'});
  let data=await r.json();
  if(!r.ok)throw Error(data.error||'Unable to load');
  if(unlocking)pin=body.pin;
  return data;
}
const demo=false;
const root=document.getElementById('return-desk');
const $=s=>root.querySelector(s), screen=$('#rd-screen');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const btn=(action,label,cls='')=>'<button type="button" class="'+cls+'" data-go="'+esc(action)+'">'+esc(label)+'</button>';
const opts=(list,chosen)=>list.map(x=>'<option '+(x===chosen?'selected':'')+'>'+esc(x)+'</option>').join('');
const select=(name,label,choices,choice)=>'<select name="'+name+'" aria-label="'+label+'">'+opts(choices,choice)+'</select>';
const input=(name,label,v='',max=60,min=2,type='text')=>'<label>'+label+'<input required type="'+type+'" name="'+name+'" value="'+esc(v)+'" minlength="'+min+'" maxlength="'+max+'"></label>';
let state,book,tab='list',page=0,filter='All',query='',mode='Name',by='Newest',method='Insertion',busy=false;
const ref=id=>book.ids.get(id)?.row;
function load(data){state=data;book=new t.Register(data.rows)}
function bar(go='list'){return '<div class="spread">'+btn(go,'← Back')+btn('reload','Refresh')+'</div>'}
function active(name){
  tab=name;
  for(let b of root.querySelectorAll('nav button'))b.setAttribute('aria-current',String(b.dataset.go===name));
}
function list(){
  active('list');
  screen.innerHTML='<div class="bar">'+select('mode','Search field',['Name','Category','ID'],mode)+
  '<input aria-label="Search reports" id="rd-search" type="search" placeholder="Search '+(mode==='ID'?'R101':mode.toLowerCase())+'" value="'+esc(query)+'">'+
  select('filter','Show reports',['All','Lost','Found','Returned'],filter)+'</div><div class="spread"><div class="bar">'+
  select('by','Sort by',['Newest','Oldest','A to Z'],by)+select('method','Algorithm',['Insertion','Bubble'],method)+'</div>'+
  (state.undo?btn('undo','Undo delete'):'')+btn('reload','Refresh')+'</div><div id="rd-results"></div>';
  results();
}
function results(){
  const checks={count:0},sort={count:0};
  let a=query.trim()?book.search(query,{Name:'name',Category:'group',ID:'ID'}[mode],checks):[...book.list.rows()];
  a=a.filter(x=>filter==='All'||(x.status==='Returned'?'Returned':x.type)===filter);
  t.order(a,by==='A to Z'?'name':'date',method,sort,by==='Newest');
  page=Math.max(0,Math.min(page,Math.ceil(a.length/7)-1));
  const start=page*7, end=Math.min(start+7,a.length);
  let html='<small aria-live="polite">'+a.length+' reports · '+checks.count+' search comparisons · '+sort.count+' sort comparisons</small>';
  for(const x of a.slice(start,end)){
    const status=x.status==='Returned'?x.status:x.type;
    html+='<button type="button" class="line" data-go="show:'+x.id+'"><span><strong>'+esc(x.name)+'</strong><small>'+x.id+' · '+esc(x.group)+'</small></span><span>'+esc(x.place)+'<small>'+x.date+'</small></span><em class="'+status+'">'+status+' ›</em></button>';
  }
  if(!a.length)html+='<p>No reports match this search.</p>'+btn('reset','Clear search');
  else html+='<div class="spread">'+(page?btn('prev','Previous'):'')+'<small>'+(start+1)+'–'+end+' of '+a.length+'</small>'+(end<a.length?btn('next','Next'):'')+'</div>';
  $('#rd-results').innerHTML=html;
}
function detail(x){
  active('list');
  let h=bar()+'<small>'+x.id+' · '+x.type+' · '+x.status+'</small><h2>'+esc(x.name)+'</h2><p>'+esc(x.place)+' · '+x.date+'</p><p>'+esc(x.note)+'</p>';
  if(x.can)h+='<div class="bar">'+btn('edit:'+x.id,'Edit')+btn('remove:'+x.id,'Delete','danger')+'</div>';
  if(x.status==='Open'&&x.type==='Lost'){
    const m=book.matches(x);
    h+='<h3>Possible matches ('+m.length+')</h3>';
    for(const y of m)h+='<button type="button" class="line" data-go="show:'+y.id+'"><span>'+esc(y.name)+'<small>'+y.id+'</small></span><span>'+esc(y.reasons.join(' · '))+'</span><em>'+y.score+' pts ›</em></button>';
    if(!m.length)h+='<p>No found item meets the matching rules yet.</p>';
  }else if(x.status==='Open'){
    h+='<form data-op="claim" data-id="'+x.id+'"><div class="fields">'+input('clue','Private identifying detail (fictional, 8+ characters)','',180,8)+'</div><button class="main">Request this item</button></form>';
  }
  screen.innerHTML=h;
}
function edit(x={}){
  screen.innerHTML=bar()+'<h2>'+(x.id?'Edit '+x.id:'Report an item')+'</h2><form data-id="'+(x.id||'')+'" data-op="'+(x.id?'edit':'new')+'"><div class="fields"><label>Report type'+select('type','Type',['Lost','Found'],x.type)+'</label><label>Category'+select('group','Group',t.groups,x.group)+'</label>'+
    input('name','Item',x.name)+input('place','Place',x.place)+input('date','Date',x.date||t.day(Date.now()+19800000),10,10,'date')+
    '<div class="wide">'+input('note','Public description',x.note,180,3)+'</div></div><button class="main">Save report</button></form>';
}
function review(){
  active('review');
  if(!state.admin){
    screen.innerHTML=bar()+'<h2>Claim review</h2><form data-op="unlock">'+(demo?'<p>Practice session with sample data. Anyone in this preview can try the reviewer role.</p>':'<div class="fields">'+input('pin','Reviewer key','',100,24,'password')+'</div>')+'<button class="main">'+(demo?'Start practice review':'Unlock queue')+'</button></form>';return;
  }
  const [c,...waiting]=state.line;
  let h='<div class="spread"><h2>Queue · '+state.line.length+'</h2>'+btn('lock','Lock review')+btn('reload','Refresh')+'</div>';
  if(!c)h+='<p>No pending claims.</p>';
  else{
    h+='<div class="block"><strong>Request '+c.no+' · '+c.item+' · '+esc(ref(c.item).name)+'</strong><p>'+esc(c.clue)+'</p><label class="check"><input type="checkbox" id="verify">I compared the clue with the item.</label><div class="bar">'+btn('Approved','Confirm return','main')+btn('Rejected','Reject')+'</div></div>';
    for(let w of waiting)h+='<p>Waiting · '+w.no+' · '+esc(ref(w.item).name)+'</p>';
  }
  screen.innerHTML=h;
}
function mine(){
  active('mine');
  screen.innerHTML=bar()+'<h2>My claims</h2>'+(state.mine.map(c=>'<p>Request '+c.no+' · '+c.item+' · '+c.result+'</p>').join('')||'<p>Choose a found item to request it.</p>');
}
function lab(run){
  active('lab');
  screen.innerHTML='<div class="spread"><h2>Compare algorithms</h2>'+btn('run','Run timings','main')+'</div><p>Each lookup targets the last ID. Both sorts start with identical copies.</p>';
  if(!run)return;
  const data=t.measure();
  for(let n of [50,100,500])screen.innerHTML+='<h3>'+n+' items</h3><table><thead><tr><th>Method</th><th>Checks</th><th>Mean µs</th></tr></thead><tbody>'+data.filter(r=>r.n===n).map(r=>'<tr><td>'+r.label+'</td><td>'+r.count+'</td><td>'+r.us.toFixed(2)+'</td></tr>').join('')+'</tbody></table>';
}
async function action(cmd,body){
  if(busy)return;
  busy=true;
  $('#rd-error').textContent='';$('#rd-msg').textContent='';
  try{
    const [go,id]=cmd.split(':');
    if(go==='show')return detail(ref(id));
    if(go==='new'||go==='edit')return edit(id?ref(id):{});
    if(go==='remove'){screen.innerHTML='<p>Delete '+esc(ref(id).name)+'?</p><div class="bar">'+btn('show:'+id,'Cancel')+btn('delete:'+id,'Delete report','danger')+'</div>';return}
    if(go==='prev'||go==='next'){page+=go==='prev'?-1:1;return results()}
    if(go==='lab'||go==='run')return lab(go==='run');
    if(go==='reset'){query='';page=0;filter='All';return list()}
    if(go==='Approved'||go==='Rejected'){
      if(!$('#verify').checked)throw Error('Check the identifying detail first.');
      body={op:'decide',no:state.line[0].no,result:go,checked:true};
    }
    if(['delete','undo','lock'].includes(go))body={op:go,id};
    if(body){
      load(await exchange({...body,rev:state.rev}));
      if(['unlock','decide'].includes(body.op))return review();
      if(body.op==='claim')return mine();
      query='';page=0;filter='All';
      $('#rd-msg').textContent=body.op==='lock'?'Review locked.':'Register updated.';
      return list();
    }
    if(go==='reload'||!state)load(await exchange(null));
    const dest=go==='reload'?tab:go;
    if(dest==='mine')mine();else if(dest==='review')review();else list();
  }catch(e){$('#rd-error').textContent=e.message}
  finally{busy=false}
}
root.addEventListener('click',e=>{let el=e.target.closest('button[data-go]');if(el)action(el.dataset.go)});
root.addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target;
  action('save',{...Object.fromEntries(new FormData(f)),id:f.dataset.id,op:f.dataset.op});
});
root.addEventListener('input',e=>{if(e.target.id==='rd-search'){query=e.target.value;page=0;results()}});
root.addEventListener('change',e=>{
  if(e.target.closest('form'))return;
  let v=e.target.value;
  switch(e.target.name){
    case 'filter':filter=v;break;
    case 'mode':mode=v;break;
    case 'by':by=v;break;
    case 'method':method=v;break;
    default:return;
  }
  page=0;list();
});
action('reload');
</script></body></html>`;

const server=http.createServer(async(req,res)=>{
  function send(status,data,mime='application/json'){
    res.writeHead(status,{'content-type':mime+'; charset=utf-8','cache-control':'no-store',
      'x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"});
    res.end(mime==='application/json'?JSON.stringify(data):data);
  }
  try{
    if(req.method==='GET' && req.url==='/')return send(200,html,'text/html');

    if(req.method!=='POST'||req.url!=='/register')return send(404,{error:'Unknown request'});
    if(req.headers['content-type']!=='application/json'||!('x-desk' in req.headers))return send(400,{error:'Expected a form request'});
    let match=(req.headers.cookie||'').match(/(?:^|;\s*)rd=([a-f0-9]{48})(?:;|$)/);
    let id=match?.[1]||randomBytes(24).toString('hex');
    if(!match)res.setHeader('Set-Cookie','rd='+id+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800'+(local?'':'; Secure'));
    const supplied=Buffer.from(req.headers['x-desk']);
    const admin=supplied.length===secret.length && timingSafeEqual(supplied,Buffer.from(secret));
    if(supplied.length&&!admin)return send(403,{error:'Invalid reviewer key'});
    let parts=[],bytes=0;
    for await(const part of req){
      bytes+=part.length;
      if(bytes>4096)return send(413,{error:'Message too long'});
      parts.push(part);
    }
    let action;
    try{action=JSON.parse(Buffer.concat(parts).toString())}catch{return send(400,{error:'Invalid JSON'})}
    const actor={id,admin};
    let state=JSON.parse(read.get().state);
    if(action!==null){
      if(!match)return send(403,{error:'Enable cookies and reload'});
      if(action.rev!==state.rev)return send(409,{error:'Register changed. Refresh first.'});
      try{state=tools.update(state,actor,action)}catch(err){return send(400,{error:err.message})}
      save.run(JSON.stringify(state));
    }
    send(200,tools.view(state,actor));
  }catch{if(!res.headersSent)send(500,{error:'Could not save. Refresh and retry.'})}
});
server.listen(Number(process.env.PORT||3000),host,()=>console.log('Return Desk listening on port',server.address().port));
}
