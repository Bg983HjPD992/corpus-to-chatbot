// Zoom engine. Every card is laid out once at 1600 x 1000 and scaled by the camera.
// A card shows a poster face when small on screen and its full interior when large.
// Depth setting: Brief, Overview, Seminar, Technical. It limits the Space-bar walk and the outline,
// and only at Technical are the math and code cards drawn.
(()=>{
const W=1600,H=1000,R=H/W,GAP=24,MX=62,RW=1800; // RW: the overview is a wider 1800 x 1000 sheet
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=b=>b.trim().split(/\n\s*\n/).map(p=>'<p>'+p.trim().replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[\[(.+?)\]\]/g,'<code>$1</code>')+'</p>').join('');
const stage=$('#stage'),world=$('#world'),crumbs=$('#crumbs'),drawer=$('#drawer'),help=$('#help');
const all=[],byId={};
const LV={root:0,phase:1,ref:1,stage:2,step:3,detail:4,tech:5};
const TRACKS=[['Brief','The whole pipeline on one screen'],['Overview','One level down: the five phases'],['Seminar','Every stage, step and detail'],['Technical','Adds the math, code and systems cards']];
const TMAX=[0,1,4,5];
let track=2;
const vis=n=>!(n.x&&track<3);
const LIVEF=new Set(['bpe','attn','params','surface','temp','drift','blame','sharpen','kvstep','ropedial','lorafig','chain','minhashfig','baserate','lifetime','leadfig','quantgrid']); // figures the reader can operate
// Outside links open in a new tab. The no-links edition prints them as plain text instead.
const lk=h=>NOLINKS?h.replace(/<a\b[^>]*href="[^"]*"[^>]*>([\s\S]*?)<\/a>/g,'<b class="nl">$1</b>'):h.replace(/<a href="http/g,'<a target="_blank" rel="noopener" href="http');

// ---------- tree, numbering, layout
let stageNo=0,phaseNo=0;
const isX=c=>c.kind==='tech'||(c.o&&c.o.x)?1:0;
(function walk(n,p,d,i){
  n.parent=p;n.depth=d;n.k=n.k||[];n.o=n.o||{};n.dw=d?W:RW;n.r=d?R:H/RW;
  n.lv=LV[n.kind]??4;n.x=!!(isX(n)||(p&&p.x));n.live=!!(n.o.fig&&LIVEF.has(n.o.fig));
  n.k=n.k.filter(c=>!isX(c)).concat(n.k.filter(isX)); // technical cards sit last in every row
  n.phase=n.kind==='phase'?++phaseNo:p?p.phase:0;
  n.num=n.kind==='stage'?String(++stageNo):n.kind==='step'?p.num+'.'+(i+1):'';
  n.tagline=n.kind==='phase'?'Phase '+n.phase+' of 5':n.kind==='stage'?'Stage '+n.num:n.kind==='step'?'Step '+n.num:n.kind==='detail'?n.tag:n.kind==='tech'?'Technical: '+n.tag.toLowerCase():n.kind==='ref'?(n.o.tag||'Reference'):'';
  all.push(n);byId[n.id]=n;n.k.forEach((c,j)=>walk(c,n,d+1,j));
})(TREE,null,0,0);
const ROOTPOS=[[540,46,312],[948,46,312],[744,289,312],[744,532,312],[744,775,312],[1360,398,190],[1574,398,190],[1360,600,190],[1574,600,190],[1360,744,190],[1574,744,190]];
(function layout(n){
  const k=n.k,c=k.length;if(!c)return;
  if(!n.depth)k.forEach((ch,i)=>{ch.lx=ROOTPOS[i][0];ch.ly=ROOTPOS[i][1];ch.lw=ROOTPOS[i][2]});
  else{
    const avail=n.o.img?520:n.kind==='step'?800:n.kind==='detail'?770:W-2*MX,cap=n.kind==='phase'?380:n.kind==='ref'?230:n.kind==='detail'?240:300;
    const tw=Math.min(cap,(avail-(c-1)*GAP)/c),th=tw*R,y=H-56-th;
    k.forEach((ch,i)=>{ch.lx=MX+i*(tw+GAP);ch.ly=y;ch.lw=tw});
    n.rowY=y;n.rowH=th;n.tw=tw;n.g=k.filter(ch=>!ch.x).length;n.xc=c-n.g;
  }
  k.forEach(layout);
})(TREE);
(function place(n){
  if(!n.parent){n.x0=0;n.y=0;n.w=RW}else{const p=n.parent,s=p.w/p.dw;n.x0=p.x0+n.lx*s;n.y=p.y+n.ly*s;n.w=n.lw*s}
  n.k.forEach(place);
})(TREE);
const minLeaf=Math.min(...all.map(n=>n.w));

// ---------- card contents
function aside(n){
  const o=n.o;let h='';
  if(o.io)h+=`<dl class="io"><div><dt>In</dt><dd>${o.io[0]}</dd></div><div><dt>Out</dt><dd>${o.io[1]}</dd></div></dl>`;
  if(o.lens)h+=`<div class="note lens"><h4>Strategic lens</h4><p>${o.lens}</p></div>`;
  if(o.plain)h+=`<div class="note plain"><h4>In plain terms</h4><p>${o.plain[0]}</p>${o.plain[1]?`<p class="stop"><b>Where it stops.</b> ${o.plain[1]}</p>`:''}</div>`;
  if(o.math)h+=`<div class="mth">${o.math.t?`<h4>${o.math.t}</h4>`:''}${o.math.k.map(m=>`<div class="mrow" role="math" aria-label="${esc(m.t)}">${m.h}</div>`).join('')}${o.math.dl?`<dl>${o.math.dl.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`:''}</div>`;
  if(o.code)h+=`<figure class="ex code"><figcaption>${esc(o.code[0])}</figcaption><pre>${esc(o.code[1])}</pre></figure>`;
  if(o.fig)h+=`<div class="fig" data-fig="${o.fig}"></div>`;
  // Third-party figures are optional. A copy built without them says where the figure is and what it shows.
  if(o.img&&!IMG[o.img[0]])h+=`<div class="note nofig"><h4>Figure not included in this copy</h4><p>The diagram this card describes is in the <a href="https://sebastianraschka.com/llm-architecture-gallery/">LLM Architecture Gallery</a> by Sebastian Raschka. Open it there to follow the text.</p><p class="stop"><b>What it shows.</b> ${o.img[1]}</p></div>`;
  else if(o.img)h+=`<figure class="rfig" data-zoom><img src="${IMG[o.img[0]]}" alt="${o.img[1]}" loading="lazy" decoding="async" draggable="false"><figcaption>Figure from the <a href="https://sebastianraschka.com/llm-architecture-gallery/">LLM Architecture Gallery</a> by Sebastian Raschka.<span class="zhint"> Click the figure to enlarge it.</span></figcaption></figure>`;
  if(o.nums)h+=`<ul class="nums">`+o.nums.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')+`</ul>`;
  if(o.tbl)h+=`${o.tbl.t?`<figure class="tblf"><figcaption>${o.tbl.t}</figcaption>`:''}<table${o.tbl.mono?' class="monot"':''}><tr>${o.tbl.h.map(x=>`<th>${x}</th>`).join('')}</tr>${o.tbl.r.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>${o.tbl.t?'</figure>':''}`;
  if(o.ex)h+=`<figure class="ex"><figcaption>${esc(o.ex[0])}</figcaption><pre>${o.ex[1].split('\n').map(l=>l.startsWith('# ')?`<span class="exh">${esc(l.slice(2))}</span>`:esc(l)).join('\n')}</pre></figure>`;
  if(o.eq)h+=`<div class="eq"><div class="f">${esc(o.eq[0])}</div><dl>${o.eq[1].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`;
  if(o.flow)h+=`<ol class="flow${o.loop?' loop':''}">`+o.flow.map(x=>`<li>${x}</li>`).join('')+`</ol>`;
  if(o.myth)h+=`<div class="myth"><div><h4>Common belief</h4><p>${o.myth[0]}</p></div><div><h4>What is true</h4><p>${o.myth[1]}</p></div></div>`;
  if(o.note)h+=`<div class="note"><h4>${o.note[0]}</h4><p>${o.note[1]}</p></div>`;
  if(o.cap)h+=`<p class="cap">${o.cap}</p>`;
  if(o.srcside)h+=srcOf(n);
  return lk(h);
}
// Source and further-reading lines sit under the text, or at the foot of the side column where the text column is full.
const srcOf=n=>(n.srcl?`<p class="srcl">${n.srcl}</p>`:'')+(n.morel?`<p class="srcl">${n.morel}</p>`:'');
const bodyOf=n=>lk((n.html||fmt(n.b||''))+(n.o.srcside?'':srcOf(n)));
function initFigs(root){$$('[data-fig]',root).forEach(f=>{const fn=FIG[f.dataset.fig];if(fn&&!f.firstChild)fn(f)})}
const plural=(c,w)=>`${c} ${w}${c>1?'s':''}`;
const inside=n=>{
  const g=n.g||0,x=n.xc||0,w=n.kind==='phase'?'stage':n.kind==='stage'?'step':'deeper card';
  return (g?`<div class="pm">${plural(g,w)} inside<span class="kx">, ${plural(x,'technical card')}</span></div>`:'')+(!g&&x?`<div class="pm kx">${plural(x,'technical card')} inside</div>`:'');
};

function rootHTML(){
  // Title on the left; the flow top to bottom in the middle (Data and Model design side by side); key ideas and reference on the right.
  // The five phase cards and the reference cards are child nodes placed over this sheet.
  const lab=(x,y,t,a)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}">${t}</text>`;
  const tip=(x,y,c)=>`<path d="M${x-9} ${y-13}L${x} ${y}L${x+9} ${y-13}z" style="fill:${c};stroke:none"/>`;
  const dot='stroke="var(--ink2)" stroke-dasharray="3 9" style="stroke-width:3"';
  return `<div class="interior rootin">
  <h1>From corpus<br>to chatbot</h1>
  <p class="lede">How a large language model is built, in five phases and eleven stages. Click a phase for its overview, then zoom in as far as you need. The depth setting at the top matches the map to your audience.</p>
  <div class="vrule" style="left:470px"></div><div class="vrule" style="left:1330px"></div>
  <svg class="stream" viewBox="0 0 1800 1000" aria-hidden="true">
    <path d="M744 872H600V254" ${dot}/><path d="M591 254L600 241L609 254z" style="fill:var(--ink2);stroke:none"/>
    <path d="M760 46V26H1040V33" ${dot}/>${tip(1040,46,'var(--ink2)')}${lab(900,18,'vocabulary size')}
    <path d="M696 241V265H900" stroke="var(--p1)"/><path d="M1104 241V265H900" stroke="var(--p2)"/>
    <path d="M900 265V278" stroke="var(--p3)"/><circle cx="900" cy="265" r="8" fill="var(--p3)"/>${tip(900,289,'var(--p3)')}
    <path d="M900 484V521" stroke="var(--p3)"/>${tip(900,532,'var(--p3)')}
    <path d="M900 727V764" stroke="var(--p4)"/>${tip(900,775,'var(--p4)')}
    ${lab(796,258,'token IDs')}${lab(1000,258,'untrained network')}
    ${lab(920,514,'base model','start')}${lab(920,757,'released model','start')}
    ${lab(614,568,'Feedback:','start')}${lab(614,592,'use and','start')}${lab(614,616,'failures','start')}${lab(614,640,'shape the','start')}${lab(614,664,'next round','start')}
  </svg>
  <div class="side" style="top:44px"><h3>Key ideas</h3>
    <button class="ki" data-go="objective"><b>Next-token prediction</b>The model learns one thing: to guess the next token. Its abilities come from doing that across trillions of tokens.</button>
    <button class="ki" data-go="block"><b>The transformer</b>The design that lets every token consult all the others at once.</button>
  </div>
  <div class="side" style="top:358px"><h3>Background</h3></div>
  <div class="side" style="top:560px"><h3>Reference</h3></div>
  <button class="xh" data-track="3" style="left:1360px;top:744px;width:404px;height:119px"><b>Technical reference</b><span>Set depth to Technical for the math cards, their terms and sources</span></button>
  </div>`;
}

function build(n){
  const el=document.createElement('section');n.el=el;el.className=`node d${n.depth} ${n.kind||''}${n.o.img?' figcard':''}`;el.dataset.id=n.id;
  if(n.phase)el.style.setProperty('--pc',`var(--p${n.phase})`);else el.style.setProperty('--pc','var(--ink2)');
  if(!n.depth)el.innerHTML=rootHTML();
  else{
    const g=n.g||0,xc=n.xc||0,kids=g+xc,ky=kids?n.rowY+n.rowH/2-3:0;
    const fig=!!n.o.img||n.kind==='step'||n.kind==='detail'; // tiles sit under the text column only, so the side column may run to the foot of the card
    const kl=n.kind==='phase'?'Stages in this phase. Zoom in on any of them.':n.kind!=='stage'?'Go deeper':n.id==='block'?'What this part does on every pass, and what has changed since. Zoom in on any of them.':n.phase===2?'What this part does on every pass. Zoom in on any of them.':'Steps in this stage. Zoom in on any of them.';
    const poster=n.kind==='phase'?`<div class="pt">${n.t}</div><ol class="plist">${n.k.map(c=>`<li><b>${c.num}</b>${c.t}</li>`).join('')}</ol>`:`<div class="pn"><span>${n.tagline}</span>${n.live?'<span class="pl">Interactive</span>':''}</div><div class="pt">${n.num&&n.kind==='step'?`<span class="tn">${n.num} </span>`:''}${n.t}</div>${n.s?`<div class="ps">${n.s}</div>`:''}${inside(n)}${n.live?'<div class="pl pl2">Interactive</div>':''}`;
    let kh='';
    if(g)kh+=`<div class="klabel" style="top:${n.rowY-42}px">${kl}</div><div class="kline" style="top:${ky}px;width:${g*n.tw+(g-1)*GAP}px"></div>`;
    if(xc){
      const lx=MX+g*(n.tw+GAP),w=xc*n.tw+(xc-1)*GAP;
      kh+=`<div class="kline kx" style="top:${ky}px;left:${lx}px;width:${w}px"></div>${g?'':`<div class="klabel kx" style="top:${n.rowY-42}px">Technical cards. Zoom in on any of them.</div>`}
      <button class="xh${w<230?' nar':''}" data-track="3" title="Set depth to Technical to open ${xc>1?'them':'it'}" style="left:${lx}px;top:${n.rowY}px;width:${w}px;height:${n.rowH}px"><b>${plural(xc,'technical card')}</b><span>${w<230?'at Technical depth':`Set depth to Technical to open ${xc>1?'them':'it'}`}</span></button>`;
    }
    el.innerHTML=`<div class="poster">${poster}</div>
    <div class="interior"><header class="hd"><span class="num">${n.tagline}${n.live?'<em class="lv">Interactive</em>':''}</span><h2>${n.t}</h2></header>${n.s?`<p class="sum">${n.s}</p>`:''}
    <div class="cols${n.o.wide?' wide':''}" style="bottom:${kids&&!fig?H-n.rowY+54:50}px"><div class="body"${kids&&fig?` style="padding-bottom:${H-n.rowY+4}px"`:''}>${bodyOf(n)}</div>${n.o.wide?'':`<aside class="aside">${aside(n)}</aside>`}</div>
    ${kh}</div>`;
  }
  n.po=$('.poster',el);n.inn=$('.interior',el);
  world.appendChild(el);initFigs(el);
}

// ---------- camera
let vw=0,vh=0,cam={x:RW/2,y:H/2,w:RW*1.03},cur=null,dest=null,raf=0,fl=null,shown=new Set();
const fit=n=>{const pad=n.depth?1.06:1.03,h=n.w*n.r;return [n.x0+n.w/2,n.y+h/2,Math.max(n.w*pad,h*pad*vw/vh)]};
const clampW=w=>Math.min(Math.max(w,minLeaf*.45),fit(TREE)[2]*1.35);
const clampXY=()=>{cam.x=Math.min(Math.max(cam.x,-120),RW+120);cam.y=Math.min(Math.max(cam.y,-120),H+120)};

function render(){
  raf=0;if(!vw)return;
  const S=vw/cam.w,ox=vw/2-cam.x*S,oy=vh/2-cam.y*S,ref=Math.min(vw,vh/R),now=new Set();let best=TREE;
  (function draw(n,alpha){
    if(!vis(n))return;
    const sw=n.w*S,sh=sw*n.r,sx=n.x0*S+ox,sy=n.y*S+oy;
    if(sw<8||sx>vw||sy>vh||sx+sw<0||sy+sh<0)return;
    if(!n.el)build(n);now.add(n);
    const st=n.el.style;if(!n.on){st.display='block';n.on=1}
    st.transform=`translate(${sx}px,${sy}px) scale(${sw/n.dw})`;st.opacity=alpha;st.setProperty('--u',(n.dw/sw)+'px');
    // Posters swap to interiors over a narrow band, so a half-zoomed card is never left ghosted.
    const f=sw/ref,a=n.depth?Math.min(1,Math.max(0,(f-.42)/.08)):1;
    if(a!==n.a){n.a=a;if(n.po){n.po.style.opacity=1-a;n.po.style.visibility=a<1?'visible':'hidden'}n.inn.style.opacity=a;n.inn.style.visibility=a>0?'visible':'hidden';n.el.classList.toggle('open',a>.6)}
    if(!n.depth){const fade=Math.min(1,Math.max(0,(4.6-f)/1.6));if(fade!==n.fade){n.fade=fade;n.inn.style.opacity=fade}} // overview lines fade once you are inside a phase
    // Text that would be smaller than about 10 px on screen is dropped from the poster, leaving the label and title.
    const sz=sw<200?3:sw<(n.kind==='stage'?225:290)?2:sw<360?1:0;if(sz!==n.sz){n.sz=sz;n.el.classList.toggle('s1',sz>0);n.el.classList.toggle('s2',sz>1);n.el.classList.toggle('s3',sz>2)}
    const deep=f>14;if(deep!==n.deep){n.deep=deep;n.el.classList.toggle('deep',deep)}
    if(a>.5&&sx<=vw/2&&sx+sw>=vw/2&&sy<=vh/2&&sy+sh>=vh/2&&n.depth>=best.depth)best=n;
    if(a>0)for(const c of n.k)draw(c,a);
  })(TREE,1);
  for(const n of shown)if(!now.has(n)){n.el.style.display='none';n.on=0}
  shown=now;
  let g=100*S;while(g>170)g/=5;while(g<34)g*=5;
  stage.style.backgroundSize=`${g}px ${g}px`;stage.style.backgroundPosition=`${ox%g}px ${oy%g}px`;
  if(best!==cur){cur=best;onCur()}
}
const kick=()=>{if(!raf)raf=requestAnimationFrame(render)};

// Smooth zoom-and-pan path (van Wijk and Nuij): pull back, travel, close in.
function zoomPath(p0,p1){
  const rho=Math.SQRT2,[x0,y0,w0]=p0,[x1,y1,w1]=p1,dx=x1-x0,dy=y1-y0,d1=Math.hypot(dx,dy);let S,i;
  if(d1<1e-6*Math.max(w0,w1)){S=Math.log(w1/w0)/rho;i=t=>[x0+t*dx,y0+t*dy,w0*Math.exp(rho*t*S)]}
  else{
    const b0=(w1*w1-w0*w0+4*d1*d1)/(4*w0*d1),b1=(w1*w1-w0*w0-4*d1*d1)/(4*w1*d1),r0=-Math.asinh(b0),r1=-Math.asinh(b1);S=(r1-r0)/rho;
    i=t=>{const s=t*S,c0=Math.cosh(r0),u=w0/(2*d1)*(c0*Math.tanh(rho*s+r0)-Math.sinh(r0));return [x0+u*dx,y0+u*dy,w0*c0/Math.cosh(rho*s+r0)]};
  }
  i.len=Math.abs(S);return i;
}
function fly(to,ms){
  const path=zoomPath([cam.x,cam.y,cam.w],to);
  let dur=ms??Math.min(1500,Math.max(380,path.len*560));
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!isFinite(path.len))dur=0;
  const me=fl={},t0=performance.now();
  const end=()=>{[cam.x,cam.y,cam.w]=to;if(fl===me)fl=null;render();touchHash()};
  if(!dur||path.len<1e-4)return end();
  (function step(){
    if(fl!==me)return;
    const t=Math.min(1,(performance.now()-t0)/dur),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,p=path(e);
    if(t>=1||p.some(v=>!isFinite(v)))return end();
    [cam.x,cam.y,cam.w]=p;render();requestAnimationFrame(step);
  })();
}
function go(n,ms){if(!n||!vw)return;hidePop();if(!vis(n))setTrack(3,true);dest=n;fly(fit(n),ms)}
const at=()=>dest||cur||TREE;
// Enlarge one element of an open card (a figure) to fill the view; a second click returns to the card.
function zoomTo(z,n){
  const nr=n.el.getBoundingClientRect(),r=z.getBoundingClientRect(),k=n.w/nr.width,w=r.width*k,h=r.height*k;
  const to=[n.x0+(r.left-nr.left)*k+w/2,n.y+(r.top-nr.top)*k+h/2,Math.max(w*1.03,h*1.03*vw/vh)];
  if(Math.abs(cam.w-to[2])<to[2]*.03&&Math.abs(cam.x-to[0])<to[2]*.03)return go(n);
  dest=n;fly(to);
}
function zoomAt(px,py,k){
  fl=null;dest=null;hidePop();
  const S=vw/cam.w,wx=cam.x+(px-vw/2)/S,wy=cam.y+(py-vh/2)/S,w=clampW(cam.w*k),S2=vw/w;
  cam.w=w;cam.x=wx-(px-vw/2)/S2;cam.y=wy-(py-vh/2)/S2;clampXY();kick();
}

// ---------- depth setting
const trackEl=$('#track');
trackEl.innerHTML=TRACKS.map(([t,d],i)=>`<button data-track="${i}" title="${d} (press ${i+1})">${t}</button>`).join('');
function setTrack(t,keep){
  track=Math.max(0,Math.min(3,t));
  for(let i=0;i<4;i++)document.body.classList.toggle('t'+i,i===track);
  $$('button',trackEl).forEach((b,i)=>{b.classList.toggle('on',i===track);b.setAttribute('aria-pressed',i===track)});
  try{localStorage.setItem('ttc-depth',track)}catch(e){}
  if(!vw)return;
  if(!keep){let n=at();while(!vis(n))n=n.parent;if(n!==at())return go(n)}
  kick();
}
try{const s=localStorage.getItem('ttc-depth');if(s!==null&&s>=0&&s<=3)track=+s}catch(e){}

// ---------- frame: breadcrumb, stage rail, levels, address
const pips=$('#pips'),levels=$('#levels');
pips.innerHTML=all.filter(n=>n.kind==='stage').map(n=>`<button class="pip" data-go="${n.id}" style="--pc:var(--p${n.phase})" title="Stage ${n.num}: ${n.t}" aria-label="Stage ${n.num}: ${n.t}">${n.num}</button>`).join('');
levels.innerHTML=['Pipeline','Phase','Stage','Step','Detail','Technical'].map((t,i)=>`<button data-lv="${i}"${i>4?' class="kx"':''} title="Zoom to the ${t.toLowerCase()} level">${t}</button>`).join('');
levels.onclick=e=>{const b=e.target.closest('[data-lv]');if(!b)return;let n=at();const d=+b.dataset.lv;while(n.lv>d&&n.parent)n=n.parent;while(n.lv<d){const c=n.k.find(vis);if(!c)break;n=c}go(n)};
let hashTimer=0,selfHash='';
function onCur(){
  const path=[];for(let n=cur;n;n=n.parent)path.unshift(n);
  crumbs.innerHTML=path.map((n,i)=>`${i?'<i>›</i>':''}<button data-go="${n.id}">${n.num?n.num+' ':''}${n.t}</button>`).join('');
  const st=path.find(x=>x.kind==='stage');$$('.pip',pips).forEach(p=>p.classList.toggle('on',!!st&&p.dataset.go===st.id));
  $$('button',levels).forEach((b,i)=>b.classList.toggle('on',i===cur.lv));
  touchHash();
}
function touchHash(){
  clearTimeout(hashTimer);
  hashTimer=setTimeout(()=>{
    if(fl)return touchHash();
    const n=at(),h='#'+n.id;
    if(location.hash===h||(!n.depth&&!location.hash))return;
    selfHash=h;try{location.hash=h}catch(e){}
  },380);
}
addEventListener('hashchange',()=>{if(location.hash===selfHash)return;const n=byId[location.hash.slice(1)];if(n){read(false);go(n)}});

// ---------- pointer, wheel, keys
stage.addEventListener('wheel',e=>{
  e.preventDefault();const r=stage.getBoundingClientRect(),dy=e.deltaMode?e.deltaY*18:e.deltaY;
  zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(Math.max(-60,Math.min(60,dy))*(e.ctrlKey?.012:.0024)));
},{passive:false});
const pts=new Map();let drag=null;
stage.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('.live,a,button,input,select,.term'))return;
  try{stage.setPointerCapture(e.pointerId)}catch(_){}
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  drag=pts.size===1?{m:0,t:performance.now(),el:e.target}:null;
});
stage.addEventListener('pointermove',e=>{
  const p=pts.get(e.pointerId);if(!p)return;
  if(pts.size===1){
    const dx=e.clientX-p[0],dy=e.clientY-p[1];
    if(drag){drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m<=6)return}
    p[0]=e.clientX;p[1]=e.clientY;stage.classList.add('pan');fl=null;dest=null;hidePop();
    const S=vw/cam.w;cam.x-=dx/S;cam.y-=dy/S;clampXY();kick();
  }else if(pts.size===2){
    const [a,b]=[...pts.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]),r=stage.getBoundingClientRect();
    p[0]=e.clientX;p[1]=e.clientY;
    const d1=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(d0>0&&d1>0)zoomAt((a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top,d0/d1);
  }
});
const lift=e=>{
  if(!pts.delete(e.pointerId))return;stage.classList.remove('pan');
  const d=drag;drag=null;
  if(d&&!pts.size&&e.type==='pointerup'&&d.m<=6&&performance.now()-d.t<700){
    const el=d.el.closest&&d.el.closest('.node'),z=d.el.closest&&d.el.closest('[data-zoom]');
    if(z&&el&&el.classList.contains('open'))zoomTo(z,byId[el.dataset.id]);else if(el)go(byId[el.dataset.id]);
  }
};
stage.addEventListener('pointerup',lift);stage.addEventListener('pointercancel',lift);

// Space walks only the cards the depth setting covers. Arrow keys and clicks reach any card that is drawn.
const inTour=n=>vis(n)&&n.lv<=TMAX[track]&&(n.x||!n.parent||n.parent.kind!=='ref'||track>1)&&!(track<2&&n.kind==='ref'&&n.id!=='history');
const tour=(n,dir)=>{for(let j=all.indexOf(n)+dir;j>=0&&j<all.length;j+=dir)if(inTour(all[j]))return all[j];return null};
const peer=(n,dir)=>{if(!n.depth)return dir>0?n.k.find(vis):null;const row=all.filter(x=>x.depth===n.depth&&vis(x));return row[row.indexOf(n)+dir]};
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key,tg=e.target;
  if(k==='Escape'&&popFor){hidePop();return}
  if(tg.matches&&tg.matches('.term')&&(k==='Enter'||k===' ')){e.preventDefault();showPop(tg,true);return}
  if(k==='Escape'&&(drawer.classList.contains('on')||help.classList.contains('on'))){drawer.classList.remove('on');help.classList.remove('on');return}
  if(tg.matches&&tg.matches('input,textarea,select'))return;
  if(tg.matches&&tg.matches('button,a')&&(k==='Enter'||k===' '))return;
  if(k==='c'||k==='/'){e.preventDefault();toc(true);return}
  if(k>='1'&&k<='4'){setTrack(+k-1);return}
  if(document.body.classList.contains('reading'))return;
  const n=at();let t;
  if(k==='ArrowRight')t=peer(n,1);else if(k==='ArrowLeft')t=peer(n,-1);
  else if(k==='ArrowDown'||k==='Enter')t=n.k.find(vis);
  else if(k==='ArrowUp'||k==='Escape'||k==='Backspace')t=n.parent;
  else if(k===' '||k==='PageDown')t=tour(n,e.shiftKey?-1:1);
  else if(k==='PageUp')t=tour(n,-1);
  else if(k==='Home'||k==='0')t=TREE;
  else if(k==='+'||k==='='){zoomAt(vw/2,vh/2,.72);return}
  else if(k==='-'||k==='_'){zoomAt(vw/2,vh/2,1.39);return}
  else if(k==='f'){full();return}
  else return;
  e.preventDefault();if(t)go(t);
});
$('#bOut').onclick=()=>go(at().parent||TREE);
$('#bPrev').onclick=()=>go(peer(at(),-1));
$('#bNext').onclick=()=>go(peer(at(),1)||tour(at(),1));

// ---------- contents, reading outline, theme, full screen
const tocEl=$('#toc'),q=$('#q'),plain=s=>String(s).replace(/<annotation[\s\S]*?<\/annotation>/g,' ').replace(/<[^>]+>/g,' ');
tocEl.innerHTML=all.filter(n=>n.depth).map(n=>`<button class="l${Math.min(n.depth,5)}${n.x?' tx':''}" data-go="${n.id}" style="--pc:var(--p${n.phase||1})"><span>${n.num}</span>${n.t}${n.live?'<i class="li">interactive</i>':''}</button>`).join('');
const hay=all.filter(n=>n.depth).map(n=>plain(n.t+' '+(n.s||'')+' '+(n.b||n.html||'')+' '+Object.entries(n.o).filter(([k])=>k!=='math'&&k!=='img').map(([,v])=>JSON.stringify(v)).join(' ')+' '+(n.tag||'')).toLowerCase());
q.oninput=()=>{const v=q.value.trim().toLowerCase();$$('button',tocEl).forEach((b,i)=>b.hidden=!!v&&!hay[i].includes(v))};
function toc(on){drawer.classList.toggle('on',on);help.classList.remove('on');if(on)q.focus()}
$('#bToc').onclick=()=>toc(!drawer.classList.contains('on'));
$('#bTocX').onclick=()=>toc(false);
$('#bHelp').onclick=()=>{help.classList.toggle('on');drawer.classList.remove('on')};
$('#bTheme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark'};
function full(){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}}
$('#bFull').onclick=full;

const outline=$('#outline');
function read(on){
  if(on===document.body.classList.contains('reading'))return;
  if(on&&!outline.firstChild){
    outline.innerHTML='<article><h1>From corpus to chatbot</h1><p class="sum">How a large language model is built, in five phases and eleven stages. This is the same material as the map, laid out for reading. The depth setting at the top decides how much of it is shown.</p>'+
      all.filter(n=>n.depth).map(n=>{const hN=Math.min(n.depth+1,6);return `<section class="o${Math.min(n.depth,5)}${n.x?' tx':''}" data-lv="${n.lv}" id="o-${n.id}" style="--pc:var(--p${n.phase||1})"><h${hN}><small>${n.tagline}</small>${n.t}<button class="tomap" data-go="${n.id}">Show on map</button></h${hN}>${n.s?`<p class="sum">${n.s}</p>`:''}<div class="body">${bodyOf(n)}</div><div class="aside oaside">${aside(n)}</div></section>`}).join('')+'</article>';
    initFigs(outline);
  }
  document.body.classList.toggle('reading',on);
  $('#bRead').textContent=on?'Map':'Outline';
  if(on){const s=$('#o-'+at().id);if(s&&s.offsetParent)s.scrollIntoView()}
}
$('#bRead').onclick=()=>read(!document.body.classList.contains('reading'));
// ---------- term pop-ups: hover, focus or tap a dotted term for its definition
const pop=$('#pop');let popFor=null,popPin=false,popT=0;
function showPop(el,pin){
  const t=TERMS[el.dataset.term];if(!t)return;clearTimeout(popT);
  if(pin&&popPin&&popFor===el)return hidePop();
  popFor=el;popPin=pin;
  const tgt=t[2]&&byId[t[2]];
  pop.innerHTML=`<b>${t[0]}</b><span>${t[1]}</span>${tgt?`<button data-go="${tgt.id}">Open the card: ${tgt.num?tgt.num+' ':''}${tgt.t}</button>`:''}`;
  pop.hidden=false;
  const r=el.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
  let y=r.bottom+8;if(y+ph>innerHeight-8)y=Math.max(8,r.top-ph-8);
  pop.style.left=Math.min(Math.max(8,r.left+r.width/2-pw/2),innerWidth-pw-8)+'px';pop.style.top=y+'px';
}
function hidePop(){clearTimeout(popT);if(!popFor)return;pop.hidden=true;popFor=null;popPin=false}
document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||!e.target.closest)return;
  const t=e.target.closest('.term');
  if(t){if(!popPin)showPop(t,false)}else if(e.target.closest('#pop'))clearTimeout(popT);
});
document.addEventListener('pointerout',e=>{if(popPin||!popFor||!e.target.closest||!e.target.closest('.term,#pop'))return;clearTimeout(popT);popT=setTimeout(()=>{if(!popPin)hidePop()},240)});
document.addEventListener('focusin',e=>{const t=e.target.closest&&e.target.closest('.term');if(t&&!popPin)showPop(t,false)});
document.addEventListener('focusout',e=>{if(!popPin&&e.target.closest&&e.target.closest('.term'))hidePop()});

document.addEventListener('click',e=>{
  const tm=e.target.closest('.term');
  if(tm){showPop(tm,true);return}
  if(popFor&&!e.target.closest('#pop'))hidePop();
  const tb=e.target.closest('[data-track]');
  if(tb){setTrack(+tb.dataset.track);return}
  const g=e.target.closest('[data-go]');
  if(g){const n=byId[g.dataset.go];if(!n)return;drawer.classList.remove('on');hidePop();
    if(document.body.classList.contains('reading')){dest=n;if(!vis(n))setTrack(3,true);read(false);setTimeout(()=>go(n,0),60)}else go(n);return}
  if(help.classList.contains('on')&&!e.target.closest('#help,#bHelp'))help.classList.remove('on');
});

// ---------- size and start
{const n=byId[location.hash.slice(1)];if(n&&n.x)track=3}
setTrack(track,true);
// Draw on the next frame, not inside the observer. Drawing fills the breadcrumb, which on a narrow window adds a row
// to the header and so resizes the stage again; done inside the observer, that makes the browser report
// "ResizeObserver loop completed with undelivered notifications", which some hosts show as an error.
new ResizeObserver(()=>{
  const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
  const first=!vw;vw=r.width;vh=r.height;
  if(first){const n=byId[location.hash.slice(1)];if(n)dest=n}
  fl=null;[cam.x,cam.y,cam.w]=fit(at());kick();
}).observe(stage);
if(innerWidth<560&&!location.hash)read(true);
})();
