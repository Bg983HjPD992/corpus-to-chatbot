// Operable, animated figures added in the December 2026 revision. Each takes an empty element and fills it.
// All four run real arithmetic on a toy problem; none plays back a recording.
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
