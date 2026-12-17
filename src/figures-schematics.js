// Schematics added in the December 2026 revision. Boxes and arrows only; all color comes from the page tokens.
// Text is 20 units in a 600-unit frame so labels stay readable on a projector.
(()=>{
const box=(x,y,w,h,lines)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--card)" stroke="var(--ink2)" stroke-width="2"/>`+
  lines.map((t,i)=>`<text x="${x+w/2}" y="${y+h/2+7-(lines.length-1)*12+i*24}" text-anchor="middle" style="fill:var(--ink)">${t}</text>`).join('');
const head=(x,y,dir)=>{const p={r:[-12,-7,-12,7],l:[12,-7,12,7],d:[-7,-12,7,-12],u:[-7,12,7,12]}[dir];return `<path d="M${x+p[0]} ${y+p[1]}L${x} ${y}L${x+p[2]} ${y+p[3]}z" fill="var(--ink2)"/>`};
const line=(d,dash)=>`<path d="${d}" fill="none" stroke="var(--ink2)" stroke-width="2.5"${dash?' stroke-dasharray="7 6"':''}/>`;
const txt=(x,y,t,a)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}">${t}</text>`;
const fig=(el,title,w,h,inner,label,cap)=>{el.innerHTML=`<figure class="chart sch"><figcaption>${title}</figcaption>${svg(w,h,inner,label)}<p class="cap">${cap}</p></figure>`};

FIG.cluster=el=>{
  const xs=[10,146,282,418];
  fig(el,'One training step across a cluster',600,324,
    txt(277,20,'One batch of training text')+
    xs.map((x,i)=>`<rect x="${x}" y="30" width="126" height="32" rx="5" fill="color-mix(in srgb,var(--pc) 24%,var(--card))" stroke="var(--pc)" stroke-width="2"/><text x="${x+63}" y="53" text-anchor="middle" style="fill:var(--ink)">slice ${i+1}</text>`).join('')+
    xs.map((x,i)=>line(`M${x+63} 62V78`)+head(x+63,90,'d')+box(x,92,126,66,['Chip group '+(i+1),'model copy'])+line(`M${x+63} 158V174`)+head(x+63,186,'d')).join('')+
    box(10,188,534,46,['Combine the gradients over the cluster network'])+line('M277 234V250')+head(277,262,'d')+
    box(10,264,534,46,['Apply one identical update to every copy'])+
    line('M544 287H572V46H558')+head(546,46,'l')+`<text x="593" y="166" text-anchor="middle" transform="rotate(-90 593 166)">next batch</text>`,
    'A batch is cut into slices, each chip group computes gradients on one slice, the gradients are combined over the network, and one update is applied to every copy',
    'Each chip group works on a different slice. The run is only as fast as the network that combines their results.');
};

// four boxes in a loop: top left, top right, bottom right, bottom left
const cycle=(A,B,C,D,h2)=>box(5,14,270,64,A)+box(325,14,270,64,B)+box(325,156,270,h2,C)+box(5,156,270,h2,D)+
  line('M275 46H311')+head(323,46,'r')+line('M460 78V142')+head(460,154,'d')+line(`M325 ${156+h2/2}H289`)+head(277,156+h2/2,'l')+line('M140 156V92')+head(140,80,'u');

FIG.rlhf=el=>fig(el,'Learning from preferences',600,234,
  cycle(['The model writes several','answers to one prompt'],['People compare them','and pick the better'],['A scoring model learns','to predict their choices'],['The model is tuned','to score well'],64)+
  line('M420 78V118H200V142',1)+head(200,154,'d')+txt(300,110,'newer: skip the scorer'),
  'A loop: the model writes answers, people compare them, a scoring model learns their choices, and the model is tuned to score well. A dashed path skips the scoring model.',
  'The solid loop is RLHF. The dashed path is the newer shortcut: train on the comparisons directly.');

FIG.rlvr=el=>fig(el,'Learning from a checker',600,258,
  cycle(['A problem whose answer','can be checked'],['The model makes several','attempts, showing its work'],['A program checks each one:','tests for code, exact','answers for mathematics'],['Attempts that pass are','rewarded, and the model','is tuned toward them'],88)+
  txt(154,124,'next problem','start'),
  'A loop: a checkable problem, several attempts by the model, a program that checks each attempt, and tuning toward the attempts that pass',
  'No person grades the attempts. The checker is also what the model learns to satisfy.');

FIG.ragfig=el=>fig(el,'What happens between question and answer',600,378,
  box(5,14,130,64,['The user’s','question'])+line('M135 46H176')+head(188,46,'r')+
  box(190,14,200,64,['Search for the','closest passages'])+line('M404 46H431')+head(443,46,'r')+head(392,46,'l')+
  box(445,14,150,64,['Document','collection'])+txt(595,102,'each passage tagged','end')+txt(595,126,'with who may see it','end')+
  line('M250 78V114')+head(250,126,'d')+box(110,128,280,64,['Passages this user is','allowed to see'])+
  line('M250 192V216')+head(250,228,'d')+box(10,230,480,48,['Prompt: instructions + passages + question'])+
  line('M120 278V302')+head(120,314,'d')+box(10,316,220,48,['The model'])+line('M230 340H258')+head(270,340,'r')+box(272,316,218,48,['Answer, with sources']),
  'The question goes to a search over a document collection whose passages are tagged with access labels; only passages the user may see go into the prompt with the instructions and question; the model answers with sources',
  'The access check belongs in the search step, before anything reaches the model.');

FIG.agentfig=el=>fig(el,'The agent loop',600,322,
  cycle(['The model reads the goal','and everything so far'],['It writes a request','for a tool'],['Software checks the','request and runs the tool'],['The result is added to','what the model reads'],64)+
  line('M140 264V236',1)+head(140,224,'u')+txt(5,288,'Web pages, email, files:','start')+txt(5,312,'text that someone else wrote','start'),
  'A loop: the model reads the goal, writes a tool request, software checks and runs it, and the result is added to what the model reads. Outside text enters with the tool result.',
  'The loop ends when the goal is met or a limit is reached. Whatever a tool returns is read as closely as the operator’s instructions.');

// ---- Figures added in the second December 2026 revision. Same rules: page colors only, text no smaller
// ---- than 18 units in a 600-unit frame, and every number either on its card or computed here.

// 2.1 A web page before and after extraction.
FIG.extractfig=el=>{
  const drop=(x,y,w,h,t)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="var(--inset)" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="6 5"/><text x="${x+w/2}" y="${y+h/2+7}" text-anchor="middle">${t}</text>`;
  const prose=(x,y,ws)=>ws.map((w,i)=>`<path d="M${x} ${y+i*17}h${w}" stroke="var(--ink)" stroke-width="${i?3:4.5}" stroke-linecap="round"/>`).join('');
  fig(el,'A web page before and after extraction',600,236,
    `<rect x="8" y="8" width="264" height="220" rx="9" fill="var(--card)" stroke="var(--ink2)" stroke-width="2"/>`+
    drop(18,18,244,34,'menus, search')+drop(18,60,58,116,'ads')+
    `<rect x="84" y="60" width="178" height="76" rx="5" fill="color-mix(in srgb,var(--s1) 22%,var(--card))" stroke="var(--s1)" stroke-width="2.5"/>`+prose(98,78,[150,138,146,96])+
    drop(84,144,178,32,'cookie banner')+drop(18,184,244,34,'footer, trackers')+
    line('M282 118H324')+head(336,118,'r')+txt(308,102,'keep')+
    `<rect x="346" y="40" width="246" height="156" rx="9" fill="var(--card)" stroke="var(--s1)" stroke-width="2.5"/>`+
    txt(362,72,'language: English','start')+prose(362,96,[212,200,214,190,150]),
    'Left, a web page drawn as boxes: a menu bar, an advertising column, a cookie banner and a footer surround one block of article text. Right, only the article text remains, tagged with its language.',
    'Only the article’s paragraphs move on.');
};

// 4.4 An image cut into patches, merged, and placed in the token sequence. Every grid line is real:
// 32 patches on a side for a 448-pixel image and 14-pixel patches, then 16 on a side after merging 2 by 2.
FIG.patchfig=el=>{
  const hull=(x,y)=>y>=120&&y<=146&&x>=30+(y-120)/26*16&&x<=162-(y-120)/26*16,ship=(x,y)=>hull(x,y)||(x>=84&&x<=114&&y>=96&&y<120)||(x>=96&&x<=102&&y>=78&&y<96);
  let g='',m='';
  for(let i=1;i<32;i++)g+=`M${10+i*6} 40v192M10 ${40+i*6}h192`;
  for(let r=0;r<16;r++)for(let c=0;c<16;c++)m+=`<rect x="${239+c*12}" y="${41+r*12}" width="10" height="10" rx="1.5" fill="color-mix(in srgb,var(--s1) ${ship(c*12+6,r*12+6)?72:20}%,var(--card))"/>`;
  const tok=(y,h,lines,img)=>`<rect x="468" y="${y}" width="124" height="${h}" rx="6" fill="${img?'color-mix(in srgb,var(--s1) 20%,var(--card))':'var(--card)'}" stroke="${img?'var(--s1)':'var(--ink2)'}" stroke-width="2"/>`+
    lines.map((t,i)=>`<text x="530" y="${y+h/2+7-(lines.length-1)*12+i*24}" text-anchor="middle" style="fill:var(--ink)">${t}</text>`).join('');
  fig(el,'One image becomes 256 places in the sequence',600,262,
    txt(106,28,'448 × 448 pixels')+
    `<rect x="10" y="40" width="192" height="192" rx="3" fill="color-mix(in srgb,var(--s1) 12%,var(--card))"/>`+
    `<path d="M40 160H172L156 186H56Z" fill="var(--s1)"/><rect x="94" y="136" width="30" height="24" fill="var(--s1)"/><rect x="106" y="118" width="6" height="18" fill="var(--s1)"/>`+
    `<path d="${g}" stroke="var(--ink2)" stroke-width=".7" opacity=".55" fill="none"/><rect x="10" y="40" width="192" height="192" rx="3" fill="none" stroke="var(--ink2)" stroke-width="2"/>`+
    txt(106,256,'1,024 patches')+line('M208 136H222')+head(234,136,'r')+
    txt(334,28,'merged 2 × 2')+m+txt(334,256,'256 image tokens')+line('M436 136H450')+head(462,136,'r')+
    txt(530,28,'one sequence')+tok(40,36,['“Describe”'])+tok(82,108,['256 image','tokens'],1)+tok(196,36,['“this ship.”']),
    'A square image of a ship under a grid of 32 by 32 patches, then a 16 by 16 grid after neighbors are merged, then a column in which 256 image tokens sit between the words of a text prompt.',
    'Every line is drawn: 32 patches on a side, 16 after merging. For comparison, a page of text is about 500 tokens.');
};

// 8.2 Supervised fine-tuning reads the whole sequence and counts loss on the reply only.
FIG.sftmask=el=>{
  const rows=[['system',['You','brief','senior','staff.'],0,12,'read as context'],['user',['Summarize','the','cable.'],0,60,'no loss counted'],['assistant',['Three','ships','left.','end'],1,126,'loss counted']];
  let h='';
  rows.forEach(([role,ws,graded,y,note])=>{
    let x=10;
    const chip=(t,k)=>{const w=Math.round(t.length*10.6+22),mark=k==='role'||t==='end';
      h+=`<rect x="${x}" y="${y}" width="${w}" height="36" rx="6" fill="${k==='role'?'var(--ink2)':k==='g'?'color-mix(in srgb,var(--s2) 24%,var(--card))':'var(--card)'}" stroke="${k==='role'?'var(--ink2)':k==='g'?'var(--s2)':'var(--rule)'}" stroke-width="2"/>`+
        `<text x="${x+w/2}" y="${y+24}" text-anchor="middle" style="fill:${k==='role'?'var(--card)':'var(--ink)'}${mark?';font-style:italic':''}">${t}</text>`;
      if(k==='g')h+=`<path d="M${x+w/2} ${y-5}v-10" stroke="var(--s2)" stroke-width="2.5"/><path d="M${x+w/2-6} ${y-13}l6 -9l6 9z" fill="var(--s2)"/>`;
      x+=w+6};
    chip(role,'role');ws.forEach(w=>chip(w,graded?'g':'c'));
    h+=`<text x="590" y="${y+24}" text-anchor="end">${note}</text>`;
  });
  el.innerHTML=`<figure class="chart sch"><figcaption>One sequence in, loss counted only on the reply</figcaption>${svg(600,170,h,'Three rows of tokens. The system and user rows are plain and marked as context with no loss counted. The assistant row, including a final end token, is highlighted with an arrow above each token to show that loss is counted there.')}<p class="cap">The whole sequence is read. Only the reply is graded, end token included, which is how the model learns to stop.</p></figure>`;
};
})();
