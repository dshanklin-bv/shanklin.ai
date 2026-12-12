(() => {
const options = [
  {label:'Keep the current setup', fee:0, rate:.25, capacity:12},
  {label:'Raise the win rate to 35%', fee:750, rate:.35, capacity:12},
  {label:'Rent a crew for 8 extra installs', fee:1500, rate:.25, capacity:20},
  {label:'Buy both upgrades', fee:2250, rate:.35, capacity:20}
];
function compare(requests, margin) {
  const reviewed = Math.min(requests, 200, 80);
  return options.map(o => {
    const installs = Math.min(reviewed * Math.round(o.rate*100), o.capacity*100) / 100;
    return {...o, installs, reviewed, net: Math.round((margin * installs - o.fee)*100)/100};
  });
}
function best(rows) {
  return rows.reduce((a,b) => a.net >= b.net ? a : b);
}
const rounds = [
  [32,500,'Monday. The new system goes live.', 'You used to draft just 20 quotes a week. Your sales lead wants to win more bids. Operations wants another crew.'],
  [96,500,'Requests triple.', 'A referral partnership takes off. You can change your choice. The cost of each upgrade stays the same.'],
  [96,150,'Your competitors catch up.', 'Other installers adopt the same tools. A price war cuts what you earn on each install. Demand holds steady.']
];
const el = id => document.getElementById(id);
const cash = n => n.toLocaleString('en-US',{style:'currency', currency:'USD',minimumFractionDigits:0, maximumFractionDigits:2});
let round = 0;
const record = [];
function move() {
  el('headline').focus({preventScroll:true});
  el('market').scrollIntoView({block:'start'});
}
function start() {
  const [requests,margin,title,context] = rounds[round];
  el('headline').textContent = title;
  el('context').textContent = context;
  el('leads').textContent = requests+' requests';
  el('price').textContent = cash(margin)+' per install';
  el('count').textContent = 'Round '+(round+1)+' of 3';
  el('game').querySelector('progress').value = round+1;
  el('choices').replaceChildren(...options.map((o,i)=>{
    const btn=document.createElement('button');
    const fee=document.createElement('span');
    fee.textContent=cash(o.fee);
    btn.textContent=o.label;
    btn.append(fee);
    btn.addEventListener('click',()=>reveal(i));
    return btn;
  }));
  el('decide').hidden=false;
  el('finish').hidden=el('reveal').hidden=true;
  el('model').open=false;
}
function chart(container,rows,pick) {
  const max=Math.max(...rows.map(o=>Math.abs(o.net)),1);
  container.replaceChildren(...rows.map(o=>{
    const row=document.createElement('div');
    const label=document.createElement('span');
    const amount=document.createElement('strong');
    const bar=document.createElement('i');
    label.textContent=o.label+(o===pick?' · You':'');
    amount.textContent=cash(o.net);
    row.className='strategy'+(o.net===best(rows).net?' winning':'');
    bar.style.width=Math.max(0,o.net/max)*100+'%';
    row.append(label,amount,bar);
    return row;
  }));
}
function reveal(index) {
  if (record.length!==round) return;
  const [requests,margin]=rounds[round];
  const rows=compare(requests,margin), pick=rows[index], top=best(rows);
  const gap=top.net-pick.net;
  record.push({pick,top,gap});
  el('decide').hidden=true;
  el('reveal').hidden=false;
  el('headline').textContent=gap===0?'You found the best return.':cash(gap)+' left on the table.';
  el('insight').textContent=[
    'At 32 requests, the existing crews have room. Better conversion adds 3.2 expected installs. That earns $1,600 before the $750 fee.',
    'Only 80 of 96 requests get reviewed. At 25%, that already fills 20 installation slots. Better conversion adds nothing if the crews are booked.',
    'The same extra crew can still deliver eight more jobs. But eight times $150 is only $1,200, less than the $1,500 rental. More work would earn you less.'
  ][round];
  chart(el('results'),rows,pick);
  el('math').textContent='Your week · '+pick.reviewed+' reviews → '+pick.installs+' expected installs × '+cash(margin)+' − '+cash(pick.fee)+' = '+cash(pick.net)+'.';
  el('advance').textContent=round===2?'Explore the tipping point →':'Next round →';
  move();
}
function simulate() {
  const n=el('demand').valueAsNumber,m=el('unit').valueAsNumber;
  const rows=compare(n,m), top=best(rows);
  const leaders=rows.filter(o=>o.net===top.net);
  el('requests').textContent=n;
  el('unitDisplay').textContent=cash(m);
  const tie=leaders.length>1;
  el('live').textContent=(tie?'Tie · '+leaders.map(o=>o.label).join(' / '):top.label)+' · '+cash(top.net)+' per week. '+(n>80?(n-80)+' requests go unreviewed. ':'')+'At full use, the extra crew breaks even at $187.50 per install.';
  chart(el('bars'),rows);
  el('brief').textContent='Help me stress-test a real workflow. In a fictional solar business with '+n+' weekly requests and '+cash(m)+' per install, the best modeled weekly contribution was '+cash(top.net)+'. Do not reuse those numbers. Ask me one question at a time about my demand, capacity at each stage, conversion, incremental costs and human workload. Separate known values from estimates. Compare doing nothing, expanding capacity and improving conversion. Show the break-even points. Then test a tenfold increase in AI throughput, a demand surge and falling prices separately. Identify which assumption would reverse the decision and propose a small experiment to check it.';
  el('finish').querySelector('[role=status]').textContent='';
}
el('advance').addEventListener('click',()=>{
  if (++round<3) {start();move();return;}
  el('reveal').hidden=true;
  el('finish').hidden=false;
  el('headline').textContent='What would change your mind?';
  el('count').textContent='Complete';
  const total=record.reduce((sum,x)=>sum+x.pick.net,0);
  const gap=record.reduce((sum,x)=>sum+x.gap,0);
  el('score').textContent='You earned '+cash(total)+' in contribution over three weeks. '+(gap? 'The best choices would have added '+cash(gap)+'.':'You matched the best outcome in every round.');
  el('history').replaceChildren(...record.map(x=>{
    const li=document.createElement('li');
    li.textContent=x.pick.label+' · '+cash(x.pick.net)+(x.gap?' — best was '+x.top.label+' at '+cash(x.top.net):' · best result');
    return li;
  }));
  simulate();move();
});
for (const id of ['demand','unit']) el(id).addEventListener('input',simulate);
el('reset').addEventListener('click',()=>{
  round=0; record.length=0;
  el('demand').value=90;el('unit').value=500;
  el('finish').querySelectorAll('details').forEach(d=>d.open=false);
  start();move();
});
start();
el('game').hidden=false;
})();