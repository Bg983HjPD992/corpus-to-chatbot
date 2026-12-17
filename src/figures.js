// Figures and small interactive demos. Each takes an empty element and fills it.
const FIG={};
const svg=(w,h,inner,label)=>`<svg viewBox="0 0 ${w} ${h}" role="img"${label?` aria-label="${label}"`:''}>${inner}</svg>`;

FIG.mix=el=>{
  const d=[['Common Crawl',60,'410 billion'],['WebText2',22,'19 billion'],['Books1',8,'12 billion'],['Books2',8,'55 billion'],['Wikipedia',3,'3 billion']];
  el.innerHTML=`<figure class="chart"><figcaption>GPT-3: share of training examples by source</figcaption>`+
    d.map(([n,p,t])=>`<div class="bar" title="${n}: ${p}% of training examples, ${t} tokens available"><span class="bl">${n}</span><span class="bt"><i style="width:${p/60*100}%"></i></span><span class="bv">${p}%</span></div>`).join('')+
    `<p class="cap">Shares are rounded in the paper and sum to 101%. Sources ranged from 3 billion tokens (Wikipedia) to 410 billion (Common Crawl). Brown et al., 2020.</p></figure>`;
};

FIG.bpe=el=>{
  const corpus='the strategist studied the strategy and the state of the stakes . the states restated the strategic stakes and the strategist stated the strategy . the state studied the stated strategy'.split(' ');
  const sample='the strategist restated the stakes'.split(' ');
  const start=w=>['_',...w];
  const mergeWord=(w,a,b)=>{const o=[];for(let i=0;i<w.length;i++){if(w[i]===a&&w[i+1]===b){o.push(a+b);i++}else o.push(w[i])}return o};
  let words=corpus.map(start);const merges=[];
  for(let m=0;m<30;m++){
    const c=new Map();
    for(const w of words)for(let i=0;i<w.length-1;i++){const k=w[i]+'\u0001'+w[i+1];c.set(k,(c.get(k)||0)+1)}
    let best=null,bn=1;for(const[k,n]of c)if(n>bn){bn=n;best=k}
    if(!best)break;
    const[a,b]=best.split('\u0001');merges.push([a,b,bn]);words=words.map(w=>mergeWord(w,a,b));
  }
  const base=new Set(corpus.join('')+'_').size,show=t=>t.replace('_','␣');
  el.innerHTML=`<div class="live"><h4>Byte-pair encoding on a tiny corpus</h4>
    <label><span>Merges</span><input type="range" min="0" max="${merges.length}" value="0" aria-label="Number of merges"><output></output></label>
    <div class="chips" data-s></div><p class="cap" data-c></p><p class="cap" data-m></p></div>`;
  const r=el.querySelector('input'),o=el.querySelector('output'),s=el.querySelector('[data-s]'),c=el.querySelector('[data-c]'),mm=el.querySelector('[data-m]');
  const up=()=>{
    const n=+r.value;o.textContent=n;
    let ws=sample.map(start);for(let i=0;i<n;i++)ws=ws.map(w=>mergeWord(w,merges[i][0],merges[i][1]));
    const toks=ws.flat();
    s.innerHTML=toks.map((t,i)=>`<span class="chip${i%2?' alt':''}">${show(t)}</span>`).join('');
    c.textContent=`“the strategist restated the stakes” is now ${toks.length} tokens. Vocabulary: ${base} characters plus ${n} merged tokens. ␣ marks a space.`;
    mm.textContent=n?`Merge ${n}: “${show(merges[n-1][0])}” followed by “${show(merges[n-1][1])}” appeared ${merges[n-1][2]} times, so the pair became one token.`:'No merges yet. Every character is its own token.';
  };
  r.oninput=up;up();
};

FIG.attn=el=>{
  const T=['The','carrier','left','port','because','it','was','ordered','north'];
  const Wt=[[1],[.55,.45],[.10,.70,.20],[.05,.20,.55,.20],[.03,.15,.40,.27,.15],[.03,.62,.08,.12,.05,.10],[.02,.18,.05,.03,.07,.50,.15],[.02,.40,.05,.04,.06,.28,.10,.05],[.01,.10,.22,.15,.03,.06,.04,.33,.06]];
  el.innerHTML=`<div class="live"><h4>Where does each word look?</h4><div class="row" data-t></div><p class="cap" data-c></p><p class="cap">Illustrative weights for one imagined attention head. Real heads are messier, and a large model has thousands of them.</p></div>`;
  const row=el.querySelector('[data-t]'),cap=el.querySelector('[data-c]');
  const draw=s=>{
    row.innerHTML=T.map((t,i)=>{const w=i<=s?Wt[s][i]:null;return `<button class="tok${i===s?' sel':''}${w===null?' masked':''}" style="--w:${w===null?0:Math.round(w*80)}%" data-i="${i}">${t}<small>${w===null?'hidden':Math.round(w*100)+'%'}</small></button>`}).join('');
    const top=Wt[s].indexOf(Math.max(...Wt[s]));
    cap.textContent=`“${T[s]}” takes ${Math.round(Wt[s][top]*100)}% of its update from “${T[top]}”.`+(s<T.length-1?' Words to its right are hidden from it: it cannot see the future.':'');
  };
  row.onclick=e=>{const b=e.target.closest('.tok');if(b)draw(+b.dataset.i)};
  draw(5);
};

FIG.temp=el=>{
  const C=[['sail',3.2],['attack',3.0],['withdraw',2.6],['return',2.4],['scatter',0.8]];
  el.innerHTML=`<div class="live"><h4>“The admiral ordered the fleet to …”</h4><div data-b></div>
    <label><span>Temperature</span><input type="range" min="0.1" max="2" step="0.1" value="1" aria-label="Temperature"><output></output></label>
    <div class="row"><button data-d>Draw 8 samples</button></div>
    <p class="cap" data-s style="min-height:2.7em"></p></div>`;
  const r=el.querySelector('input'),o=el.querySelector('output'),b=el.querySelector('[data-b]'),s=el.querySelector('[data-s]');let p=[];
  const up=()=>{
    const t=+r.value;o.textContent=t.toFixed(1);
    const e=C.map(c=>Math.exp(c[1]/t)),z=e.reduce((a,x)=>a+x,0);p=e.map(x=>x/z);
    b.innerHTML=C.map((c,i)=>`<div class="bar" title="${c[0]}: ${(p[i]*100).toFixed(1)}%"><span class="bl">${c[0]}</span><span class="bt"><i style="width:${p[i]*100}%"></i></span><span class="bv">${Math.round(p[i]*100)}%</span></div>`).join('');
    s.textContent='Illustrative scores for five candidates. A real model scores its whole vocabulary.';
  };
  el.querySelector('[data-d]').onclick=()=>{
    s.textContent='Drew: '+Array.from({length:8},()=>{let x=Math.random(),i=0;while(i<C.length-1&&x>p[i]){x-=p[i];i++}return C[i][0]}).join(', ')+'.';
  };
  r.oninput=up;up();
};

FIG.params=el=>{
  const P={'GPT-2 small':[12,768,1024],'GPT-2 XL':[48,1600,1024],'GPT-3':[96,12288,2048]},V=50257;
  el.innerHTML=`<div class="live"><h4>Parameter calculator</h4><div class="row">${Object.keys(P).map(k=>`<button data-p="${k}">${k}</button>`).join('')}</div>
    <label><span>Layers</span><input type="range" min="1" max="128" value="12" aria-label="Layers"><output></output></label>
    <label><span>Width</span><input type="range" min="64" max="16384" step="64" value="768" aria-label="Width"><output></output></label>
    <ul class="nums" data-o></ul><div data-b></div>
    <p class="cap">A GPT-style model with a 50,257-token vocabulary. Each block has 4d² attention weights and 8d² feed-forward weights, plus small terms.</p></div>`;
  const [rL,rd]=el.querySelectorAll('input'),[oL,od]=el.querySelectorAll('output'),out=el.querySelector('[data-o]'),bars=el.querySelector('[data-b]');let ctx=1024;
  const f=n=>n>=1e9?(n/1e9).toFixed(n>=1e11?0:2)+' billion':n>=1e6?(n/1e6).toFixed(n>=1e8?0:1)+' million':Math.round(n).toLocaleString('en-US');
  const up=()=>{
    const L=+rL.value,d=+rd.value;oL.textContent=L;od.textContent=d.toLocaleString('en-US');
    const att=L*(4*d*d+4*d),mlp=L*(8*d*d+5*d),emb=V*d+ctx*d,tot=att+mlp+emb+L*4*d+2*d,gb=tot*2/1e9;
    out.innerHTML=`<li><b>${f(tot)} parameters</b><span>${gb>=10?Math.round(gb):gb.toFixed(2)} GB of storage at 16 bits each</span></li>`;
    bars.innerHTML=[['Feed-forward',mlp],['Attention',att],['Embeddings',emb]].map(([n,v])=>`<div class="bar" title="${n}: ${f(v)}"><span class="bl">${n}</span><span class="bt"><i style="width:${v/tot*100}%"></i></span><span class="bv">${Math.round(v/tot*100)}%</span></div>`).join('');
    el.querySelectorAll('[data-p]').forEach(b=>{const p=P[b.dataset.p];b.classList.toggle('on',p[0]===L&&p[1]===d)});
  };
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{[rL.value,rd.value,ctx]=P[b.dataset.p];up()});
  rL.oninput=rd.oninput=up;up();
};

FIG.curve=el=>{
  const X=x=>50+x*5,Y=y=>300-(y-1)*70,tr=x=>1.25+3.2*Math.exp(-x/16),va=x=>tr(x)+.18+(x>55?.0004*(x-55)**2:0);
  const P=f=>Array.from({length:101},(_,i)=>(i?'L':'M')+X(i)+' '+Y(f(i)).toFixed(1)).join('');
  el.innerHTML=`<figure class="chart"><figcaption>Reading a loss curve</figcaption>${svg(600,340,`
    <line x1="50" y1="300" x2="560" y2="300" stroke="var(--rule)" stroke-width="2"/><line x1="50" y1="24" x2="50" y2="300" stroke="var(--rule)" stroke-width="2"/>
    <line x1="${X(55)}" y1="54" x2="${X(55)}" y2="300" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="4 5"/>
    <path d="${P(tr)}" fill="none" stroke="var(--s1)" stroke-width="3"/><path d="${P(va)}" fill="none" stroke="var(--s2)" stroke-width="3"/>
    <circle cx="${X(100)}" cy="${Y(tr(100)).toFixed(1)}" r="5" fill="var(--s1)"/><circle cx="${X(100)}" cy="${Y(va(100)).toFixed(1)}" r="5" fill="var(--s2)"/>
    <text x="${X(100)-10}" y="${(Y(tr(100))-12).toFixed(1)}" text-anchor="end">training loss</text><text x="${X(100)-10}" y="${(Y(va(100))-16).toFixed(1)}" text-anchor="end">held-out loss</text>
    <text x="${X(55)-10}" y="46" text-anchor="end">learning</text><text x="${X(55)+10}" y="46">memorizing</text>
    <text x="305" y="330" text-anchor="middle">training steps</text><text x="58" y="20">loss</text>`,'Two loss curves that fall together, then separate')}
    <p class="cap">Illustrative shape, not data from a real run. Stop where the held-out curve turns upward.</p></figure>`;
};

FIG.act=el=>{
  const erf=x=>{const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))};
  const g=x=>x*.5*(1+erf(x/Math.SQRT2)),X=x=>300+x*80,Y=y=>240-y*66;
  const P=f=>Array.from({length:61},(_,i)=>{const x=-3+i/10;return (i?'L':'M')+X(x).toFixed(1)+' '+Y(f(x)).toFixed(1)}).join('');
  el.innerHTML=`<figure class="chart"><figcaption>The bend inside the feed-forward network</figcaption>${svg(600,320,`
    <line x1="60" y1="240" x2="540" y2="240" stroke="var(--rule)" stroke-width="2"/><line x1="300" y1="30" x2="300" y2="296" stroke="var(--rule)" stroke-width="2"/>
    <path d="${P(x=>Math.max(0,x))}" fill="none" stroke="var(--s1)" stroke-width="3"/><path d="${P(g)}" fill="none" stroke="var(--s2)" stroke-width="3"/>
    <line x1="70" y1="222" x2="98" y2="222" stroke="var(--s1)" stroke-width="3"/><text x="106" y="227">ReLU: flat at zero</text>
    <line x1="70" y1="282" x2="98" y2="282" stroke="var(--s2)" stroke-width="3"/><text x="106" y="287">GELU: dips, then rises</text>
    <text x="536" y="262" text-anchor="end">input</text><text x="310" y="42">output</text>`,'ReLU and GELU curves')}
    <p class="cap">Negative inputs are suppressed and positive inputs pass through. Without a bend like this, stacking layers would add nothing.</p></figure>`;
};

FIG.scatter=el=>{
  const G=[['Paris',110,70],['Delhi',170,48],['Tokyo',150,104],['frigate',420,66],['carrier',468,104],['submarine',398,122],['king',150,206],['queen',236,246],['man',330,186],['woman',416,226]];
  el.innerHTML=`<figure class="chart"><figcaption>A two-dimensional sketch of embedding space</figcaption>${svg(600,300,`
    <line x1="150" y1="206" x2="236" y2="246" stroke="var(--s2)" stroke-width="2.5"/><line x1="330" y1="186" x2="416" y2="226" stroke="var(--s2)" stroke-width="2.5"/>
    ${G.map(([t,x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="var(--s1)" stroke="var(--inset)" stroke-width="2"/><text x="${x+12}" y="${y+5}">${t}</text>`).join('')}
    <text x="300" y="288" text-anchor="middle">Parallel segments: the same change in meaning.</text>`,'Words as points, with related words close together')}
    <p class="cap">Illustrative. Real embeddings have thousands of dimensions and cannot be drawn.</p></figure>`;
};

FIG.mask=el=>{
  const T=['The','carrier','left','port','at','dawn'];
  el.innerHTML=`<figure class="chart"><figcaption>Who may look at whom</figcaption><table class="mask"><tr><th></th>${T.map(t=>`<th>${t}</th>`).join('')}</tr>${T.map((t,i)=>`<tr><th>${t}</th>${T.map((_,j)=>`<td class="${j<=i?'y':'n'}">${j<=i?'sees':''}</td>`).join('')}</tr>`).join('')}</table>
    <p class="cap">Each row is a token doing the looking. It can see itself and everything to its left. The hatched cells are the future.</p></figure>`;
};

FIG.blockfig=el=>{
  const box=(x,y,w,h,t)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="var(--card)" stroke="var(--ink2)" stroke-width="2"/><text x="${x+w/2}" y="${y+h/2+5.5}" text-anchor="middle" style="fill:var(--ink)">${t}</text>`;
  const plus=y=>`<circle cx="150" cy="${y}" r="15" fill="var(--card)" stroke="var(--ink)" stroke-width="2.5"/><path d="M142 ${y}H158M150 ${y-8}V${y+8}" stroke="var(--ink)" stroke-width="2.5"/>`;
  el.innerHTML=`<figure class="chart"><figcaption>One transformer block</figcaption>${svg(600,322,`
    <path d="M150 312V26" stroke="var(--pc)" stroke-width="7" fill="none"/><path d="M139 34L150 14L161 34z" fill="var(--pc)"/>
    <path d="M150 270H240M320 256V244M320 206V184H165" stroke="var(--ink2)" stroke-width="2.5" fill="none"/>
    <path d="M150 144H240M320 130V118M320 80V58H165" stroke="var(--ink2)" stroke-width="2.5" fill="none"/>
    ${box(240,256,150,28,'Normalize')}${box(240,206,330,38,'Attention: read from other tokens')}
    ${box(240,130,150,28,'Normalize')}${box(240,80,330,38,'Feed-forward: process this token')}
    ${plus(184)}${plus(58)}
    <text x="132" y="314" text-anchor="end">vector in</text><text x="132" y="26" text-anchor="end">vector out</text>
    <text x="128" y="189" text-anchor="end">add</text><text x="128" y="63" text-anchor="end">add</text>`,'A block: normalize, attention, add; normalize, feed-forward, add')}
    <p class="cap">The thick line is the residual stream. GPT-3 repeats this block 96 times.</p></figure>`;
};

FIG.req=el=>{
  el.innerHTML=`<figure class="chart stack"><figcaption>Everything the model sees for one reply</figcaption>
    <div>System prompt<small>The operator’s standing instructions</small></div>
    <div>Retrieved documents<small>Passages fetched for this question</small></div>
    <div>Tool results<small>Output of searches or code it asked for</small></div>
    <div>Conversation so far<small>Every earlier turn, resent in full</small></div>
    <div>Your new message</div>
    <div class="go">&lt;|assistant|&gt;  the model continues from here</div>
    <p class="cap">If something is not in this stack and not in the weights, the model does not have it.</p></figure>`;
};

FIG.layers=el=>{
  const L=['Account monitoring and rate limits','Input classifier screens the request','System prompt sets the operator’s rules','Output classifier screens the reply'];
  el.innerHTML=`<figure class="chart"><figcaption>Defense in depth</figcaption>${L.map(l=>`<div class="nest"><span>${l}</span>`).join('')}<div class="core">Model with trained-in behavior</div>${L.map(()=>'</div>').join('')}
    <p class="cap" style="margin-top:.7em">Each layer is imperfect. Together they catch more.</p></figure>`;
};

// ---- Charts added in the second December 2026 revision.

// 3.2 Tokens needed for the same sentence in five languages, under an old and a new vocabulary.
// Text: Article 1 of the Universal Declaration of Human Rights (UN translations, via the Unicode UDHR project).
// Counts: OpenAI's published vocabularies r50k_base (GPT-2, 2019) and o200k_base (GPT-4o, 2024).
// tools/token-counts.mjs reproduces every number.
FIG.tokcount=el=>{
  const d=[['English',33,33],['Spanish',58,38],['Hindi',296,54],['Amharic',309,206],['Burmese',726,134]],K=404/726;
  const mult=(v,i)=>i?` (${v/33<9.95?(v/33).toFixed(1):Math.round(v/33)}×)`:'';
  el.innerHTML=`<figure class="chart"><figcaption>Tokens needed to say the same thing</figcaption>${svg(600,318,
    `<rect x="96" y="8" width="16" height="16" rx="3" fill="var(--s1)"/><text x="120" y="22" style="fill:var(--ink)">GPT-2 vocabulary, 2019</text>`+
    `<rect x="344" y="8" width="16" height="16" rx="3" fill="var(--s2)"/><text x="368" y="22" style="fill:var(--ink)">GPT-4o vocabulary, 2024</text>`+
    `<path d="M96 40V310" stroke="var(--rule)" stroke-width="2"/>`+
    d.map(([n,a,b],i)=>{const y=52+i*52;return `<text x="86" y="${y+24}" text-anchor="end" style="fill:var(--ink)">${n}</text>`+
      `<rect x="97" y="${y}" width="${(a*K).toFixed(1)}" height="17" rx="3" fill="var(--s1)"><title>${n}, GPT-2 vocabulary: ${a} tokens</title></rect><text x="${(104+a*K).toFixed(1)}" y="${y+14}">${a}${mult(a,i)}</text>`+
      `<rect x="97" y="${y+20}" width="${(b*K).toFixed(1)}" height="17" rx="3" fill="var(--s2)"><title>${n}, GPT-4o vocabulary: ${b} tokens</title></rect><text x="${(104+b*K).toFixed(1)}" y="${y+34}">${b}${mult(b,i)}</text>`}).join(''),
    'Paired bars for five languages. English takes 33 tokens under both vocabularies. Spanish takes 58 and 38, Hindi 296 and 54, Amharic 309 and 206, Burmese 726 and 134.')}
    <p class="cap">Article 1 of the Universal Declaration of Human Rights in each language, counted with OpenAI’s published vocabularies. Multiples compare with English.</p></figure>`;
};

// 6.4 Two learning-rate shapes. A schematic: real warmups are under 1% of a run.
FIG.lrsched=el=>{
  const X=u=>60+u*520,Y=v=>196-v*150,W=.06,E=.86;
  const cos=Array.from({length:101},(_,i)=>{const u=i/100,v=u<W?u/W:.5*(1+Math.cos(Math.PI*(u-W)/(1-W)));return(i?'L':'M')+X(u).toFixed(1)+' '+Y(v).toFixed(1)}).join('');
  el.innerHTML=`<figure class="chart"><figcaption>Two shapes for the learning rate</figcaption>${svg(600,228,
    `<rect x="${X(E)}" y="30" width="${X(1)-X(E)}" height="166" fill="color-mix(in srgb,var(--ink2) 13%,transparent)"/>`+
    `<path d="M60 30V196H582" fill="none" stroke="var(--rule)" stroke-width="2"/>`+
    `<path d="M${X(0)} ${Y(0)}L${X(W)} ${Y(1)}L${X(E)} ${Y(1)}L${X(1)} ${Y(0)}" fill="none" stroke="var(--s2)" stroke-width="3" stroke-dasharray="9 6" stroke-linejoin="round"/>`+
    `<path d="${cos}" fill="none" stroke="var(--s1)" stroke-width="3.5" stroke-linejoin="round"/>`+
    `<text x="52" y="52" text-anchor="end">peak</text><text x="52" y="202" text-anchor="end">0</text>`+
    `<text x="${X(.42)}" y="36" text-anchor="middle" style="fill:var(--ink)">hold, then drop</text><text x="${X(.63)}" y="116" style="fill:var(--ink)">cosine decay</text>`+
    `<text x="64" y="220">warmup</text><text x="${X(.45)}" y="220" text-anchor="middle">training steps</text><text x="${X(.93)}" y="220" text-anchor="middle">final phase</text>`,
    'Learning rate against training steps. Both curves climb steeply during a short warmup. One then declines smoothly to zero, labelled cosine decay. The other stays at the peak for most of the run and drops to zero in a shaded final phase.')}
    <p class="cap">Schematic, not to scale. Warmup is under 1% of a real run, and the final phase can be far shorter than drawn.</p></figure>`;
};

// 7.1 Memory to train a 70-billion-parameter model at 16 bytes per weight, to scale, beside single chips.
FIG.vramwall=el=>{
  const S=.212,B=286,seg=[[140,'working weights','var(--s1)'],[140,'gradients','color-mix(in srgb,var(--s1) 52%,var(--card))'],[280,'master weights','color-mix(in srgb,var(--s2) 52%,var(--card))'],[560,'optimizer averages','var(--s2)']];
  let y=B,t='';
  seg.forEach(([gb,name,col])=>{const h=gb*S;y-=h;t+=`<rect x="20" y="${(y+1).toFixed(1)}" width="112" height="${(h-2).toFixed(1)}" rx="3" fill="${col}"><title>${gb} GB: ${name}</title></rect><text x="146" y="${(y+h/2+6).toFixed(1)}" style="fill:var(--ink)"><tspan style="font-weight:600">${gb} GB</tspan> ${name}</text>`});
  const chip=(x,gb,name)=>`<rect x="${x}" y="${(B-gb*S).toFixed(1)}" width="52" height="${(gb*S).toFixed(1)}" rx="3" fill="var(--ink)"><title>${name}: ${gb} GB</title></rect><text x="${x+26}" y="${(B-gb*S-9).toFixed(1)}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${gb} GB</text><text x="${x+26}" y="${B+24}" text-anchor="middle">${name}</text>`;
  el.innerHTML=`<figure class="chart"><figcaption>Memory to train a 70-billion-parameter model</figcaption>${svg(600,318,
    `<path d="M20 ${(y-3).toFixed(1)}V12M132 ${(y-3).toFixed(1)}V12" stroke="var(--ink2)" stroke-width="2" stroke-dasharray="6 5"/><text x="146" y="32">+ working memory</text>`+t+
    `<path d="M10 ${B}H590" stroke="var(--rule)" stroke-width="2"/><text x="20" y="${B+24}" style="fill:var(--ink)">1,120 GB before any text is read</text>`+
    chip(440,80,'H100')+chip(516,180,'B200'),
    'A stacked bar 1,120 gigabytes tall: 140 for working weights, 140 for gradients, 280 for master weights and 560 for optimizer averages, with working memory open-ended above. Beside it, at the same scale, two single chips of 80 and 180 gigabytes.')}
    <p class="cap">Drawn to scale. Half the total is the optimizer’s two running averages. The chips are NVIDIA’s H100 and B200.</p></figure>`;
};
