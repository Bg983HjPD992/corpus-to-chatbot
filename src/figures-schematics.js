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
})();
