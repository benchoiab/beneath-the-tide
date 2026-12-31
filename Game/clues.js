// Physical evidence is shared by the discovery, the device and its notebook entry.
const TideClues=(()=>{
  const {t}=TideLang;
  const {series}=TideScenery;
  const pathPoint=i=>[23+77*(i%3),23+77*Math.floor(i/3)];
  const colours=['#ba4531','#fff4cd','#efac26','#427699','#527454','#262522'];
  const marks=['▲','◎','✦','◆','≋','✚'];
  function button(n){
    return `<span class="sewn" style="--thread:${colours[n]}"><span>${marks[n]}</span></span>`;
  }
  const clothes=[
    'M11 11L24 5Q30 14 36 5L49 11L58 25L48 33L43 26L44 61L16 61L17 26L12 33L2 25Z',
    'M13 8H27V37Q26 51 13 53L4 54Q-1 43 13 39ZM33 8H48V43Q46 56 35 60L23 61Q18 53 33 46Z',
    'M20 6L30 13L40 6L49 14L57 44L48 49L43 26L48 63L32 63L30 54L28 63L12 63L17 26L12 49L3 44L11 14Z',
    'M18 6H42L43 15L57 55Q30 66 3 55L17 15Z',
    'M9 5H52V59L48 64L42 59L36 64L30 59L24 64L18 59L12 64L9 59Z'
  ];
  function garment(n) {
    return `<svg aria-hidden="true" viewBox="0 0 60 68"><path d="${clothes[n]}" fill="${colours[n]}" stroke="#281d16" stroke-width="1.8"/>
      <path fill="none" stroke="#3f241687" stroke-width="1.8" d="${['M17 54H43M18 28L19 14M42 28L41 15','M13 14H26M34 14H47','M30 13V53M17 36H25M35 36H43','M17 14H43M25 16L17 58M35 16L43 58','M10 12H50M10 52H50'][n]}"/></svg>`;
  }
  function sketch(seq) {
    const join=[...seq].map(i=>pathPoint(+i).join(',')).join(' ');
    const [x,y]=pathPoint(+seq[0]);
    return `<svg viewBox="-1 -1 202 202" role="img" aria-label="${t('路線','Path')} ${[...seq].map(i=>+i+1).join(' → ')}">
      <polyline points="${join}" fill="none" stroke="#99371d" stroke-linecap="round" stroke-width="8" stroke-linejoin="round" stroke-dasharray="14 7"/>
      ${series(9,i=>{const [a,b]=pathPoint(i);return `<circle cx="${a}" cy="${b}" r="10" fill="${seq.includes(String(i))?'#63341e':'#906d4d66'}"/>`;})}
      <circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#a42f17" stroke-width="5"/></svg>`;
  }
  function grid(bits,star=false){
    return `<div class="print-grid">${[...bits].map(n=>`<span class="${+n?'ink':''}">${+n?(star?'✦':'●'):'·'}</span>`).join('')}</div>`;
  }
  const pulses={washload:'10010',buzzer:'1001',hose:'0110',whale:'001000',line:'0001',harbour:'010011'};
  const symbol=(id,k)=>id==='buzzer'?['←','→'][k]:id==='washload'?['•','●'][k]:['•','━'][k];
  function signal(id,interactive){
    const bits=pulses[id];
    const steps=[...bits].map(k=>`<i data-beat="${k}">${symbol(id,k)}</i>`).join('');
    const label=t('重播','Replay');
    return `<div class="beat-strip">${interactive?`<button data-action="v-play" data-value="${id}" aria-label="${label}">▶</button>`:''}${steps}</div>`;
  }
  function picture(id,interactive=false){
    const diagrams={boxes:'0125846',rice:'2584630',boat:'630147852',ringbuoy:'036741258'};
    let html=diagrams[id]?sketch(diagrams[id]):pulses[id]?signal(id,interactive):'';
    if(!html)switch(id){
      case 'notice':html='<div class="occupancy"><i></i><b>1</b><b>3</b><b>1</b>'+[1,3,1].map(n=>'<b>'+n+'</b><i></i><i></i><i></i>').join('')+'</div>';break;
      case 'bag':html=grid('101010101',true);break;
      case 'pipe':html=`<div class="torn-plan" aria-label="${t('第一行左，第二行左。其餘被水浸爛。','Front left and middle left occupied. The rest is missing.')}">${grid('100100000')}<b>↻ 180°</b></div>`;break;
      case 'sleeve':html=[1,3,0,2,5].map(button).join('');break;
      case 'pegs':html=[4,3,2,5,3].map(n=>`<span class="ticket">${n}</span>`).join('');break;
      case 'mat':html='<b>7　1　4</b><span class="mirror-mark">↔</span>';break;
      case 'ring':html=[0,270,90].map(a=>`<span class="mini-face" style="--angle:${a}deg"></span>`).join('');break;
      case 'book':html='<b>↑ ⇄ ↓　　← ⇄ →</b>';break;
      case 'date':html='<b>15 / 09　·　21:17</b>';break;
      case 'machine':case 'chart':html=t('拆線 → 試掣 → 收樓','Disconnect → Test → Clear');break;
      case 'steam':html='<b>ı　ııı　–　ııı　ı</b>';break;
      case 'valves':html='<b>7　·　2　·　5</b>';break;
      case 'chairs':html=t('01 / 09　空置','01 / 09　VACANT');break;
      case 'pendulum':case 'receipt':html=t('人手 → 樓梯 → 回覆','Manual → Stairs → Reply');break;
      case 'shiftLog':html='⌒　⌟　✦';break;
      case 'proof':case 'audit':html='03:17　+　47s';break;
      case 'hand':html='<span class="tallies" aria-label="18">||||　||||　||||　||<em>|</em></span>';break;
    }
    return html?`<div class="imprint clue-${id}">${html}</div>`:'';
  }
  function strip(id) {
    const [start,end,code]={start:['03:17','●','010110110'],switch:['●','▲','101011001'],return:['▲','◆','101110010'],sign:['◆','■','010110111']}[id];
    return `<span class="tape-strip">${start}<span>${[...code].map(n=>`<i class="hole${n}"></i>`).join('')}</span>${end}</span>`;
  }
  return {picture,pathPoint,button,garment,symbol,strip};
})();
