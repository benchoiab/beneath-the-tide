// Positions in the original paintings. The camera and each working part share the same origin.
// x,y in %, width in % of the painting, preferred touch width, height/width.
const TideRoom=(()=>{
  const {t}=TideLang;
  const anchors={
    gauge:[16,33,17,265,1.04],gate:[57,49,15,272,.78],speaker:[82.5,52,8.1,175,1.55],
    splicer:[22,62,33,396,.76],patch:[57.7,46,20,326,1.02],drawer:[82.5,82,24,288,.5],
    notice:[50.4,26.6,8.4,174,.96],boxes:[54.9,54,29.5,404,.68],laces:[50,87.4,9,213,.94],
    pegs:[50.5,25.6,51,475,.34],washload:[48,55.5,27,344,.56],
    mat:[49.5,84.5,25,304,.58],rap:[50,22.7,10,204,.96],buzzer:[77.2,26.4,9,238,1.18],
    ball:[50,76,29,328,.86],first:[51.7,49,5.7,154,1.47],second:[51.7,49,5.7,154,1.47],cross:[50,77,20,278,.66],
    book:[46,79.5,28,341,.28],ring:[53.6,33.6,11,216,1.14],breath:[41,32,9,143,1.76],
    face:[50,22.5,14,256,1],hose:[50,53,18,312,.49],boat:[50,75.8,9.8,237,.88],
    date:[50.6,36.6,12,196,.45],rice:[48,75.3,37,350,.5],steam:[55.4,57.4,11,254,.54],
    sleeve:[88,79.3,14,217,1],mirror:[54,22.3,24,347,.49],machine:[55,63.5,19,267,.56],
    bag:[42,60.5,27,362,.52],stars:[45,29,19,266,.74],pillow:[59.6,56.4,18.5,312,.52],
    chart:[50,63,24,308,.54],ringbuoy:[51,89.1,14,254,.65],hatch:[50,43.8,23,325,.3],
    valves:[50.4,44.3,50.8,431,.79],pipe:[50.4,74,41,372,.36],
    board:[51,39,35,384,.36],chairs:[50,77.8,44,371,.61],mike:[50,66,22,353,.61],
    whale:[50,31,34,353,.58],wick:[50,62,13,182,1.23],
    harbour:[51,26,27,335,.46],pendulum:[49.7,23.4,19,315,.52],
    receipt:[50,48,24.5,343,.62],line:[82.2,32.2,12.2,318,.7],lamp:[30.5,38.3,14,222,1],
    hand:[50,62,24,360,.65],
  };
  function camera(W,H,art,id,x){
    let width=Math.max(H*1.5,Math.min(W,H*1.58)),y=50,aim=H/2,size=0;
    // Large groups must stay registered with the artwork, even on a tall phone.
    const fullGroup=['valves','pegs','chairs','rice','washload','pipe'].includes(id);
    if(!id&&(art==='mail'||art==='pump')){
      const [cx,,span]=anchors[art==='mail'?'boxes':'valves'];
      width=Math.min(width,(W-26)*100/span);
      x=cx;
    }
    if(id){
      const [cx,cy,span,normal,ratio]=anchors[id];
      x=cx;y=cy;
      const landscape=H<530&&W>H;
      const available=landscape?W-148:W-38;
      const high=landscape?H-84:H-210;
      size=Math.max(114,Math.min(available,high/ratio,normal*(W>700&&H>600?1.36:1)));
      width=fullGroup?size*100/span:Math.max(H*1.5,W,size*100/span);
      if(id==='ball')width=Math.max(W,H*1.5);
      aim=H*(landscape?.49:id==='pegs'?.385:.485);
    }
    const height=width/1.5;
    const offset=width>W?Math.min(0,Math.max(W-width,W/2-width*x/100)):(W-width)/2;
    const margin=id&&(!fullGroup||id==='chairs')&&id!=='ball'?Math.max(0,Math.min(145,H*.18)):0;
    const top=height<H?Math.min(H-height,Math.max(0,aim-height*y/100)):
      Math.min(margin,Math.max(H-height-margin,aim-height*y/100));
    return {width,height,offset,top,size};
  }
  function mount(id,body,dim=false) {
    const [x,y,span]=anchors[id];
    return `<div class="inlay part-${id} ${dim?'inert-part':''}" style="left:${x}%;top:${y}%;--span:${span}" ${dim?'aria-hidden="true" inert':''}>${body}</div>`;
  }
  const station=k=>({lamp:'✦',stair:'⌟',shore:'⌒'}[k]);
  const completion={gate:'gate',speaker:'tape',splicer:'spliced',patch:'audited',drawer:'mandate'};
  const complete=(s,id)=>!!s[completion[id]];
  const wet=s=>s.phase==='submerged';
  function prompt(s,id){
    const finished=complete(s,id);
    switch(id){
      case 'gauge':return wet(s)?t('水退咗，鹽漬仲喺度。','Salt remembers the tide.'):t('「全幢安全」','“All floors safe.”');
      case 'gate':return finished?t('閘開咗。','Gate open.'):t('浸過水嘅地方。由低至高。','Flooded places. Lowest first.');
      case 'speaker':return finished?t('得返紙碎。','Paper scraps.'):wet(s)?t('鐵網鬆咗。','The grille is loose.'):t('焊死咗。','Welded shut.');
      case 'splicer':return finished?t('「媽，樓梯冇鐘聲。」','“Mum, no bell on the stairs.”'):s.loaded?t('由發報開始，接駁斷口。','Join the cuts. Start at the alarm.'):t('讀頭係空嘅。','The reels are empty.');
      case 'patch':return finished?t('電話響喇。','The phone is ringing.'):!s.spliced?t('原帶仲未接好。','The tape is broken.'):wet(s)?t('鹽痕沿住舊線。','Salt on the old wire.'):t('重駁舊線。樓梯有冇響？','Restore the old route. Did the bell ring?');
      case 'drawer':return finished?t('信封寫住我個名。','My name on the envelope.'):wet(s)?t('過海嗰陣點數？','Our ferry rhyme?'):t('扭扣生鏽。','Rusted shut.');
    }
  }
  function legacy(s,id,w) {
    const a=w.a,done=complete(s,id);
    const button=(key,html,name,on=false,extra='')=>`<button class="part-key ${extra}" data-action="v-machine" data-value="${key}" aria-label="${name}" aria-pressed="${on}">${html}</button>`;
    if(id==='gauge'){
      const levels=TideStory.places.map(l=>`<span style="top:${93-Number(l.height)*12}%"><b>${l.symbol}</b>${l.label}<i>${l.height}</i></span>`).join('');
      return wet(s)?`<div class="etched-scale">${levels}<strong>5.1 m</strong></div>`:`<div class="dry-mark">03:17<br>${t('已通知','SENT')}</div>`;
    }
    if(id==='speaker'){
      const name=done?t('空','Empty'):wet(s)?t('攞起紙帶','Take tape'):t('摸一摸','Touch speaker');
      return button('speaker',wet(s)&&!done?'<i class="tape-tail"></i>':'',name,false,'speaker-hatch');
    }
    if(id==='splicer'){
      if(!s.loaded)return button('load','<i></i><i></i>',t('裝入原始紙帶','Load tape'),false,'reels');
      return `<div class="torn-tape ${done?'joined':''}">${TideStory.fragments.map(f=>{
        const idx=a.indexOf(f.id);
        return button(f.id,`<small>${idx<0?'·':idx+1}</small>${TideClues.strip(f.id)}<small>${f.duration.slice(0,2)}s</small>`,f.label,idx>=0);
      }).join('')}</div>`;
    }
    if(id==='patch'){
      const [line,port,rang]=a;
      const inputs=['A','B','C'],outputs=['11','17','24'];
      const routes=TideStory.routes;
      const pins=(list,side)=>list.map((k,i)=>{
        const name=routes[side].options[i][1],salt=wet(s)&&i===1;
        const label=`<b>${k}</b><small>${wet(s)?(salt?'✳':'·'):name}</small>`;
        return button(k,label,k+' '+name,k===a[side],salt?'salted':'');
      }).join('');
      const cord=line&&port?`<svg class="cord" viewBox="0 0 300 228" preserveAspectRatio="none"><path d="M59 ${38+76*inputs.indexOf(line)} Q145 251 241 ${38+76*outputs.indexOf(port)}" stroke="#170f0a" stroke-width="11"/><path d="M59 ${38+76*inputs.indexOf(line)} Q145 251 241 ${38+76*outputs.indexOf(port)}" stroke="#b64324" stroke-width="7"/></svg>`:'';
      const bell=k=>`<svg viewBox="0 0 44 42"><path d="M7 31Q13 26 13 14Q14 6 22 6Q30 6 31 14Q31 26 37 31ZM18 36Q22 41 26 36M22 3V6${k?'M6 4L38 38':'M7 9L3 17M37 9L41 17'}"/></svg>`;
      return `<div class="wiring ${done?'live':''}"><div class="terminals">${cord}<div>${pins(inputs,0)}</div><div>${pins(outputs,1)}</div></div>
        <div class="wire-bell">${done?button('answer',t('接電話','Answer'),t('接電話','Answer')):routes[2].options.map(([key,name],i)=>button(key,bell(i),name,rang===key)).join('')}</div></div>`;
    }
    if(id==='drawer'&&done)return '<div class="little-envelope">✉</div>';
    if(id==='gate'&&done)return '<i class="unlatched"></i>';
    const options=id==='gate'?TideStory.places.map(({id,label,symbol})=>[id,symbol,label]):
      ['lamp','shore','stair'].map((key,i)=>[key,station(key),t(['燈','岸','梯'][i],['Lamp','Shore','Stairs'][i])]);
    return `<div class="round-posts">${options.map(([key,symbol,name])=>button(key,symbol+(a.includes(key)?`<small>${a.indexOf(key)+1}</small>`:''),name,a.includes(key))).join('')}</div>`;
  }
  function operate(s,id,w,k,api) {
    const P=TideProgress,a=w.a,{announce}=api;
    if(complete(s,id))return;
    if(id==='drawer'&&!wet(s)||id==='speaker'&&!wet(s)){
      TideSound.play('slam');announce(prompt(s,id));return;
    }
    if(id==='speaker'){
      if(P.collectTape(s)){api.select('tape');TideSound.play('pin');announce(t('＋ 原始紙帶','＋ Tape'));}
      return;
    }
    if(id==='splicer'&&!s.loaded){
      if(P.use(s,api.selected(),'splicer')){api.select(null);TideSound.play('bolt');}
      else announce(s.tape?t('先揀右下角嘅紙帶。','Select the tape first.'):t('喇叭入面，好似有紙。','Paper inside the speaker.'));
      return;
    }
    if(id==='patch'){
      if(!s.spliced){announce(prompt(s,id));return;}
      if(['A','B','C'].includes(k))a[0]=k;
      else if(['11','17','24'].includes(k))a[1]=k;
      else if(a[0]&&a[1])a[2]=k;
      else {announce(t('先接駁兩端。','Connect both ends first.'));return;}
      if(!a[2])return;
    }else{
      const used=a.indexOf(k);
      if(used>=0){a.splice(used,1);return;}
      a.push(k);
      if(a.length<(id==='splicer'?4:3))return;
    }
    if(P.solve(s,id,a)){
      TideSound.play('bolt');
      if(id==='patch')TideSound.play('knock',.48);
      return true;
    }
    if(id==='patch')a.splice(2);
    else a.length=0;
    TideSound.play('slam');announce(t('卡住咗。','It catches.'));
  }
  return {anchors,camera,mount,legacy,operate,complete,prompt};
})();
