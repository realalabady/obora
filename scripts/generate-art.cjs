// Generates TechMore electronics illustrations (SVG) in brand palette.
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
const C = { navy:'#071b2b', deep:'#04111c', soft:'#0f2c42', teal:'#167d8d', ice:'#b9e4e8', mist:'#eeeeee' };

const defs = (id, light=false) => `
<defs>
  <radialGradient id="bg${id}" cx="38%" cy="42%" r="75%">
    ${light
      ? `<stop offset="0" stop-color="#ffffff"/><stop offset="0.6" stop-color="${C.mist}"/><stop offset="1" stop-color="#dde3e6"/>`
      : `<stop offset="0" stop-color="${C.soft}"/><stop offset="0.55" stop-color="${C.navy}"/><stop offset="1" stop-color="${C.deep}"/>`}
  </radialGradient>
  <linearGradient id="metal${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2b4c63"/><stop offset="1" stop-color="#0d2335"/>
  </linearGradient>
  <linearGradient id="metalH${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#16334a"/><stop offset="0.5" stop-color="#3a6178"/><stop offset="1" stop-color="#16334a"/>
  </linearGradient>
  <linearGradient id="screen${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0e3a4c"/><stop offset="0.55" stop-color="${C.navy}"/><stop offset="1" stop-color="#062033"/>
  </linearGradient>
  <linearGradient id="tealG${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${C.ice}"/><stop offset="1" stop-color="${C.teal}"/>
  </linearGradient>
  <radialGradient id="glow${id}" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="${C.teal}" stop-opacity="0.55"/><stop offset="1" stop-color="${C.teal}" stop-opacity="0"/>
  </radialGradient>
  <filter id="blur${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
  <filter id="soft${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;

const grid = (w,h,id,light) => {
  let s = `<g stroke="${light?C.navy:C.ice}" stroke-opacity="${light?0.05:0.045}" stroke-width="1">`;
  for (let x=0;x<=w;x+=80) s+=`<line x1="${x}" y1="0" x2="${x}" y2="${h}"/>`;
  for (let y=0;y<=h;y+=80) s+=`<line x1="0" y1="${y}" x2="${w}" y2="${y}"/>`;
  return s+'</g>';
};
const glow = (cx,cy,r,id,op=1)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#glow${id})" opacity="${op}"/>`;
const shadow = (cx,cy,rx,ry,id,op=0.55)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${op}" filter="url(#blur${id})"/>`;
const G = (x,y,s,inner,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;

// ---- devices (local coords) ----
const screenUI = (w,h,id) => {
  // abstract dashboard: wave chart + bars + cards
  const pad = w*0.06;
  let pts=[]; for(let i=0;i<=24;i++){const x=pad+i*(w-2*pad)/24; const y=h*0.62 - Math.sin(i/3.1)*h*0.09 - Math.cos(i/1.7)*h*0.04 - i*h*0.008; pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);}
  const area = `M${pad},${h*0.8} L${pts.join(' L')} L${w-pad},${h*0.8} Z`;
  let bars=''; for(let i=0;i<7;i++){const bh=h*(0.04+((i*37)%23)/200); bars+=`<rect x="${pad+i*w*0.045}" y="${h*0.36-bh}" width="${w*0.028}" height="${bh}" rx="${w*0.006}" fill="${C.ice}" opacity="${0.35+i*0.08}"/>`;}
  return `
  <rect x="${pad}" y="${h*0.08}" width="${w*0.22}" height="${h*0.035}" rx="${h*0.017}" fill="${C.ice}" opacity="0.8"/>
  <rect x="${pad}" y="${h*0.14}" width="${w*0.14}" height="${h*0.025}" rx="${h*0.012}" fill="${C.ice}" opacity="0.3"/>
  ${bars}
  <rect x="${w*0.58}" y="${h*0.08}" width="${w*0.36}" height="${h*0.24}" rx="${w*0.015}" fill="${C.teal}" opacity="0.25" stroke="${C.ice}" stroke-opacity="0.25"/>
  <circle cx="${w*0.68}" cy="${h*0.2}" r="${h*0.07}" fill="none" stroke="${C.ice}" stroke-opacity="0.25" stroke-width="${h*0.018}"/>
  <circle cx="${w*0.68}" cy="${h*0.2}" r="${h*0.07}" fill="none" stroke="${C.ice}" stroke-width="${h*0.018}" stroke-dasharray="${h*0.3} ${h*0.5}" stroke-linecap="round" transform="rotate(-90 ${w*0.68} ${h*0.2})"/>
  <rect x="${w*0.77}" y="${h*0.15}" width="${w*0.13}" height="${h*0.03}" rx="${h*0.015}" fill="${C.ice}" opacity="0.7"/>
  <rect x="${w*0.77}" y="${h*0.21}" width="${w*0.09}" height="${h*0.025}" rx="${h*0.012}" fill="${C.ice}" opacity="0.3"/>
  <path d="${area}" fill="url(#tealG${id})" opacity="0.28"/>
  <polyline points="${pts.join(' ')}" fill="none" stroke="${C.ice}" stroke-width="${h*0.012}" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="${pad}" y="${h*0.86}" width="${w-2*pad}" height="1.5" fill="${C.ice}" opacity="0.2"/>`;
};

const laptop = (id) => `
  <rect x="0" y="0" width="1000" height="640" rx="30" fill="url(#metal${id})" stroke="#3d667d" stroke-width="2"/>
  <rect x="24" y="24" width="952" height="592" rx="14" fill="url(#screen${id})"/>
  <g transform="translate(24 24)">${screenUI(952,592,id)}</g>
  <path d="M24 24 L520 24 L300 616 L24 616 Z" fill="#fff" opacity="0.035"/>
  <circle cx="500" cy="12" r="4" fill="#0a1a26"/>
  <path d="M-70 640 L1070 640 L1040 682 Q1030 694 1012 694 L-12 694 Q-30 694 -40 682 Z" fill="url(#metalH${id})"/>
  <rect x="-70" y="638" width="1140" height="5" rx="2" fill="${C.ice}" opacity="0.35"/>
  <path d="M430 640 L570 640 Q566 656 552 656 L448 656 Q434 656 430 640 Z" fill="#0b1e2c" opacity="0.7"/>`;

const phone = (id, ui='rings') => `
  <rect x="0" y="0" width="300" height="620" rx="50" fill="url(#metalH${id})"/>
  <rect x="8" y="8" width="284" height="604" rx="43" fill="#06131e"/>
  <rect x="16" y="16" width="268" height="588" rx="36" fill="url(#screen${id})"/>
  <rect x="112" y="30" width="76" height="22" rx="11" fill="#020b12"/>
  ${ui==='rings' ? `
  <text x="150" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-size="58" font-weight="300" fill="${C.ice}">09:41</text>
  <rect x="100" y="172" width="100" height="10" rx="5" fill="${C.ice}" opacity="0.35"/>
  <circle cx="150" cy="320" r="78" fill="none" stroke="${C.ice}" stroke-opacity="0.15" stroke-width="16"/>
  <circle cx="150" cy="320" r="78" fill="none" stroke="${C.ice}" stroke-width="16" stroke-linecap="round" stroke-dasharray="360 500" transform="rotate(-90 150 320)"/>
  <circle cx="150" cy="320" r="54" fill="none" stroke="${C.teal}" stroke-opacity="0.3" stroke-width="16"/>
  <circle cx="150" cy="320" r="54" fill="none" stroke="${C.teal}" stroke-width="16" stroke-linecap="round" stroke-dasharray="230 400" transform="rotate(-90 150 320)"/>
  <rect x="36" y="440" width="104" height="104" rx="22" fill="${C.teal}" opacity="0.35"/>
  <rect x="160" y="440" width="104" height="104" rx="22" fill="${C.ice}" opacity="0.18"/>
  <rect x="52" y="460" width="50" height="10" rx="5" fill="${C.ice}" opacity="0.8"/>
  <rect x="176" y="460" width="60" height="10" rx="5" fill="${C.ice}" opacity="0.6"/>` : `
  <rect x="36" y="80" width="228" height="180" rx="22" fill="url(#tealG${id})" opacity="0.55"/>
  <circle cx="150" cy="170" r="40" fill="${C.navy}" opacity="0.4"/>
  <path d="M138 150 L168 170 L138 190 Z" fill="${C.ice}"/>
  <rect x="36" y="290" width="150" height="14" rx="7" fill="${C.ice}" opacity="0.8"/>
  <rect x="36" y="316" width="100" height="10" rx="5" fill="${C.ice}" opacity="0.35"/>
  <rect x="36" y="360" width="228" height="6" rx="3" fill="${C.ice}" opacity="0.18"/>
  <rect x="36" y="360" width="140" height="6" rx="3" fill="${C.ice}"/>
  <circle cx="150" cy="450" r="34" fill="${C.ice}"/>
  <rect x="140" y="436" width="7" height="28" rx="2" fill="${C.navy}"/><rect x="153" y="436" width="7" height="28" rx="2" fill="${C.navy}"/>
  <path d="M74 438 L56 450 L74 462 Z M226 438 L244 450 L226 462 Z" fill="${C.ice}" opacity="0.6"/>`}
  <rect x="110" y="586" width="80" height="5" rx="2.5" fill="${C.ice}" opacity="0.5"/>
  <path d="M16 16 L170 16 L60 604 L16 604 Z" fill="#fff" opacity="0.03"/>`;

const watch = (id) => `
  <path d="M60 -150 L180 -150 L172 20 L68 20 Z" fill="#12293b"/>
  <path d="M68 270 L172 270 L180 440 L60 440 Z" fill="#12293b"/>
  <g stroke="${C.ice}" stroke-opacity="0.08" stroke-width="2">${[-120,-90,-60,-30,300,330,360,390].map(y=>`<line x1="66" y1="${y}" x2="174" y2="${y}"/>`).join('')}</g>
  <rect x="0" y="0" width="240" height="290" rx="64" fill="url(#metalH${id})"/>
  <rect x="12" y="12" width="216" height="266" rx="54" fill="#03101a"/>
  <rect x="240" y="80" width="14" height="56" rx="6" fill="#2d5168"/>
  <circle cx="120" cy="145" r="80" fill="none" stroke="${C.ice}" stroke-opacity="0.15" stroke-width="14"/>
  <circle cx="120" cy="145" r="80" fill="none" stroke="${C.ice}" stroke-width="14" stroke-linecap="round" stroke-dasharray="390 600" transform="rotate(-90 120 145)"/>
  <circle cx="120" cy="145" r="58" fill="none" stroke="${C.teal}" stroke-opacity="0.3" stroke-width="14"/>
  <circle cx="120" cy="145" r="58" fill="none" stroke="${C.teal}" stroke-width="14" stroke-linecap="round" stroke-dasharray="250 400" transform="rotate(-90 120 145)"/>
  <text x="120" y="158" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" fill="${C.ice}">10:08</text>`;

const headphones = (id) => `
  <path d="M40 330 C40 60 460 60 460 330" fill="none" stroke="url(#metalH${id})" stroke-width="44" stroke-linecap="round"/>
  <path d="M60 320 C64 96 436 96 440 320" fill="none" stroke="${C.ice}" stroke-opacity="0.18" stroke-width="4"/>
  <rect x="-10" y="270" width="130" height="220" rx="58" fill="url(#metal${id})" stroke="#3d667d" stroke-width="2"/>
  <rect x="380" y="270" width="130" height="220" rx="58" fill="url(#metal${id})" stroke="#3d667d" stroke-width="2"/>
  <rect x="88" y="296" width="36" height="168" rx="18" fill="#0a1c2a"/>
  <rect x="376" y="296" width="36" height="168" rx="18" fill="#0a1c2a"/>
  <rect x="16" y="300" width="10" height="70" rx="5" fill="${C.ice}" opacity="0.35"/>
  <circle cx="445" cy="455" r="6" fill="${C.teal}"/>`;

const earbuds = (id) => `
  <rect x="0" y="0" width="260" height="210" rx="80" fill="#e9eef0"/>
  <rect x="0" y="0" width="260" height="210" rx="80" fill="url(#tealG${id})" opacity="0.08"/>
  <path d="M6 70 L254 70" stroke="#b7c3c9" stroke-width="3"/>
  <circle cx="130" cy="130" r="6" fill="${C.teal}"/>
  <path d="M40 14 Q130 -4 220 14" stroke="#fff" stroke-width="6" fill="none" opacity="0.8" stroke-linecap="round"/>`;

const tablet = (id) => `
  <rect x="0" y="0" width="560" height="760" rx="42" fill="url(#metalH${id})"/>
  <rect x="14" y="14" width="532" height="732" rx="30" fill="url(#screen${id})"/>
  <g transform="translate(14 14)">${screenUI(532,732,id)}</g>`;

const charger = (id) => `
  <rect x="0" y="40" width="150" height="150" rx="30" fill="#e9eef0"/>
  <rect x="45" y="0" width="14" height="48" rx="4" fill="#9aa9b2"/><rect x="91" y="0" width="14" height="48" rx="4" fill="#9aa9b2"/>
  <rect x="58" y="160" width="34" height="12" rx="4" fill="#9aa9b2"/>
  <path d="M75 190 C75 300 260 250 280 360" fill="none" stroke="#e9eef0" stroke-width="16" stroke-linecap="round"/>`;

const svg = (w,h,body,id,light=false)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">${defs(id,light)}<rect width="${w}" height="${h}" fill="url(#bg${id})"/>${grid(w,h,id,light)}${body}</svg>`;

const W = (name, s) => fs.writeFileSync(path.join(OUT,name), s);

// HERO 1: laptop + headphones (wide: devices on the left, RTL text on the right)
W('hero-laptop-wide.svg', svg(2400,1200,
  glow(820,520,620,'a') + glow(1520,360,300,'a',0.7) +
  shadow(820,905,560,40,'a') + G(330,270,0.98,laptop('a')) +
  shadow(1560,820,220,26,'a') + G(1330,330,0.92,headphones('a'),-8) +
  `<circle cx="2050" cy="230" r="3" fill="${C.ice}" opacity="0.5"/><circle cx="160" cy="1050" r="3" fill="${C.ice}" opacity="0.4"/>`
,'a'));
W('hero-laptop.svg', svg(1200,1200,
  glow(560,560,520,'b') + shadow(560,880,420,34,'b') + G(150,470,0.8,laptop('b')) +
  shadow(820,430,180,22,'b',0.4) + G(640,110,0.7,headphones('b'),-8)
,'b'));

// HERO 2: phone + watch + earbuds
W('hero-phone-wide.svg', svg(2400,1200,
  glow(900,560,560,'c') + glow(1400,520,280,'c',0.6) +
  shadow(780,1010,200,30,'c') + G(620,250,1.18,phone('c','rings'),-6) +
  shadow(1240,900,170,24,'c') + G(1080,380,1.05,watch('c'),8) +
  shadow(430,960,170,22,'c') + G(300,770,0.95,earbuds('c'),-4)
,'c'));
W('hero-phone.svg', svg(1200,1200,
  glow(600,600,480,'d') + shadow(520,1040,170,26,'d') + G(370,260,1.05,phone('d','rings'),-6) +
  shadow(880,920,150,22,'d') + G(760,450,0.95,watch('d'),8) +
  shadow(230,1000,140,20,'d') + G(110,840,0.8,earbuds('d'),-4)
,'d'));

// ABOUT: workbench (light), tablet + phone + charger
W('about-workbench.svg', svg(1200,800,
  glow(600,400,420,'e',0.6) + shadow(470,700,280,26,'e',0.25) + G(250,110,0.74,tablet('e'),-4) +
  shadow(800,700,140,20,'e',0.25) + G(700,240,0.72,phone('e','media'),7) +
  G(930,410,0.8,charger('e'))
,'e',true));

// ABOUT band: lineup
W('about-lineup.svg', svg(2400,900,
  glow(1200,450,700,'f') +
  shadow(560,760,180,22,'f') + G(450,250,0.85,phone('f','media'),-4) +
  shadow(1150,770,480,30,'f') + G(760,290,0.78,laptop('f')) +
  shadow(1750,760,170,22,'f') + G(1660,300,0.9,watch('f'),6) +
  shadow(2050,770,140,18,'f') + G(1960,560,0.75,earbuds('f'),-3)
,'f'));

// HOME accessories (light 5:4)
W('accessories.svg', svg(1000,800,
  glow(500,400,380,'g',0.5) +
  shadow(260,600,150,20,'g',0.22) + G(80,300,0.85,earbuds('g'),-6) +
  shadow(720,640,170,22,'g',0.22) + G(540,190,0.8,headphones('g'),6) +
  G(300,480,0.6,charger('g'))
,'g',true));

// OG image 1200x630
W('og.svg', svg(1200,630,
  glow(420,320,380,'h') + shadow(420,560,300,24,'h') + G(130,180,0.58,laptop('h')) +
  shadow(820,560,110,18,'h') + G(740,140,0.66,phone('h','rings'),-6) +
  shadow(1020,540,100,16,'h') + G(930,240,0.62,watch('h'),8)
,'h'));
console.log('ok');
