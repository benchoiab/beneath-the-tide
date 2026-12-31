const TideScenery = (() => {
  const paths = {
    journal: 'M5 4H18Q20 4 20 6V21H6Q3 21 3 18V6Q3 4 5 4ZM3 18Q3 15 6 15H20M7 4V15M11 8H16M11 11H14M16 15V22L13 20L11 22V15',
    on: 'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',
    off: 'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
    left: 'M16 2L6 12L16 22', right: 'M8 2L18 12L8 22',
    down: 'M3 8L12 17L21 8', delete: 'M2 12L8 5H22V19H8ZM11 9L17 15M17 9L11 15',
    key: 'M8 15A6 6 0 1 1 12 11L22 11V14H20V17H17V14H12Q10 15 8 15ZM6 10V10.2',
    help: 'M8 8Q8 4 12 4Q16 4 16 8Q16 10 13 12Q12 13 12 15M12 19V19.3',
    gear: 'M12 3V5M12 19V21M3 12H5M19 12H21M5 5L7 7M17 17L19 19M19 5L17 7M7 17L5 19M19 12A7 7 0 1 1 5 12A7 7 0 1 1 19 12M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const series = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const box = (x,y,w,h) => `left:${x/15.36}%;top:${y/10.24}%;width:${w/15.36}%;height:${h/10.24}%`;
  function decor(cls, rect, content='') {
    return `<div class="prop ${cls}" style="${box(...rect)}">${content}</div>`;
  }
  function hit(id, label, rect, html='', cls='') {
    return `<button class="touch-prop ${cls}" aria-label="${label}" style="${box(...rect)}" data-action="prop" data-value="${id}">${html}</button>`;
  }
  function rain(count) {
    return `<div aria-hidden="true" class="rainsheet">${series(count, i => `<i style="left:${i*61.717%100}%;animation-duration:${0.74+(i%11)*.067}s;animation-delay:-${i*.67}s;opacity:${.05+.036*(i%6)}"></i>`)}</div>`;
  }
  function surface() {
    return '<canvas class="water" aria-hidden="true" width="1024" height="170"></canvas>';
  }
  // Ripples refract narrow strips of the wall on the water. Limit the work on phones.
  function reflect(canvas, art, reduced) {
    const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
    const fade=ctx.createLinearGradient(0,0,0,h);
    fade.addColorStop(0,'#06213488');fade.addColorStop(.22,'#07354780');fade.addColorStop(1,'#020e19c9');
    let last=-Infinity, frame=0;
    function draw(now) {
      if(!canvas.isConnected)return;
      if(!reduced)frame=requestAnimationFrame(draw);
      if(document.hidden || now-last<66 || !art.naturalWidth)return;
      last=now;
      const t=now/1200;
      for(let i=0;i<h;i+=2) {
        const depth=i/h;
        const ripple=Math.sin(i*.62+t*4)+Math.sin(i*.35-t*3)+Math.cos(i*.88-t*2);
        const dx=(1+depth*7)*ripple;
        const y=770-i*2.65 + ripple*(1+depth*6);
        ctx.drawImage(art,36+dx,y,1464,5+depth*9,0,i,w,2);
      }
      ctx.fillStyle=fade;
      ctx.fillRect(0,0,w,h);
      ctx.lineWidth=1;
      for(let j=0;j<112;j++) {
        const x=j*179.451%w+11*Math.sin(j+t);
        const y=2+j*117%h;
        const av=.035+.125*(1+Math.sin(j*32+t*2));
        ctx.strokeStyle='rgba(197,232,231,'+av+')';
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+12,y+1.5,x+14+(j%9)*5,y+Math.sin(t+j)*2);ctx.stroke();
      }
      ctx.strokeStyle='rgba(222,243,255,.45)';
      ctx.beginPath();ctx.moveTo(0,1);
      for(let i=0;i<w+6;i+=5)ctx.lineTo(i,1.4+Math.sin(i*.08+t*3));
      ctx.stroke();
    }
    if(art.complete) draw(performance.now());
    else art.addEventListener('load',()=>draw(performance.now()),{once:true});
    return () => cancelAnimationFrame(frame);
  }
  function dial(minutes=13) {
    const ticks = series(60, i => `<path transform="rotate(${6*i})" stroke-width="${i%5 ? 1.5 : 4}" d="M0 -127 V${i%5 ? -120 : -112}"/>`);
    const numbers = series(12, i => `<text x="${Math.sin(i*Math.PI/6)*95}" y="${-Math.cos(i*Math.PI/6)*95+8}">${i || 12}</text>`);
    return decor('timepiece',[625,96,282,282],`<svg viewBox="-141 -141 282 282" aria-hidden="true">
      <g stroke="#402819">${ticks}</g>
      <g fill="#382314" text-anchor="middle" font-size="23" font-family="Georgia,serif">${numbers}</g>
      <text text-anchor="middle" y="-46" font-size="9" fill="#69432a" letter-spacing="2">鯨灣邨</text>
      <path d="M-3 16L-5 -43L-1 -72L4 -46L3 16Z" fill="#241b10" class="hour-arm" transform="rotate(${90+minutes/2})"/>
      <path d="M-2 21L-3 -80L0 -120L3 -80L2 21Z" fill="#161914" class="minute-arm" transform="rotate(${minutes*6})"/>
      <g class="seconds"><path d="M0 -110V26" stroke="#8a2a19" stroke-width="1.6"/><circle cy="21" r="4" fill="#86220e"/></g>
      <circle r="8" fill="#382514" stroke="#b27f34" stroke-width="2"/><circle r="3" fill="#c69054"/></svg>`);
  }
  // A brass crank with a half-moon peg, reused in the box, the pocket and on the reader.
  function crank() {
    return `<svg class="brass-crank" viewBox="0 0 200 200" aria-hidden="true">
      <path d="M81 105L83 86L145 40L161 52L157 70L109 117Z" fill="#47260d" stroke="#271607" stroke-width="4"/>
      <path d="M88 90L145 38L156 53L104 107Z" stroke="#f2c574" stroke-width="2" fill="url(#metal-lever)"/>
      <path d="M97 97L146 50" stroke="#704216" stroke-width="2"/>
      <circle cx="100" cy="100" r="23" fill="url(#metal-lever)" stroke="#643d18" stroke-width="3"/>
      <path d="M95 85C116 85 116 115 95 115Z" fill="#2a1a08" stroke="#f6cb76" stroke-width="2"/>
      <circle cx="148" cy="48" r="16" fill="#522a12" stroke="#1b1008" stroke-width="3"/>
      <rect x="131" y="24" width="34" height="27" rx="8" fill="url(#wood-lever)" stroke="#351b08" stroke-width="2"/>
      <ellipse cx="148" cy="24" rx="16" ry="10" fill="#381605" stroke="#c07b38" stroke-width="3"/>
      <ellipse cx="148" cy="23" rx="8" ry="4" fill="#864424"/></svg>`;
  }
  const defs = `<svg width="0" height="0" class="prop" aria-hidden="true"><defs>
    <linearGradient id="metal-lever" x2=".9" y2=".7"><stop stop-color="#663712"/><stop offset=".25" stop-color="#fce4a0"/><stop offset=".44" stop-color="#af682c"/><stop offset=".6" stop-color="#f2bd68"/><stop offset=".92" stop-color="#653009"/></linearGradient>
    <linearGradient id="wood-lever"><stop stop-color="#2f1606"/><stop offset=".3" stop-color="#9b4619"/><stop offset=".42" stop-color="#e59054"/><stop offset=".6" stop-color="#7f2d08"/><stop offset="1" stop-color="#271304"/></linearGradient></defs></svg>`;
  const pathsOnGlass = series(18, i => {
    const g = Math.floor(i/5), j = i%5, x = 10+g*84+j*16;
    const d = j===4 ? `M${x-76} 76l75 -53` : `M${x} ${7+i*11%10}l${-6+i%3} ${67+i*5%13}`;
    return `<path d="${d}" class="${i===17?'last-line':''}"/>`;
  });
  function glass(wiped, fresh) {
    return decor('moisture'+(wiped?' clear':'')+(fresh?' fresh-mark':''),[338,103,855,317],`
      ${rain(37)}
      <canvas width="1024" height="380" aria-hidden="true"></canvas>
      <svg class="marks" viewBox="-12 0 330 100" aria-hidden="true" fill="none" stroke-linecap="round" stroke="#ffeac0" stroke-width="3.1">${pathsOnGlass}</svg>`);
  }
  // Build the same film of moisture in both shots. Finger coordinates map to its own plane.
  function mist(canvas, cleared) {
    const ctx = canvas.getContext('2d');
    let seed = 917;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const fog = ctx.createRadialGradient(501,184,1,510,152,585);
    fog.addColorStop(0,'rgba(152,184,185,.81)');
    fog.addColorStop(.56,'rgba(115,155,162,.54)');
    fog.addColorStop(1,'rgba(49,90,110,.12)');
    ctx.globalAlpha = .98;
    ctx.fillStyle = fog;
    ctx.fillRect(0,0,1024,380);
    for(let i=0;i<2350;i++){
      const x=rand()*1024, y=rand()*380, r=.35+rand()**4*3.8;
      ctx.fillStyle='rgba(11,38,47,.36)';
      ctx.beginPath(); ctx.ellipse(x,y,r,r*1.32,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(236,252,255,.57)';
      ctx.beginPath();ctx.arc(x-r*.12,y+r*.7,r*.57,0,Math.PI*2);ctx.fill();
    }
    ctx.globalCompositeOperation='destination-out';
    ctx.lineCap='round';
    const streak = (a,b,weight=70) => {
      ctx.globalAlpha=.84;
      ctx.lineWidth=weight;
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
    };
    if (cleared) {
      for(let i=0;i<15;i++) {
        streak([270+rand()*50,116+i*11],[749-rand()*50,99+i*11+rand()*15],45);
      }
      for(let i=0;i<21;i++) {
        const x=300+rand()*420;
        streak([x,250],[x-3,267+rand()*77],1+rand()*3);
      }
    }
    return streak;
  }
  return { hit, decor, icon, glass, mist, reflect, crank, defs, dial, rain, surface, series };
})();
