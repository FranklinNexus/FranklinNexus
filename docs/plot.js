// One cell per calendar day. Heights use a logarithmic scale so quiet days stay visible.
function drawYear(flat = false, poster = false) {
  const { counts, year } = activity;
  const start = new Date(Date.UTC(year, 0, 1)).getUTCDay();
  const labels = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const total = counts.reduce((s, n) => s + n, 0);
  const active = counts.filter(Boolean).length;
  const max = Math.max(...counts);
  const shades = [
    ['#203247','#18283d','#142336'],
    ['#85a6ff','#5577c6','#345595'],
    ['#5aaeff','#3389e1','#2060ad'],
    ['#44d7ed','#12a8ca','#147d9f'],
    ['#6ef4d3','#2bc5aa','#148c85'],
    ['#d1ffb1','#91df87','#57b486']
  ];
  const project = (w,d) => flat ? [50+15.4*w, 100+21*d] : [132+13.95*w-13*d,120+1.94*w+8.9*d];
  const f = v => +v.toFixed(2);
  const pt = xy => xy.map(f).join(' ');
  const label = (x,y,txt,extra='') => '<text x="'+f(x)+'" y="'+f(y)+'" '+extra+'>'+txt+'</text>';
  const cells=[],months=[];
  counts.forEach((count,i)=>{
    const w=Math.floor((i+start)/7), d=(i+start)%7;
    const date = new Date(Date.UTC(year,0,i+1));
    if (date.getUTCDate()===1) {
      const [x,y]=project(w,7);
      months.push(label(x+(flat?0:2),y+(flat?25:24),labels[date.getUTCMonth()]));
    }
    const [x,y]=project(w,d);
    const h = count ? 4+Math.log1p(count)/Math.log1p(max)*100 : 1.8;
    const [top,left,right] = shades[count===0?0:count<=2?1:count<=5?2:count<=10?3:count<=24?4:5];
    const attrs = poster ? '' : ' data-day="'+i+'"';
    const anim = ' style="--delay:'+w*9+'ms"';
    const g = '<g'+attrs+' transform="translate('+pt([x,y])+')">';
    if (flat) {
      cells.push(g+'<rect class="roof" width="12.8" height="17" rx="2.5" fill="'+top+'"/></g>');
    } else {
      const H=f(h);
      cells.push(g+'<g class="tower"'+anim+'>'+
        '<path fill="'+left+'" d="M-11.9 '+f(8.1-h)+'l12.7 1.8v'+H+'l-12.7-1.8Z"/>'+
        '<path fill="'+right+'" d="M.8 '+f(9.9-h)+'l11.9-8.1v'+H+'L.8 9.9Z"/>'+
        '<path class="roof" fill="'+top+'" d="M0 -'+H+'l12.7 1.8-11.9 8.1-12.7-1.8Z"/>'+
        '</g></g>');
    }
  });
  const n = total.toLocaleString('en-US');
  const height=flat?296:336;
  const key = shades.map(([color],i)=>'<rect x="'+(683+i*18)+'" y="39" width="13" height="13" rx="3" fill="'+color+'"/>').join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 '+height+'" role="img" aria-labelledby="year-title year-desc">'+
    '<title id="year-title">'+year+' GitHub contributions</title><desc id="year-desc">'+n+' contributions across '+active+' active days. Each cell represents one day. '+(flat?'Color shows activity.':'Height uses a logarithmic scale.')+'</desc>'+
    '<style>.yr text{font:15px ui-monospace,Consolas,monospace;fill:#a1b6d0}.yr .total{font:600 35px system-ui,sans-serif;fill:#f1f7ff;letter-spacing:-1px}.yr .head{font:500 18px system-ui,sans-serif;fill:#d9e5f6}.yr .meta{font-size:13px;letter-spacing:1.2px}.yr .tower{transform-origin:0 8px}@media(prefers-reduced-motion:no-preference){.yr .tower{animation:rise .56s cubic-bezier(.18,.77,.32,1) var(--delay) backwards}@keyframes rise{from{transform:scaleY(.09);opacity:.25}to{transform:scaleY(1);opacity:1}}}</style>'+
    '<rect width="900" height="'+height+'" rx="15" fill="#0b1728"/><g class="yr">'+
    label(34,56,n,'class="total"')+label(139,53,'contributions','class="head"')+
    label(280,52,'/  '+year+'  ·  '+active+' active days')+
    label(632,51,'Less')+key+label(803,51,'More')+
    '<g stroke="#1a2d43" stroke-width="1">'+(flat?'':Array.from({length:8},(_,j)=>'<path d="M'+pt(project(0,j))+'L'+pt(project(53,j))+'"/>').join(''))+'</g>'+
    cells.join('')+months.join('')+
    (flat?'':label(34,299,poster?'EXPLORE EACH DAY  ↗':'HEIGHT  /  LOG SCALE','class="meta"'))+
    '</g></svg>';
}
