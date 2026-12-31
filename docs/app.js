'use strict';
const get = id => document.getElementById(id);
const counts=activity.counts, pairs=attention.pairs;
const median = key => {
  const a=pairs.map(r=>r[key]).sort((x,y)=>x-y);
  return (a[5]+a[6])/2;
};
const state={
  activity:{i:counts.indexOf(Math.max(...counts)),second:false},
  attention:{i:pairs.length-1,second:false}
};
let lang=navigator.language.startsWith('zh')?'zh':'en';
let view, data, last;
const t=(en,zh)=>lang==='en'?en:zh;
function plotPairs(onlySmall) {
  const m16=median('block16'), m1=median('block1');
  const cap=onlySmall?13:60;
  const text=(x,y,label,fill='#a1b6d0',size=16,anchor='start')=>
    '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" text-anchor="'+anchor+'">'+label+'</text>';
  const bar=(x,value,fill)=>'<rect x="'+x+'" y="'+(283-184*value/cap)+'" width="20" height="'+184*value/cap+'" rx="3" fill="'+fill+'"/>';
  const title=t('Median call time','调用耗时中位数');
  const stats=text(36,43,title,'#bbcde5',17)+
    text(36,79,m16.toFixed(3)+' ms','#8eb9ff',27)+text(218,79,'→','#93a9c6',26)+
    text(266,79,m1.toFixed(3)+' ms','#72efcf',27)+
    text(860,44,t('12 paired runs','12 组配对测试'),'#bbcde5',17,'end')+
    text(860,78,t('−'+(100*(1-m1/m16)).toFixed(2)+'% time','耗时降低 '+(100*(1-m1/m16)).toFixed(2)+'%'),'#72efcf',23,'end');
  const grid=(onlySmall?[0,4,8,12]:[0,20,40,60]).map(v=>{
    const y=283-184*v/cap;
    return text(60,y+6,v,'#92a7bf',15,'end')+'<path stroke="#283b51" d="M72 '+y+'H862"/>';
  }).join('');
  const bars=pairs.map((r,i)=>{
    const x=74+i*66;
    return '<g data-pair="'+i+'"><rect class="highlight" x="'+x+'" y="93" width="62" height="225" rx="7" fill="#22384e"/>'+
      (onlySmall?'':bar(x+8,r.block16,'#8eb9ff'))+bar(x+(onlySmall?21:33),r.block1,'#72efcf')+
      text(x+31,308,String(i+1).padStart(2,'0'),'#adc3dc',16,'middle')+
      '<rect class="target" x="'+x+'" y="88" width="66" height="234" fill="transparent"/></g>';
  }).join('');
  return '<svg viewBox="0 0 900 336" role="img" aria-label="'+title+' '+m16.toFixed(3)+' ms → '+m1.toFixed(3)+' ms" font-family="ui-monospace,Consolas,monospace">'+stats+grid+bars+'</svg>';
}
function selectDay(i) {
  if (!Number.isInteger(i)||i<0||i>+get('range').max) return;
  data.i=i;
  get('range').value=i;
  get('prev').disabled=i===0;
  get('next').disabled=i===+get('range').max;
  if (last) last.classList.remove('selected');
  last=get('plot').querySelector('[data-'+(view==='activity'?'day':'pair')+'="'+i+'"]');
  last.classList.add('selected');
  let status;
  if(view==='activity'){
    const day=new Date(Date.UTC(activity.year,0,i+1)).toLocaleDateString(t('en-US','zh-CN'),{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
    const n=counts[i];
    status=day+'<span>'+t(n+(n===1?' contribution':' contributions'),n+' 次贡献')+'</span>';
  }else{
    const r=pairs[i];
    status=t('Run ','第 ')+r.id+t(' / 12',' / 12 轮')+
      (data.second?'':'<b>M16 · '+r.block16.toFixed(3)+' ms</b>')+'<span>M1 · '+r.block1.toFixed(3)+' ms</span>';
  }
  get('status').innerHTML=status;
  get('range').setAttribute('aria-valuetext',status.replace(/<[^>]*>/g,' ').trim());
}
function draw(){
  const a=view==='activity';
  const second=data.second;
  get('heading').textContent=a?t('A year in code','一年的代码足迹'):t('One query row, two block sizes','一行查询，两种分块');
  get('first').textContent=a?'3D':t('Compare','对比');
  get('second').textContent=a?t('Flat','平面'):t('M1 only','仅 M1');
  get('first').setAttribute('aria-pressed',!second);
  get('second').setAttribute('aria-pressed',second);
  get('range').max=a?counts.length-1:pairs.length-1;
  get('range').setAttribute('aria-label',a?t('Day of year','选择日期'):t('Run number','选择轮次'));
  get('mobileSummary').textContent=a?
    activity.year+'   ·   '+counts.reduce((s,v)=>s+v,0).toLocaleString('en-US')+t(' contributions',' 次贡献')+'   ·   '+counts.filter(Boolean).length+t(' days',' 天'):
    t('Median  ','中位数  ')+median('block16').toFixed(3)+' → '+median('block1').toFixed(3)+' ms';
  get('plot').innerHTML=a?drawYear(second):plotPairs(second);
  get('plot').classList.toggle('year',a);
  const svg=get('plot').querySelector('svg');
  svg.dataset.original=svg.getAttribute('viewBox');
  resizePlot();
  const hint=t('Point to a day or drag the slider. ','点选日期或拖动滑条。');
  get('note').textContent=a?hint+(second?t('Each cell is one day. Brighter colors mark more contributions. ','每格代表一天，越亮表示贡献越多。'):t('Taller columns mean more contributions on a logarithmic scale. Switch to Flat to see every day. ','柱高按对数刻度表示贡献次数。切换平面模式可以看到每一天。'))+
    t('Snapshot of the public GitHub calendar on Dec 31, 2026.','数据来自 2026 年 12 月 31 日的 GitHub 公开日历快照。'):
    t('Select a run to inspect the measured times. Blue = BLOCK_M 16, mint = BLOCK_M 1. ','点选轮次查看实测时间。蓝色为 BLOCK_M 16，薄荷绿为 BLOCK_M 1。')+
    t('Each bar measures a full Python forward call after warm-up on K3, with FP16, one query row per head and KV length 4,096. ','测量 K3 预热后一次完整 Python 前向调用的耗时。精度为 FP16，每个头一行查询，KV 长度为 4,096。')+
    (second?t('M1 uses a 0–13 ms axis. The summary compares both medians.','仅 M1 视图纵轴为 0–13 毫秒。顶部对比两组中位数。'):t('The summary compares medians across all 12 runs.','顶部对比 12 轮的耗时中位数。'));
  get('source').href=a?activity.source:attention.source;
  get('source').textContent=a?t('GitHub calendar ↗','GitHub 日历 ↗'):t('Original measurements ↗','原始实测记录 ↗');
  selectDay(data.i);
}
const mobile=window.matchMedia('(max-width: 660px)');
function resizePlot(){
  const svg=get('plot').querySelector('svg');
  if(!svg)return;
  const isYear=view==='activity';
  svg.setAttribute('viewBox',mobile.matches ? (isYear ? (data.second?'0 80 900 216':'0 70 900 264'):'0 89 900 247') : svg.dataset.original);
}
mobile.addEventListener('change',resizePlot);
function update(){
  view=location.hash==='#attention'?'attention':'activity';
  data=state[view];
  document.documentElement.lang=t('en','zh-CN');
  get('lang').textContent=t('中文','EN');
  get('lang').setAttribute('aria-label',t('Switch to Chinese','切换到英文'));
  get('prev').title=t('Previous','上一个');
  get('next').title=t('Next','下一个');
  for(const id of ['prev','next']) get(id).setAttribute('aria-label',get(id).title);
  get('yearNav').textContent=t('GitHub activity','贡献日历');
  get('k3Nav').textContent=t('K3 attention','K3 注意力实验');
  for(const link of document.querySelectorAll('nav a')){
    if(link.hash==='#'+view) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  draw();
}
get('lang').onclick=()=>{lang=t('zh','en');update();};
for(const id of ['first','second']) get(id).onclick=()=>{if(data.second!==(id==='second')){data.second=id==='second';draw();}};
get('range').oninput=e=>selectDay(+e.target.value);
get('prev').onclick=()=>selectDay(data.i-1);
get('next').onclick=()=>selectDay(data.i+1);
const pick=e=>{
  const cell=e.target.closest('[data-day],[data-pair]');
  if(cell)selectDay(Number(cell.dataset.day??cell.dataset.pair));
};
get('plot').addEventListener('pointerover',e=>{if(e.pointerType==='mouse')pick(e);});
get('plot').addEventListener('click',pick);
window.addEventListener('hashchange',update);
update();
