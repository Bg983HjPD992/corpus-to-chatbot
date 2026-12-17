// Operable figures. Each takes an empty element and fills it.
// All of them run real arithmetic on a small problem; none plays back a recording.
const q1=(el,s)=>el.querySelector(s);

// ---- 6.4 Gradient descent on a loss surface over two weights: loss = w1²/2 + 3·w2², a long valley.
FIG.surface=el=>{
  const f=(x,y)=>.5*x*x+3*y*y,X0=[-3.5,1.25];
  el.innerHTML=`<div class="live"><h4>Gradient descent on two weights</h4>
    <svg viewBox="0 0 600 292" role="img" aria-label="A valley-shaped loss surface over two weights, with a ball stepping downhill"></svg>
    <label><span>Learning rate</span><input type="range" min="0.02" max="0.36" step="0.01" value="0.1" data-lr aria-label="Learning rate"><output></output></label>
    <label><span>Turn the view</span><input type="range" min="-70" max="70" step="1" value="-32" data-v aria-label="Viewing angle"><output></output></label>
    <div class="row"><button data-s>Take a step</button><button data-run>Run</button><button data-r>Start over</button></div>
    <p class="cap" data-c style="min-height:2.7em"></p></div>`;
  const sv=q1(el,'svg'),lr=q1(el,'[data-lr]'),va=q1(el,'[data-v]'),[oL,oV]=el.querySelectorAll('output'),cap=q1(el,'[data-c]'),bRun=q1(el,'[data-run]');
  let path,out,timer=0,meshA=null,mesh='';
  const P=(x,y,z,a)=>{const u=x/4,v=y/1.7,c=Math.cos(a),s=Math.sin(a);return [300+(u*c-v*s)*200,226+(u*s+v*c)*60-z/16.7*150]};
  const line=(pts,a)=>pts.map(([x,y],i)=>{const p=P(x,y,f(x,y),a);return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('');
  const reset=()=>{path=[X0.slice()];out=false};
  const stop=()=>{clearInterval(timer);timer=0;bRun.textContent='Run'};
  const step=()=>{
    if(out)return;const [x,y]=path[path.length-1],r=+lr.value,nx=x-r*x,ny=y-r*6*y;
    if(Math.abs(ny)>1.95||Math.abs(nx)>4.4){out=true;path.push([Math.max(-4.4,Math.min(4.4,nx)),Math.max(-1.95,Math.min(1.95,ny))])}else path.push([nx,ny]);
    if(path.length>90)path.shift();
  };
  const draw=()=>{
    const a=+va.value*Math.PI/180;oL.textContent=(+lr.value).toFixed(2);oV.textContent=va.value+'°';
    if(a!==meshA){meshA=a;let m='';
      for(let i=0;i<=10;i++){const x=-4+.8*i;m+=`<path d="${line(Array.from({length:21},(_,k)=>[x,-1.7+.17*k]),a)}"/>`}
      for(let j=0;j<=8;j++){const y=-1.7+.425*j;m+=`<path d="${line(Array.from({length:25},(_,k)=>[-4+k/3,y]),a)}"/>`}
      // a small axis triad in the corner says which way is which
      const O=[118,256],dir=(x,y,z)=>{const p=P(x,y,z,a),o=P(0,0,0,a),dx=p[0]-o[0],dy=p[1]-o[1],d=Math.hypot(dx,dy)||1;return [dx/d,dy/d]};
      const arm=(v,t,len)=>{const ex=O[0]+v[0]*len,ey=O[1]+v[1]*len;return `<line x1="${O[0]}" y1="${O[1]}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/><text x="${(ex+v[0]*8).toFixed(1)}" y="${(ey+v[1]*8+6).toFixed(1)}" text-anchor="${v[0]>.35?'start':v[0]<-.35?'end':'middle'}" stroke="none">${t}</text>`};
      let v1=dir(1,0,0),v2=dir(0,1,0);if(v1[0]<0)v1=v1.map(c=>-c);if(v2[1]>0)v2=v2.map(c=>-c);
      mesh=`<g fill="none" stroke="var(--ink2)" stroke-width="1.3" opacity=".6">${m}</g><g stroke="var(--ink)" stroke-width="2" stroke-linecap="round">${arm(v1,'weight 1',44)}${arm(v2,'weight 2',34)}${arm([0,-1],'loss',40)}</g>`;
    }
    const pts=path.map(([x,y])=>P(x,y,f(x,y),a)),last=pts[pts.length-1];
    sv.innerHTML=mesh+`<polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="var(--s2)" stroke-width="2.5" stroke-linejoin="round"/>`+
      pts.slice(0,-1).map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="var(--s2)"/>`).join('')+
      `<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="9" fill="var(--s2)" stroke="var(--inset)" stroke-width="2.5"/>`;
    const n=path.length-1,[x,y]=path[n],L=f(x,y),pv=path[n-1],pL=pv?f(pv[0],pv[1]):null;
    cap.textContent=(n?`Step ${n}. `:'')+`Loss ${L.toFixed(2)}. `+(!n?'The ball starts high on the valley wall.':out?'Thrown out of the valley. Each step was so large that it landed higher than the last.':L<.02?'At the bottom.':L>pL?'Loss went up. The step crossed the valley floor and landed higher on the far wall.':y*pv[1]<0?'Zigzagging. Each step overshoots the valley floor and has to come back.':n>=20&&L>.2?'Crawling. Along the valley floor the slope is gentle, so small steps barely move it.':'Heading downhill.');
  };
  q1(el,'[data-s]').onclick=()=>{stop();step();draw()};
  q1(el,'[data-r]').onclick=()=>{stop();reset();draw()};
  bRun.onclick=()=>{
    if(timer)return stop();
    if(out||f(...path[path.length-1])<.02)reset();
    bRun.textContent='Pause';
    timer=setInterval(()=>{step();draw();const [x,y]=path[path.length-1];if(out||f(x,y)<.02||path.length>80||!el.isConnected)stop()},130);
  };
  lr.oninput=draw;va.oninput=draw;reset();draw();
};

// ---- 6.3 Backpropagation on a real six-neuron network: 2 inputs, 3 tanh units, 1 output, squared error.
FIG.blame=el=>{
  const X=[1,.5],T=1,LR=.2,NAMES=['Forward pass','Measure the loss','Send blame backward','Adjust the weights'];
  const IN=[[80,96],[80,206]],HID=[[300,62],[300,151],[300,240]],OUT=[520,151];
  let W1,W2,h,y,L,g1,g2,ph,round,L0;
  const fwd=()=>{h=W1.map(r=>Math.tanh(r[0]*X[0]+r[1]*X[1]));y=W2.reduce((s,w,j)=>s+w*h[j],0);L=.5*(y-T)*(y-T)};
  const back=()=>{const dy=y-T;g2=h.map(v=>dy*v);g1=W1.map((r,j)=>{const dz=dy*W2[j]*(1-h[j]*h[j]);return [dz*X[0],dz*X[1]]})};
  const init=()=>{W1=[[.5,-.6],[-.3,.8],[.9,.2]];W2=[.4,-.7,.3];ph=0;round=1;fwd();back();L0=L};
  el.innerHTML=`<div class="live"><h4>One round of learning, on a network of six neurons</h4>
    <svg viewBox="0 0 600 274" role="img" aria-label="A small network: two inputs, three hidden neurons and one output, joined by weighted lines"></svg>
    <p class="hint" data-lg></p><p class="stat" data-st></p>
    <div class="row"><button data-n></button><button data-r>Start over</button></div>
    <p class="cap" data-c style="min-height:4em"></p></div>`;
  const sv=q1(el,'svg'),st=q1(el,'[data-st]'),cap=q1(el,'[data-c]'),bN=q1(el,'[data-n]'),lg=q1(el,'[data-lg]');
  let lines='';
  IN.forEach((a,k)=>HID.forEach((b,j)=>{lines+=`<line data-e="1-${j}-${k}" x1="${a[0]+30}" y1="${a[1]}" x2="${b[0]-30}" y2="${b[1]}" stroke-linecap="round"/>`}));
  HID.forEach((b,j)=>{lines+=`<line data-e="2-${j}" x1="${b[0]+30}" y1="${b[1]}" x2="${OUT[0]-30}" y2="${OUT[1]}" stroke-linecap="round"/>`});
  const node=(p,id)=>`<circle cx="${p[0]}" cy="${p[1]}" r="30" fill="var(--card)" stroke="var(--ink2)" stroke-width="2"/><text data-t="${id}" x="${p[0]}" y="${p[1]+6}" text-anchor="middle" style="fill:var(--ink);font-weight:500"></text>`;
  sv.innerHTML=lines+IN.map((p,k)=>node(p,'i'+k)).join('')+HID.map((p,j)=>node(p,'h'+j)).join('')+node(OUT,'y')+
    `<text x="80" y="40" text-anchor="middle">inputs</text><text x="300" y="20" text-anchor="middle">hidden layer</text><text x="520" y="104" text-anchor="middle">output</text>
     <text data-t="tg" x="520" y="208" text-anchor="middle"></text><text data-t="ls" x="520" y="232" text-anchor="middle"></text>`;
  const tx=id=>q1(sv,`[data-t="${id}"]`);
  const draw=()=>{
    const blame=ph===2;
    sv.querySelectorAll('line').forEach(l=>{
      const [ly,j,k]=l.dataset.e.split('-').map(Number),w=ly===1?W1[j][k]:W2[j],g=ly===1?g1[j][k]:g2[j],d=(blame?ly===2:ly===1)?0:.35;
      l.style.transition=`stroke-width .45s ease ${d}s,stroke .45s ease ${d}s`;
      l.style.stroke=blame?'var(--s2)':'var(--ink2)';l.style.strokeWidth=blame?1.5+16*Math.abs(g):1.5+7*Math.abs(w);
      l.setAttribute('stroke-dasharray',!blame&&w<0?'8 7':'none');
    });
    tx('i0').textContent=X[0].toFixed(2);tx('i1').textContent=X[1].toFixed(2);h.forEach((v,j)=>tx('h'+j).textContent=v.toFixed(2));tx('y').textContent=y.toFixed(2);
    tx('tg').textContent=ph>=1?'target '+T.toFixed(2):'';tx('ls').textContent=ph>=1?'loss '+L.toFixed(3):'';
    lg.textContent=blame?'Line thickness: how much blame each weight carries.':'Line thickness: the size of each weight. Dashed lines are negative weights.';
    st.innerHTML=`Round ${round}, step ${ph+1} of 4: ${NAMES[ph]} <span>· loss ${L.toFixed(3)}</span>`;
    bN.textContent='Next: '+(ph<3?NAMES[ph+1].toLowerCase():'forward pass again');
    cap.textContent=[`Numbers flow left to right. Each neuron adds up its weighted inputs and passes the result on. The output is ${y.toFixed(2)}.`,
      `The target was ${T.toFixed(2)}. Loss is half the squared gap: ${L.toFixed(3)}.`,
      'The error now flows right to left. The thickest lines are the weights that contributed most to the miss, so they will change most.',
      `Every weight moved a small step against its blame. Loss fell from ${L0.toFixed(3)} to ${L.toFixed(3)}. Real training repeats this millions of times.`][ph];
  };
  bN.onclick=()=>{
    if(ph<2)ph++;
    else if(ph===2){L0=L;W1=W1.map((r,j)=>r.map((w,k)=>w-LR*g1[j][k]));W2=W2.map((w,j)=>w-LR*g2[j]);fwd();ph=3}
    else{back();ph=0;round++}
    draw();
  };
  q1(el,'[data-r]').onclick=()=>{init();draw()};
  init();draw();
};

// ---- 6.2 A prediction sharpening as loss falls: six logits trained by gradient descent toward the corpus.
FIG.sharpen=el=>{
  const W=['dawn','night','noon','once','midnight','the'],P=[.7,.12,.08,.05,.03,.02],H=-P.reduce((s,p)=>s+p*Math.log(p),0);
  let z,n,timer=0;
  const soft=()=>{const m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),s=e.reduce((a,b)=>a+b,0);return e.map(v=>v/s)};
  const loss=q=>-P.reduce((s,p,i)=>s+p*Math.log(q[i]),0);
  el.innerHTML=`<div class="live"><h4>A prediction sharpens as loss falls</h4>
    <p class="hint">Context: “The carrier left port at ___”. Bar: the model’s probability. Tick: how often the corpus continues that way (illustrative shares).</p>
    <div data-b></div><p class="stat" data-st></p>
    <div class="row"><button data-1>Train one step</button><button data-run>Train 40 steps</button><button data-r>Start over</button></div>
    <p class="cap" data-c style="min-height:2.7em"></p></div>`;
  const box=q1(el,'[data-b]'),st=q1(el,'[data-st]'),cap=q1(el,'[data-c]'),bRun=q1(el,'[data-run]');
  box.innerHTML=W.map((w,i)=>`<div class="bar"><span style="font-family:var(--mono)">${w}</span><span class="bt"><i></i><u style="left:calc(${P[i]*100}% - 1.5px)"></u></span><span class="bv"></span></div>`).join('');
  const fills=box.querySelectorAll('i'),vals=box.querySelectorAll('.bv');
  const stop=()=>{clearInterval(timer);timer=0;bRun.textContent='Train 40 steps'};
  const step=()=>{const q=soft();z=z.map((v,i)=>v-1.5*(q[i]-P[i]));n++};
  const draw=()=>{
    const q=soft(),L=loss(q);
    q.forEach((v,i)=>{fills[i].style.width=(v*100).toFixed(1)+'%';vals[i].textContent=Math.round(v*100)+'%'});
    st.innerHTML=`Step ${n} · loss ${L.toFixed(2)} · perplexity ${Math.exp(L).toFixed(1)} <span>· floor ${H.toFixed(2)}</span>`;
    cap.textContent=!n?'Untrained: six equal guesses. A perplexity of 6 means the model is as unsure as a six-way toss-up.':L-H<.004?'At the floor. The bars match the corpus. Loss cannot fall further, because the text itself varies: carriers do not always leave at dawn.':'Each step moves probability toward the continuations the corpus actually contains, and the loss falls.';
  };
  q1(el,'[data-1]').onclick=()=>{stop();step();draw()};
  q1(el,'[data-r]').onclick=()=>{stop();z=W.map(()=>0);n=0;draw()};
  bRun.onclick=()=>{if(timer)return stop();let k=0;bRun.textContent='Pause';timer=setInterval(()=>{step();draw();if(++k>=40||!el.isConnected)stop()},90)};
  z=W.map(()=>0);n=0;draw();
};

// ---- 4.1 Embeddings drifting into clusters. A toy: words that share contexts pull together, others push apart.
const driftSim={
  G:[['Paris','Delhi','Tokyo','Cairo'],['frigate','carrier','submarine','destroyer'],['March','June','October','January']],
  S0:[[440,56],[110,226],[300,150],[92,70],[214,58],[468,212],[372,246],[70,150],[330,96],[452,134],[206,200],[504,96]],
  apart(p){ // keep the labels from overlapping, and inside the frame
    for(let pass=0;pass<4;pass++)for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){
      const dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1],ox=106-Math.abs(dx),oy=31-Math.abs(dy);
      if(ox>0&&oy>0){if(oy*3.4<ox){const s=(dy<0?-1:1)*oy/2;p[i][1]-=s;p[j][1]+=s}else{const s=(dx<0?-1:1)*ox/2;p[i][0]-=s;p[j][0]+=s}}
    }
    p.forEach(q=>{q[0]=Math.max(54,Math.min(546,q[0]));q[1]=Math.max(18,Math.min(262,q[1]))});
  },
  settles(p0){ // dry run: does this start end in three clean groups?
    const p=p0.map(q=>q.slice());let n=0;while(this.step(p)>=1.2&&++n<220);
    if(n>=220)return false;
    const c=[0,1,2].map(k=>[0,1].map(a=>(p[4*k][a]+p[4*k+1][a]+p[4*k+2][a]+p[4*k+3][a])/4));
    return p.every((q,i)=>{const d=c.map(m=>Math.hypot((q[0]-m[0])/1.7,q[1]-m[1]));return d.indexOf(Math.min(...d))===i>>2})&&
      p.every((q,i)=>p.every((r,j)=>j<=i||Math.abs(q[0]-r[0])>=101||Math.abs(q[1]-r[1])>=27));
  },
  step(p){
    const g=i=>i>>2,c=[0,1,2].map(k=>{const m=p.filter((_,i)=>g(i)===k);return [m.reduce((s,q)=>s+q[0],0)/4,m.reduce((s,q)=>s+q[1],0)/4]});
    const v=p.map((q,i)=>[(c[g(i)][0]-q[0])*.07,(c[g(i)][1]-q[1])*.07]),was=p.map(q=>q.slice());
    for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(a!==b){const dx=(c[a][0]-c[b][0])/1.7,dy=c[a][1]-c[b][1],d=Math.hypot(dx,dy)||1;if(d<150){const k=(150-d)*.035;p.forEach((_,i)=>{if(g(i)===a){v[i][0]+=dx/d*k*1.7;v[i][1]+=dy/d*k}})}}
    p.forEach((q,i)=>{q[0]+=v[i][0];q[1]+=v[i][1]});
    this.apart(p);
    return p.reduce((m,q,i)=>m+Math.abs(q[0]-was[i][0])+Math.abs(q[1]-was[i][1]),0); // net movement this tick
  }
};
FIG.drift=el=>{
  const words=driftSim.G.flat();let p,n,timer=0;
  el.innerHTML=`<div class="live"><h4>Training sorts the embedding table</h4>
    <svg viewBox="0 0 600 280" role="img" aria-label="Twelve words as points that move into three groups as training runs"></svg>
    <div class="row"><button data-run>Train</button><button data-r>Scramble</button></div>
    <p class="cap" data-c style="min-height:4em"></p></div>`;
  const sv=q1(el,'svg'),cap=q1(el,'[data-c]'),bRun=q1(el,'[data-run]');
  sv.innerHTML=words.map(w=>`<g><rect x="-50" y="-13" width="100" height="26" rx="13" fill="var(--card)" stroke="var(--rule)" stroke-width="1.5"/><text y="6" text-anchor="middle" style="fill:var(--ink)">${w}</text></g>`).join('');
  const gs=sv.querySelectorAll('g');
  const stop=()=>{clearInterval(timer);timer=0;bRun.textContent='Train'};
  const draw=done=>{
    p.forEach((q,i)=>gs[i].setAttribute('transform',`translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})`));
    cap.textContent=!n?'Before training each token’s numbers are random, so position means nothing. Press Train.':done?'Capitals, ships and months have separated. Nobody assigned the groups: tokens used in similar contexts were pulled together. A toy in two dimensions; a real table has thousands.':'Tokens that appear in similar contexts are being pulled together, and the rest pushed apart.';
  };
  bRun.onclick=()=>{if(timer)return stop();bRun.textContent='Pause';timer=setInterval(()=>{const m=driftSim.step(p);n++;const done=m<1.2||n>220;draw(done);if(done||!el.isConnected)stop()},33)};
  q1(el,'[data-r]').onclick=()=>{
    stop();let t=0;
    do{p=words.map(()=>[60+Math.random()*480,24+Math.random()*232]);for(let k=0;k<6;k++)driftSim.apart(p)}while(!driftSim.settles(p)&&++t<40);
    if(t>=40)p=driftSim.S0.map(q=>q.slice());
    n=0;draw();
  };
  p=driftSim.S0.map(q=>q.slice());n=0;draw();
};

// ---- Operable figures added in the second December 2026 revision. Each one runs the arithmetic its card
// ---- states, with the card's own numbers as the starting position, so the two can be checked against each other.
const fmtN=n=>Math.round(n).toLocaleString('en-US');
const press=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)};

// ---- 10.1 What the network must work through for each new token, with and without the key-value cache.
FIG.kvstep=el=>{
  const T=['The','ship','left','port','at','dawn','and','sailed','north'],P=5,R=T.length-P;let k=0,cache=true;
  el.innerHTML=`<div class="live"><h4>Work done for each new token</h4>
    <svg viewBox="0 0 600 124" role="img" aria-label="A row of nine token slots, five for the prompt and four for the reply, colored by whether each position is worked through now, read from the cache, or newly produced"></svg>
    <div class="row"><button data-n>Next token</button><button data-c class="on" aria-pressed="true">Cache on</button><button data-r>Start over</button></div>
    <p class="stat" data-st></p><p class="cap" data-cap style="min-height:2.7em"></p></div>`;
  const sv=q1(el,'svg'),bN=q1(el,'[data-n]'),bC=q1(el,'[data-c]'),st=q1(el,'[data-st]'),cap=q1(el,'[data-cap]');
  const work=(j,c)=>c?(j===1?P:1):P+j-1,sum=(n,c)=>{let s=0;for(let j=1;j<=n;j++)s+=work(j,c);return s};
  const hot='color-mix(in srgb,var(--s2) 30%,var(--card))',cool='color-mix(in srgb,var(--s1) 22%,var(--card))';
  const draw=()=>{
    let h=`<text x="170" y="18" text-anchor="middle">prompt</text><path d="M10 26H330" stroke="var(--ink2)" stroke-width="2"/><text x="462.5" y="18" text-anchor="middle">reply</text><path d="M335 26H590" stroke="var(--ink2)" stroke-width="2" stroke-dasharray="6 5"/>`;
    T.forEach((w,i)=>{
      const x=10+i*65,shown=i<P+k,isNew=k>0&&i===P+k-1,now=shown&&k>0&&!isNew&&(cache?k===1||i===P+k-2:true),cached=shown&&cache&&k>1&&!isNew&&!now;
      h+=`<rect x="${x}" y="36" width="60" height="44" rx="6" fill="${!shown?'var(--inset)':now?hot:cached?cool:'var(--card)'}" stroke="${!shown?'var(--rule)':isNew?'var(--ink)':now?'var(--s2)':cached?'var(--s1)':'var(--rule)'}" stroke-width="${isNew||now?3:2}"${shown?'':' stroke-dasharray="5 5"'}/>`+
        (shown?`<text x="${x+30}" y="65" text-anchor="middle" style="fill:var(--ink);font-weight:${now||isNew?600:400}">${w}</text>`:'');
    });
    const key=(x,f,s,t)=>`<rect x="${x}" y="100" width="18" height="18" rx="4" fill="${f}" stroke="${s}" stroke-width="2.5"/><text x="${x+26}" y="115">${t}</text>`;
    sv.innerHTML=h+key(10,hot,'var(--s2)','worked through now')+key(224,cool,'var(--s1)','read from cache')+key(412,'var(--card)','var(--ink)','new token');
    const w=k?work(k,cache):0,a=sum(k,true),b=sum(k,false);
    st.innerHTML=!k?'Five prompt tokens, nothing computed yet':`Token ${k} of ${R}: ${w} position${w>1?'s':''} worked through <span>· ${cache?a:b} so far${cache&&k>1?`, against ${b} with no cache`:''}</span>`;
    cap.textContent=!k?'The prompt is waiting. Press “Next token”.':k===1?'The first token needs the whole prompt, cache or no cache. That is the pause before a reply begins.':cache?'Earlier positions are read from the cache. Only the newest token goes through the network.':'With no cache, everything so far goes through the network again for each new token.';
    bN.disabled=k>=R;
  };
  bN.onclick=()=>{if(k<R){k++;draw()}};
  bC.onclick=()=>{cache=!cache;press(bC,cache);bC.textContent=cache?'Cache on':'Cache off';draw()};
  q1(el,'[data-r]').onclick=()=>{k=0;draw()};
  draw();
};

// ---- 4.2 Rotary position: two pairs turning at different speeds. The angle between two tokens' hands is gap × speed.
FIG.ropedial=el=>{
  const SP=[[1,'fast pair: 1 radian per token',150],[.1,'slow pair: 0.1 radian per token',450]],CY=122,R=84;
  el.innerHTML=`<div class="live"><h4>Position turns each pair of numbers</h4>
    <svg viewBox="0 0 600 270" role="img" aria-label="Two dials, one for a fast pair and one for a slow pair. On each, one hand marks the first token and another the second. The angle between the hands depends only on the gap between the tokens"></svg>
    <label><span>Position of the first token</span><input type="range" min="0" max="60" step="1" value="5" data-m aria-label="Position of the first token"><output></output></label>
    <label><span>Tokens between the two</span><input type="range" min="1" max="12" step="1" value="4" data-g aria-label="Gap between the two tokens"><output></output></label>
    <p class="stat" data-st></p><p class="cap">Slide the position and every hand turns, yet the angle between each pair of hands holds. Only the gap changes it.</p></div>`;
  const sv=q1(el,'svg'),rM=q1(el,'[data-m]'),rG=q1(el,'[data-g]'),[oM,oG]=el.querySelectorAll('output'),st=q1(el,'[data-st]');
  const up=()=>{
    const m=+rM.value,g=+rG.value;oM.textContent=m;oG.textContent=g;
    sv.innerHTML=SP.map(([sp,title,cx])=>{
      const a=m*sp,b=(m+g)*sp,d=(g*sp)%(2*Math.PI),pt=(ang,r)=>`${(cx+r*Math.cos(ang)).toFixed(1)} ${(CY-r*Math.sin(ang)).toFixed(1)}`;
      return `<text x="${cx}" y="20" text-anchor="middle" style="fill:var(--ink)">${title}</text><circle cx="${cx}" cy="${CY}" r="${R}" fill="var(--card)" stroke="var(--rule)" stroke-width="2"/>`+
        `<path d="M${cx} ${CY}L${pt(a,46)}A46 46 0 ${d>Math.PI?1:0} 0 ${pt(b,46)}Z" fill="color-mix(in srgb,var(--ink2) 24%,transparent)"/>`+
        `<path d="M${cx} ${CY}L${pt(a,R-7)}" stroke="var(--s1)" stroke-width="5" stroke-linecap="round"/><path d="M${cx} ${CY}L${pt(b,R-7)}" stroke="var(--s2)" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${CY}" r="5" fill="var(--ink)"/>`+
        `<text x="${cx}" y="234" text-anchor="middle" data-angle>${g} × ${sp} = <tspan style="fill:var(--ink);font-weight:600">${(g*sp).toFixed(2)}</tspan> radians apart</text>`;
    }).join('')+`<path d="M176 258h24" stroke="var(--s1)" stroke-width="5" stroke-linecap="round"/><text x="208" y="264">first token</text><path d="M330 258h24" stroke="var(--s2)" stroke-width="5" stroke-linecap="round"/><text x="362" y="264">second token</text>`;
    st.innerHTML=`Positions ${m} and ${m+g} <span>· ${g} apart, wherever they sit in the text</span>`;
  };
  rM.oninput=rG.oninput=up;up();
};

// ---- 8.5 Low-rank adaptation: a tall thin table times a short wide one gives a full correction.
// The sample is 16 wide so every cell can be drawn. The counts in the status line are for a real 4,096-wide table.
FIG.lorafig=el=>{
  const N=16,D=4096;let s=20261;const rnd=()=>{s=s*16807%2147483647;return s/1073741823.5-1};
  const Bm=Array.from({length:N},()=>Array.from({length:8},rnd)),Am=Array.from({length:8},()=>Array.from({length:N},rnd));
  el.innerHTML=`<div class="live"><h4>Two thin tables multiply into a full correction</h4>
    <p class="hint">A 16-wide sample, so every cell can be drawn. Blue is negative, orange positive.</p>
    <svg viewBox="0 0 600 244" role="img" aria-label="A tall thin table B, a short wide table A, and their product, a full square table. Raising the rank widens B, deepens A and makes the product less regular"></svg>
    <label><span>Rank</span><input type="range" min="1" max="8" step="1" value="1" data-k aria-label="Rank"><output></output></label>
    <p class="stat" data-st></p><p class="cap" data-c style="min-height:2.7em"></p></div>`;
  const sv=q1(el,'svg'),rk=q1(el,'[data-k]'),out=q1(el,'output'),st=q1(el,'[data-st]'),cap=q1(el,'[data-c]');
  const cell=(x,y,v,mx)=>`<rect x="${x}" y="${y}" width="11" height="11" rx="1.5" fill="color-mix(in srgb,var(--${v<0?'s1':'s2'}) ${Math.round(Math.min(1,Math.abs(v)/mx)*100)}%,var(--card))"/>`;
  const up=()=>{
    const r=+rk.value;out.textContent=r;
    const P=Bm.map(row=>Array.from({length:N},(_,j)=>{let t=0;for(let k=0;k<r;k++)t+=row[k]*Am[k][j];return t})),mx=Math.max(...P.flat().map(Math.abs));
    let h='';
    for(let i=0;i<N;i++)for(let k=0;k<r;k++)h+=cell(12+k*12,12+i*12,Bm[i][k],1);
    for(let k=0;k<r;k++)for(let j=0;j<N;j++)h+=cell(152+j*12,12+k*12,Am[k][j],1);
    for(let i=0;i<N;i++)for(let j=0;j<N;j++)h+=cell(396+j*12,12+i*12,P[i][j],mx);
    sv.innerHTML=h+`<text x="130" y="${22+r*6}" text-anchor="middle" style="font-size:24px;fill:var(--ink)">×</text><text x="370" y="116" text-anchor="middle" style="font-size:24px;fill:var(--ink)">=</text>`+
      `<text x="12" y="230">B: 16 × ${r}</text><text x="152" y="${34+r*12}">A: ${r} × 16</text><text x="396" y="230">B × A, the correction</text>`;
    st.innerHTML=`Rank ${r} on a 4,096 × 4,096 table: ${fmtN(2*D*r)} numbers trained <span>· ${(2*r/D*100).toFixed(2)}% of its ${fmtN(D*D)}</span>`;
    cap.textContent=r===1?'Rank 1: every row of the correction is one pattern, scaled up or down. It is the simplest change a table can take.':`Rank ${r}: every row is a blend of ${r} patterns. Each added rank buys a richer correction for two more thin strips.`;
  };
  rk.oninput=up;up();
};

// ---- 11.4 Compounding error: the chance of finishing n steps cleanly is p to the power n.
FIG.chain=el=>{
  el.innerHTML=`<div class="live"><h4>Chance of finishing every step without an error</h4>
    <svg viewBox="0 0 600 158" role="img" aria-label="The chance of an error-free run plotted against the number of steps. It falls as the task gets longer. A marker shows the chosen task"></svg>
    <label><span>Right at each step</span><input type="range" min="80" max="99.5" step="0.5" value="95" data-p aria-label="How often each step is right, in percent"><output></output></label>
    <label><span>Steps in the task</span><input type="range" min="1" max="50" step="1" value="20" data-n aria-label="Steps in the task"><output></output></label>
    <p class="stat" data-st></p><p class="cap" data-c style="min-height:2.7em"></p></div>`;
  const sv=q1(el,'svg'),rP=q1(el,'[data-p]'),rN=q1(el,'[data-n]'),[oP,oN]=el.querySelectorAll('output'),st=q1(el,'[data-st]'),cap=q1(el,'[data-c]');
  const X=n=>58+n/50*500,Y=v=>128-v*108,pct=v=>(v*100).toFixed(v<.0995?1:0)+'%';
  const up=()=>{
    const p=+rP.value/100,n=+rN.value,v=Math.pow(p,n),need=Math.pow(.9,1/n)*100,ps=(+rP.value).toFixed(1).replace('.0','')+'%';
    oP.textContent=ps;oN.textContent=n;
    const d=Array.from({length:51},(_,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(Math.pow(p,i)).toFixed(1)).join(''),far=X(n)>500;
    sv.innerHTML=`<path d="M58 20V128H566" fill="none" stroke="var(--rule)" stroke-width="2"/><text x="50" y="26" text-anchor="end">100%</text><text x="50" y="134" text-anchor="end">0%</text>`+
      [10,20,30,40,50].map(t=>`<text x="${X(t)}" y="151" text-anchor="middle">${t}${t===50?' steps':''}</text>`).join('')+
      `<path d="${d}" fill="none" stroke="var(--s1)" stroke-width="3.5" stroke-linejoin="round"/><path d="M${X(n).toFixed(1)} 128V${Y(v).toFixed(1)}" stroke="var(--ink2)" stroke-width="2" stroke-dasharray="5 5"/>`+
      `<circle cx="${X(n).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="8" fill="var(--s2)" stroke="var(--card)" stroke-width="2.5"/>`+
      `<text x="${far?(X(n)-13).toFixed(1):(X(n)+13).toFixed(1)}" y="${Math.max(36,Y(v)-13).toFixed(1)}" text-anchor="${far?'end':'start'}" style="fill:var(--ink);font-weight:600">${pct(v)}</text>`;
    st.textContent=`A clean run ${pct(v)} of the time`;
    cap.textContent=`Nine clean runs in ten would need each step right ${need.toFixed(need>99.9?2:1)}% of the time. Assumes nothing catches a slip.`;
  };
  rP.oninput=rN.oninput=up;up();
};

// ---- 2.2 (technical) MinHash banding: the chance a pair is compared, 1 − (1 − J^r)^b, against true similarity J.
FIG.minhashfig=el=>{
  el.innerHTML=`<div class="live split"><h4>Banding turns a slope into a cliff</h4>
    <svg viewBox="0 0 400 216" role="img" aria-label="The chance that two documents are compared, plotted against their true similarity. Banding bends the straight diagonal into an S-shaped curve"></svg>
    <div class="ctl"><label><span>Bands b</span><input type="range" min="1" max="50" step="1" value="20" data-b aria-label="Number of bands"><output></output></label>
    <label><span>Values per band r</span><input type="range" min="1" max="10" step="1" value="5" data-r aria-label="Hash values in each band"><output></output></label>
    <p class="stat" data-st></p><p class="cap" data-c></p></div></div>`;
  const sv=q1(el,'svg'),rB=q1(el,'[data-b]'),rR=q1(el,'[data-r]'),[oB,oR]=el.querySelectorAll('output'),st=q1(el,'[data-st]'),cap=q1(el,'[data-c]');
  const X=j=>58+j*326,Y=p=>170-p*150,pc=v=>v>.9995?'100%':v<.0005?'0%':(v*100).toFixed(1)+'%';
  const up=()=>{
    const b=+rB.value,r=+rR.value,P=j=>1-Math.pow(1-Math.pow(j,r),b),a=P(.3),c=P(.7);oB.textContent=b;oR.textContent=r;
    const d=Array.from({length:101},(_,i)=>(i?'L':'M')+X(i/100).toFixed(1)+' '+Y(P(i/100)).toFixed(1)).join('');
    sv.innerHTML=`<path d="M58 20V170H388" fill="none" stroke="var(--rule)" stroke-width="2"/><path d="M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="5 5"/>`+
      `<text x="52" y="26" text-anchor="end">100%</text><text x="52" y="176" text-anchor="end">0%</text>`+
      [0,.3,.7,1].map(v=>`<text x="${X(v)}" y="192" text-anchor="middle">${v}</text>`).join('')+`<text x="${X(.5)}" y="212" text-anchor="middle">true similarity J</text>`+
      `<path d="${d}" fill="none" stroke="var(--s1)" stroke-width="3.5" stroke-linejoin="round"/>`+
      `<circle cx="${X(.3)}" cy="${Y(a).toFixed(1)}" r="7" fill="var(--ink)" stroke="var(--card)" stroke-width="2"/><circle cx="${X(.7)}" cy="${Y(c).toFixed(1)}" r="7" fill="var(--s2)" stroke="var(--card)" stroke-width="2"/>`;
    st.innerHTML=`<i class="sw" style="background:var(--ink)"></i>J = 0.3: compared ${pc(a)}<br><i class="sw" style="background:var(--s2)"></i>J = 0.7: compared ${pc(c)}`;
    cap.textContent=b===1&&r===1?'One value: the chance equals J, the dashed line.':`${b*r} hash values: ${b} band${b>1?'s':''} of ${r}.`;
  };
  rB.oninput=rR.oninput=up;up();
};

// ---- 2.3 (technical) The base-rate trap: precision = πr / (πr + (1 − π)f), shown on 2,000 documents.
FIG.baserate=el=>{
  const N=2000,COLS=50;
  el.innerHTML=`<div class="live split"><h4>2,000 documents through a filter, at illustrative rates</h4>
    <svg viewBox="0 0 400 320" style="max-width:15.5em" role="img" aria-label="2,000 squares, one per document, colored by what the filter did: removed and unwanted, removed though acceptable, unwanted but missed, and kept"></svg>
    <div class="ctl"><label><span>Unwanted π</span><input type="range" min="0.5" max="20" step="0.5" value="1" data-pi aria-label="Share of documents that are unwanted, in percent"><output></output></label>
    <label><span>Caught r</span><input type="range" min="50" max="100" step="1" value="95" data-r aria-label="Share of unwanted documents caught, in percent"><output></output></label>
    <label><span>Wrongly flagged f</span><input type="range" min="0.1" max="10" step="0.1" value="2" data-f aria-label="Share of acceptable documents flagged, in percent"><output></output></label>
    <p class="stat" data-st></p></div></div>`;
  const sv=q1(el,'svg'),rPi=q1(el,'[data-pi]'),rR=q1(el,'[data-r]'),rF=q1(el,'[data-f]'),[oPi,oR,oF]=el.querySelectorAll('output'),st=q1(el,'[data-st]');
  let h='';for(let i=0;i<N;i++)h+=`<rect x="${(i%COLS)*8+.8}" y="${((i/COLS)|0)*8+.8}" width="6.4" height="6.4" rx="1.2"/>`;
  sv.innerHTML=h;const cells=sv.children,quiet='color-mix(in srgb,var(--ink2) 26%,var(--inset))';
  const up=()=>{
    const pi=+rPi.value/100,r=+rR.value/100,f=+rF.value/100,bad=Math.round(N*pi),hit=Math.round(bad*r),miss=bad-hit,fp=Math.round((N-bad)*f),prec=pi*r/(pi*r+(1-pi)*f);
    oPi.textContent=+rPi.value+'%';oR.textContent=+rR.value+'%';oF.textContent=+rF.value+'%';
    for(let i=0;i<N;i++)cells[i].setAttribute('fill',i<hit?'var(--s1)':i<hit+fp?'var(--s2)':i<hit+fp+miss?'var(--ink)':quiet);
    st.innerHTML=`<i class="sw" style="background:var(--s1)"></i>${hit} unwanted, removed<br><i class="sw" style="background:var(--s2)"></i>${fp} fine, removed too<br><i class="sw" style="background:var(--ink)"></i>${miss} unwanted, missed<br>Removals that deserved it: ${Math.round(prec*100)}%`;
  };
  rPi.oninput=rR.oninput=rF.oninput=up;up();
};

// ---- 7.4 (technical) Lifetime compute, 6·N·D_train + 2·N·D_served, for two published training recipes:
// Chinchilla (70B parameters, 1.4 trillion tokens) and Llama 3 8B (about 15 trillion tokens).
FIG.lifetime=el=>{
  const M=[['70B, trained on 1.4 trillion tokens',70e9,1.4e12],['8B, trained on 15 trillion tokens',8e9,15e12]],T=M.map(([,n,d])=>6*n*d),cross=(T[1]-T[0])/(2*(M[0][1]-M[1][1]));
  const words=d=>d>=1e12?`${+(d/1e12).toPrecision(2)} trillion`:`${+(d/1e9).toPrecision(2)} billion`,sci=v=>{const e=Math.floor(Math.log10(v));return `${(v/10**e).toFixed(1)} × 10<sup>${e}</sup>`};
  el.innerHTML=`<div class="live split"><h4>Compute over a model’s life</h4>
    <svg viewBox="0 0 400 186" role="img" aria-label="Two stacked bars, one per model, each split into compute spent on training and compute spent on serving"></svg>
    <div class="ctl"><label><span>Tokens served</span><input type="range" min="10" max="14" step="0.05" value="12" data-d aria-label="Tokens served over the model’s life, as a power of ten"><output style="min-width:6.4em"></output></label>
    <p class="stat" data-st></p><p class="cap" data-c></p></div></div>`;
  const sv=q1(el,'svg'),rD=q1(el,'[data-d]'),out=q1(el,'output'),st=q1(el,'[data-st]');
  q1(el,'[data-c]').textContent=`The 8B model’s larger training bill is repaid after ${words(cross)} tokens served. Compute only: the two models are not equally capable.`;
  const up=()=>{
    const D=10**+rD.value,S=M.map(([,n])=>2*n*D),k=380/Math.max(T[0]+S[0],T[1]+S[1]);out.textContent=words(D);
    sv.innerHTML=M.map(([name],i)=>{const y=6+i*72;return `<text x="10" y="${y+16}" style="fill:var(--ink)">${name}</text>`+
      `<rect x="10" y="${y+26}" width="${Math.max(1,T[i]*k-2).toFixed(1)}" height="28" rx="3" fill="var(--s1)"/><rect x="${(10+T[i]*k).toFixed(1)}" y="${y+26}" width="${Math.max(1,S[i]*k).toFixed(1)}" height="28" rx="3" fill="var(--s2)"/>`}).join('')+
      `<rect x="10" y="160" width="16" height="16" rx="3" fill="var(--s1)"/><text x="34" y="174">training, once</text><rect x="196" y="160" width="16" height="16" rx="3" fill="var(--s2)"/><text x="220" y="174">serving, per token</text>`;
    st.innerHTML=`70B: ${sci(T[0]+S[0])} operations<br>8B: ${sci(T[1]+S[1])} operations`;
  };
  rD.oninput=up;up();
};

// ---- 9.1 (technical) Is a lead real? The 95% interval on the difference between two benchmark scores.
// Unpaired: the two standard errors add in quadrature. Paired: sd of per-question differences over root n,
// where a difference is +1, 0 or −1, so its variance is (share of questions the models disagree on) − lead².
FIG.leadfig=el=>{
  const PB=.8,DIS=.12;let paired=false;
  el.innerHTML=`<div class="live split"><h4>Is model A’s lead real?</h4>
    <svg viewBox="0 0 400 138" role="img" aria-label="A number line of model A’s lead over model B in points, with the measured lead and its 95 percent interval. If the interval crosses zero, the lead may be chance"></svg>
    <div class="ctl"><label><span>Questions</span><input type="range" min="2" max="4" step="0.05" value="2.7" data-n aria-label="Number of test questions, as a power of ten"><output></output></label>
    <label><span>Lead, points</span><input type="range" min="0.5" max="6" step="0.5" value="2" data-l aria-label="Model A’s lead in points"><output></output></label>
    <div class="row"><button data-p aria-pressed="false">Compare question by question</button></div></div>
    <p class="stat" data-st></p><p class="cap" data-c style="min-height:2.7em"></p></div>`;
  const sv=q1(el,'svg'),rN=q1(el,'[data-n]'),rL=q1(el,'[data-l]'),[oN,oL]=el.querySelectorAll('output'),bP=q1(el,'[data-p]'),st=q1(el,'[data-st]'),cap=q1(el,'[data-c]');
  const X=v=>200+v*22,sg=v=>(v<0?'−':'+')+Math.abs(v).toFixed(1);
  const up=()=>{
    const n=+(10**+rN.value).toPrecision(2),L=+rL.value/100,pa=PB+L,se=paired?Math.sqrt((DIS-L*L)/n):Math.sqrt(pa*(1-pa)/n+PB*(1-PB)/n);
    const hw=1.96*se*100,lo=L*100-hw,hi=L*100+hw,clear=lo>0,one=1.96*Math.sqrt(PB*(1-PB)/n)*100,c=clear?'var(--s1)':'var(--ink2)';
    oN.textContent=fmtN(n);oL.textContent=(L*100).toFixed(1);
    sv.innerHTML=`<rect x="${X(-8.6)}" y="8" width="${X(0)-X(-8.6)}" height="84" fill="color-mix(in srgb,var(--ink2) 11%,transparent)"/><text x="${X(-8.3)}" y="30">B may be ahead</text>`+
      `<path d="M${X(-8.6)} 92H${X(8.6)}" stroke="var(--rule)" stroke-width="2"/><path d="M200 4V92" stroke="var(--ink)" stroke-width="2"/>`+
      [-8,-4,0,4,8].map(t=>`<text x="${X(t)}" y="112" text-anchor="middle">${t>0?'+':t<0?'−':''}${Math.abs(t)}</text>`).join('')+`<text x="200" y="132" text-anchor="middle">A’s lead over B, in points</text>`+
      `<path d="M${Math.max(X(-8.4),X(lo)).toFixed(1)} 60H${Math.min(X(8.4),X(hi)).toFixed(1)}" stroke="${c}" stroke-width="10" stroke-linecap="round"/><circle cx="${X(L*100).toFixed(1)}" cy="60" r="9" fill="${c}" stroke="var(--card)" stroke-width="3"/>`;
    st.innerHTML=`95% interval: ${sg(lo)} to ${sg(hi)} <span>· ${clear?'clear of zero':'includes zero: may be chance'}</span>`;
    cap.textContent=`B scores 80%. Each score alone is good to ± ${one.toFixed(1)} points. Question by question assumes the two disagree on 12% of questions.`;
  };
  bP.onclick=()=>{paired=!paired;press(bP,paired);up()};
  rN.oninput=rL.oninput=up;up();
};

// ---- 10.5 (technical) Uniform 4-bit quantization: step = largest weight / 7, fifteen levels from −7 to +7 steps.
FIG.quantgrid=el=>{
  const W=[-.42,-.31,-.26,-.2,-.15,-.11,-.07,-.04,-.01,.02,.05,.09,.12,.16,.21,.25,.3,.36,.45];let held=false;
  el.innerHTML=`<div class="live split"><h4>One large weight stretches the grid for all</h4>
    <svg viewBox="0 0 400 196" role="img" aria-label="Twenty weights on a number line crossed by the fifteen levels of a 4-bit grid. Above the grid, the weights as trained. Below it, the values they are stored as after rounding"></svg>
    <div class="ctl"><label><span>Largest weight</span><input type="range" min="0.5" max="5" step="0.1" value="0.5" data-o aria-label="Size of the largest weight in the group"><output></output></label>
    <div class="row"><button data-h aria-pressed="false">Hold the largest back</button></div>
    <p class="stat" data-st></p></div><p class="cap" data-c></p></div>`;
  const sv=q1(el,'svg'),rO=q1(el,'[data-o]'),out=q1(el,'output'),bH=q1(el,'[data-h]'),st=q1(el,'[data-st]'),cap=q1(el,'[data-c]');
  const up=()=>{
    const o=+rO.value,top=held?Math.max(...W.map(Math.abs)):o,s=top/7,X=v=>200+v/top*172,q=W.map(w=>Math.round(w/s)*s),zeros=q.filter(v=>v===0).length,err=W.reduce((a,w,i)=>a+Math.abs(w-q[i]),0)/W.length;
    out.textContent=o.toFixed(1);
    let h='';for(let k=-7;k<=7;k++)h+=`<path d="M${(200+k/7*172).toFixed(1)} 62V126" stroke="${k?'var(--rule)':'var(--ink2)'}" stroke-width="${k?1.5:2.5}"/>`;
    W.forEach((w,i)=>{h+=`<path d="M${X(w).toFixed(1)} 52L${X(q[i]).toFixed(1)} 136" stroke="var(--ink2)" stroke-width="1" opacity=".55"/>`});
    W.forEach((w,i)=>{h+=`<circle cx="${X(w).toFixed(1)}" cy="46" r="5.5" fill="var(--s1)" opacity=".8"/><circle cx="${X(q[i]).toFixed(1)}" cy="142" r="6" fill="var(--ink)" opacity=".6"/>`});
    const ox=held?388:372;h+=`<path d="M${ox} 52V136" stroke="var(--s2)" stroke-width="${held?2.5:1}"${held?' stroke-dasharray="5 4"':''}/><circle cx="${ox}" cy="46" r="7" fill="var(--s2)" stroke="var(--card)" stroke-width="1.5"/><circle cx="${ox}" cy="142" r="7" fill="var(--s2)" stroke="var(--card)" stroke-width="1.5"/>`;
    sv.innerHTML=h+`<text x="12" y="24">as trained</text><text x="388" y="24" text-anchor="end" style="fill:var(--ink)">largest: ${o.toFixed(1)}${held?', kept exact':''}</text>`+
      `<text x="12" y="170">as stored</text><text x="28" y="192" text-anchor="middle">−${top.toFixed(2)}</text><text x="200" y="192" text-anchor="middle">0</text><text x="372" y="192" text-anchor="middle">+${top.toFixed(2)}</text>`;
    st.innerHTML=`Step ${s.toFixed(3)} · ${zeros} of ${W.length} stored as zero <span>· average error ${err.toFixed(3)}</span>`;
    cap.textContent=held?'Stored on its own, the largest weight no longer sets the grid for the rest.':o>=1.5?'The grid must reach the largest weight. Most small weights now round to zero.':'Fifteen levels, from −7 to +7 steps, span the largest weight. Drag it outward.';
  };
  bH.onclick=()=>{held=!held;press(bH,held);up()};
  rO.oninput=up;up();
};
