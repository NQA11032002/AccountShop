import type { ReactNode } from "react";
import { day, type Kind } from "./charts";
import type { Topic } from "./outline";
import type { layoutMap, Positions } from "./layout-map";

export function chartLayout(kind: Kind, root: Topic, offsets: Positions, color: (i:number)=>string) {
  const rows = root.children.map(n => n.children.map(c => c.label));
  const nodes: ReturnType<typeof layoutMap>["nodes"] = [];
  const art: ReactNode[] = [];
  let left = 0, top = 0, right = 0, bottom = 0;
  function bounds(x:number,y:number,w=0,h=0) {
    left = Math.min(left,x-w/2); right = Math.max(right,x+w/2);
    top = Math.min(top,y-h/2); bottom = Math.max(bottom,y+h/2);
  }
  function text(x:number,y:number,s:string,ink="#334155",size=16,max=170) {
    bounds(x,y,max,size+6);
    art.push(<text key={art.length} x={x} y={y+size/3} fill={ink} fontSize={size} fontWeight="600" textAnchor="middle"
      {...(s.length*size*.58 > max ? {textLength:max,lengthAdjust:"spacingAndGlyphs"} : {})}>{s}</text>);
  }
  function path(d:string,i=0,arrow=false) {
    art.push(<path key={art.length} d={d} fill="none" stroke={color(i)} strokeWidth="2.5" strokeLinejoin="round" markerEnd={arrow?"url(#tip)":undefined}/>);
  }
  function circle(x:number,y:number,r:number,i:number) {
    bounds(x,y,2*r,2*r);
    art.push(<circle key={art.length} cx={x} cy={y} r={r} fill={color(i)} fillOpacity=".1" stroke={color(i)} strokeWidth="3"/>);
  }
  function box(label:string,x:number,y:number,branch=0,main=false) {
    const id=nodes.length+1;
    x+=offsets[id]?.x ?? 0; y+=offsets[id]?.y ?? 0;
    const lines=label.match(/.{1,16}(?:\s|$)|.{1,16}/g) ?? [label];
    const diamond=kind==="flow" && label.endsWith("?");
    const width=diamond?310:196, height=diamond?150:Math.max(64,lines.length*24+18);
    bounds(x,y,width,height);
    const node={x,y,width,height,lines,branch,topic:{id,label,children:[]},children:[],depth:main?0:1,span:height};
    nodes.push(node);
    return node;
  }
  type Node = ReturnType<typeof box>;
  function link(a:Node,b:Node,arrow=false,label="") {
    const dx=b.x-a.x,dy=b.y-a.y;
    const vertical=Math.abs(dy)*2>Math.abs(dx);
    if(!arrow){
      path("M"+a.x+" "+a.y+" L"+b.x+" "+b.y,b.branch);
      if(label) text((a.x+b.x)/2,(a.y+b.y)/2-14,label,"#334155",14,96);
      return;
    }
    const x=b.x-(vertical?0:Math.sign(dx)*b.width/2);
    const y=b.y-(vertical?Math.sign(dy)*b.height/2:0);
    const sx=a.x+(vertical?0:Math.sign(dx)*a.width/2);
    const sy=a.y+(vertical?Math.sign(dy)*a.height/2:0);
    path("M"+sx+" "+sy+" L"+x+" "+y,b.branch,arrow);
    if(label) text((sx+x)/2+Math.sign(dx)*32,(sy+y)/2-16,label,"#334155",17,96);
  }
  const count=rows.length;
  const centered=(i:number,n:number,gap:number)=>(i-(n-1)/2)*gap;
  if(kind==="gantt") {
    const first=Math.min(...rows.map(r=>day(r[1]))),last=Math.max(...rows.map(r=>day(r[2])));
    const unit=620/(last-first+1);
    rows.forEach(([task,start,end],i)=>{
      const x=(day(start)-first)*unit,w=(day(end)-day(start)+1)*unit,y=i*72;
      text(-122,y-10,task,"#17243c",16,218);
      text(-122,y+12,start+" — "+end,"#64748b",13,218);
      art.push(<g key={art.length}><rect x={0} y={y-14} width={620} height={28} rx={6} fill="#edf1fa"/>
        <rect x={x} y={y-14} width={Math.max(1,w)} height={28} rx={6} fill={color(i)}/></g>);
      bounds(620,y+20);
    });
    const ticks=Math.min(6,last-first+1);
    for(let i=0;i<ticks;i++){
      const n=Math.round(i*(last-first)/Math.max(1,ticks-1));
      text((n+.5)*unit,-54,new Date((first+n)*86400000).toISOString().slice(0,10),"#475569",13,92);
    }
  } else if(kind==="venn" || kind==="double") {
    const [a,b]=rows;
    const key=(s:string)=>s.normalize().toLowerCase();
    const common=a.slice(1).filter(s=>b.slice(1).some(t=>key(t)===key(s)));
    const unique=(r:string[])=>r.slice(1).filter(s=>!common.some(t=>key(t)===key(s)));
    const groups=[unique(a),common,unique(b)];
    if(kind==="venn"){
      const r=Math.max(235,Math.max(...groups.map(g=>g.length))*29+90);
      circle(-r*.56,0,r,0); circle(r*.56,0,r,1);
      groups.forEach((g,i)=>{
        const x=(i-1)*r;
        text(x,-r*.65,[a[0],"Chung",b[0]][i],color(i),19,154);
        g.forEach((s,j)=>text(x,centered(j,g.length,33),s,"#17243c",16,148));
      });
    } else {
      const hubs=[box(a[0],-262,0,0,true),box(b[0],262,0,1,true)];
      groups.forEach((g,i)=>g.forEach((s,j)=>{
        const item=box(s,(i-1)*524,centered(j,g.length,106),i);
        if(i!==2) link(hubs[0],item);
        if(i!==0) link(hubs[1],item);
      }));
    }
  } else if(kind==="bubble" || kind==="circle" || kind==="network"){
    const network=kind==="network";
    const names=network?Array.from(new Set(rows.flatMap(r=>r.slice(0,2)))):rows.map(r=>r[0]);
    const radius=Math.max(245,names.length*40);
    if(kind==="circle") circle(0,0,radius+132,1);
    const center=network?null:box(root.label,0,0,0,true);
    const points=names.map((name,i)=>{
      const angle=i*2*Math.PI/names.length-Math.PI/2;
      const p=box(name,radius*Math.cos(angle),radius*Math.sin(angle),i);
      if(center && kind==="bubble") link(center,p);
      return p;
    });
    if(network) rows.forEach(([a,b,s])=>link(points[names.indexOf(a)],points[names.indexOf(b)],false,s));
  } else if(kind==="flow" || kind==="steps"){
    if(rows[0].length===1){
      const steps=rows.map(([s],i)=>box(s,kind==="steps"?i*280:0,kind==="steps"?0:i*205,i,i===0||i===count-1));
      steps.slice(1).forEach((n,i)=>link(steps[i],n,true));
    } else {
      const names=Array.from(new Set(rows.flatMap(r=>r.slice(0,2))));
      const depths=new Map<string,number>();
      for(const name of names){
        if(depths.has(name)) continue;
        depths.set(name,0);
        const queue=[name];
        while(queue.length){
          const current=queue.shift()!;
          for(const [a,b] of rows) if(a===current && !depths.has(b)){
            depths.set(b,depths.get(a)!+1); queue.push(b);
          }
        }
      }
      const points=names.map((name,i)=>{
        const level=depths.get(name)!;
        const group=names.filter(n=>depths.get(n)===level);
        return box(name,centered(group.indexOf(name),group.length,390),level*232,i,i===0||!rows.some(r=>r[0]===name));
      });
      const lane=right+70;
      rows.forEach(([a,b,label])=>{
        const from=points[names.indexOf(a)],to=points[names.indexOf(b)];
        if(to.y<from.y){
          path("M"+from.x+" "+from.y+" H"+lane+" V"+to.y+" H"+(to.x+to.width/2),1,true);
          bounds(lane,to.y); if(label) text(lane+50,(from.y+to.y)/2,label);
        } else link(from,to,true,label);
      });
    }
  } else if(kind==="multi"){
    const center=box(root.label,0,0,0,true);
    rows.forEach((r,i)=>r.forEach((s,j)=>{
      const n=box(s,i?370:-370,centered(j,r.length,110),i+1);
      if(i) link(center,n,true); else link(n,center,true);
    }));
  } else if(kind==="fish"){
    const head=box(root.label,Math.ceil(count/2)*365+155,0,0,true);
    path("M0 0 L"+(head.x-head.width/2)+" "+head.y,0,true); bounds(0,0);
    rows.forEach(([s,...causes],i)=>{
      const x=365*Math.floor(i/2)+300, sign=i%2?1:-1;
      const n=box(s,x-125,sign*(112+causes.length*50),i);
      path("M"+n.x+" "+n.y+" L"+x+" 0",i);
      causes.forEach((c,j)=>{
        const t=(j+1)/(causes.length+1),px=x+(n.x-x)*t,py=n.y*t;
        path("M"+px+" "+py+" h-185",i); text(px-94,py-15,c,"#334155",16,176);
      });
    });
  } else if(kind==="brace"){
    const center=box(root.label,0,0,0,true);
    let y=-rows.reduce((sum,r)=>sum+(r.length-1)*108,0)/2;
    const brace=(a:Node,list:Node[])=>{
      const first=list[0], last=list[list.length-1],x=a.x+158;
      path("M"+a.x+" "+a.y+" H"+x+" M"+x+" "+first.y+" V"+last.y,a.branch);
      list.forEach(n=>path("M"+x+" "+n.y+" H"+(x+22)+" L"+n.x+" "+n.y,n.branch));
    }
    brace(center,rows.map(([part,...items],i)=>{
      const n=box(part,326,y+items.length*54,i);
      brace(n,items.map(s=>{y+=108;return box(s,652,y-54,i)}));
      return n;
    }));
  } else if(kind==="bridge"){
    rows.forEach(([a,b],i)=>{
      const x=i*290;
      box(a,x,-62,i); box(b,x,62,i);
      path("M"+(x-130)+" 0 h260",i);
      if(i){path("M"+(x-160)+" 0 l15 -19 l15 19",i);text(x-145,22,"như","#475569",14,40);}
    });
  }
  if(!["multi","circle","bubble","fish","brace"].includes(kind))
    text((left+right)/2,top-48,root.label,"#30236a",23,500);
  return {nodes, edges:[], art, viewBox:[left-30,top-30,right-left+60,bottom-top+60].join(" ")};
}
