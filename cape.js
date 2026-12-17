// Two views of the same imaginary headland. The drawing stays on an integer pixel grid.
function drawCape(canvas, night = false) {
  canvas.width = 512
  canvas.height = 320
  const g = canvas.getContext('2d')
  let seed = 5874
  function random(n) {
    seed = (1664525 * seed + 1013904223) >>> 0
    return Math.floor(seed / 4294967296 * n)
  }
  function ink(day, dark) { return '#' + (night ? dark : day) }
  function box(x, y, w, h, color) {
    g.fillStyle = color
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function oval(x, y, rx, ry, color) {
    for (let j = -ry; j <= ry; j++) {
      const r = Math.round(rx * Math.sqrt(1 - j * j / (ry * ry)))
      box(x - r, y + j, 2 * r + 1, 1, color)
    }
  }
  function line(x, y, x2, y2, color, size = 1) {
    const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1)
    for (let i = 0; i <= n; i++) box(x + (x2 - x) * i / n, y + (y2 - y) * i / n, size, size, color)
  }
  function slope(vertices, bottom, color) {
    for (let i = 1; i < vertices.length; i++) {
      const [a, b] = vertices[i - 1], [c, d] = vertices[i]
      for (let x = a; x < c; x++) {
        const y = Math.round(b + (x - a) * (d - b) / (c - a))
        box(x, y, 1, bottom - y, color)
      }
    }
  }
  function fade(a, b, y0, y1, steps) {
    for (let i = 0; i < steps; i++) {
      const mix = i / (steps - 1)
      const rgb = [1, 3, 5].map(k => Math.round(parseInt(a.slice(k, k+2), 16) * (1 - mix) + parseInt(b.slice(k, k+2), 16) * mix))
      const y = Math.round(y0 + i * (y1 - y0) / steps)
      box(0, y, 512, Math.ceil((y1-y0) / steps) + 1, 'rgb(' + rgb + ')')
    }
  }
  const foam = ink('d7fff1', '91cbd5'), glow = ink('fff6cf','fff4cb')
  const deep = ink('23424a','121c36'), white = ink('fff7dc','bbbcd0')
  const roof = ink('cd4837','9a4152'), vermilion = ink('f47a46','db7559')
  const green = ink('276051','14304a'), leaf = ink('4c8860','235065'), lime = ink('9cbb59','437374')
  fade(ink('53b9d9','101b42'),ink('fbeac9','ab829e'),0,166,30)

  const scenerySeed = seed
  if (night) {
    for (let i=0;i<180;i++) {
      const x=random(512), y=random(126)
      box(x,y,1,1,i%3===0?'#ffe4bc':'#aaaecd')
      if(i%15===0){ box(x-1,y,3,1,glow);box(x,y-1,1,3,glow) }
    }
  }
  seed = scenerySeed
  oval(135,69,27,27,night?'#ffeece':'#fff4c7')
  if (night) oval(144,61,23,23,'#353960')
  function cloud(x, y, r) {
    const border = ink('fff6dc','7c779a'), shade = ink('d9e9df','575780')
    for (let j=0;j<9;j++) {
      const x0=x+random(4*r)-2*r, ry=Math.floor(r*(0.28+random(65)/100))
      oval(x0,y-ry,Math.round(ry*1.4),ry,border)
      oval(x0+4,y-ry+5,Math.round(ry*1.5),ry,shade)
    }
    box(x-2*r,y-7,4*r,10,shade)
    box(x-2*r-4,y+3,4*r+9,2,border)
    for (let i=0;i<13;i++) box(x-3*r+random(6*r),y+random(7)+5,random(38)+5,1,border)
  }
  cloud(42,110,26)
  cloud(193,125,13)
  cloud(345,151,18)
  cloud(493,104,37)
  cloud(283,50,10)
  function bird(x,y,n) {
    line(x-n,y-1,x,y+2,deep);line(x,y+2,x+n,y-2,deep)
    box(x-n-2,y-1,4,1,deep);box(x+n-1,y-2,3,1,deep)
  }
  bird(224,77,6);bird(242,68,4);bird(250,85,3)
  slope([[0,139],[70,141],[88,132],[118,146],[133,142],[180,159],[207,152],[214,153],[231,144],[240,148],[283,123],[305,140],[318,136],[369,156],[399,154],[512,133]],167,ink('93c0be','555778'))
  slope([[0,120],[24,121],[46,135],[61,132],[80,148],[110,149],[141,164],[166,165],[224,164],[251,157],[269,159],[286,151],[301,156],[358,139],[512,130]],166,ink('5d9f9e','373e63'))
  slope([[0,129],[29,138],[45,156],[65,156],[82,165],[96,166]],167,ink('407679','243353'))

  // Water, sun path and distant boats.
  fade(ink('56b9c9','4b6896'),ink('116c86','132844'),166,320,28)
  for(let i=0;i<1150;i++) {
    const x=random(512), y=166+random(154)
    box(x,y,2+random(22),1,i%3===0?'#15377321':'#ddffef47')
    if (Math.abs(x-122)<(y-150)*.54 && i%2===0) box(x,y,4+random(16),1,glow)
  }
  for (let i=0;i<70;i++) {
    const y=168+random(85), x=135+random(y-136)/2-random(y-136)/2
    box(x,y,2+random(14),1,glow)
  }
  function sail(x,y,n) {
    const z=Math.ceil(n/3)
    for(let i=4;i<n;i++) {
      box(x-Math.floor(i*0.50),y-n+i-3,Math.floor(i*0.50),1,white)
      box(x+2,y-n+i-3,Math.floor(i*0.31),1,glow)
    }
    box(x,y-n-3,1,n+4,deep);box(x+1,y-n-3,z*.55,2,vermilion)
    box(x-z*1.44,y,z*2.8,2,deep);box(x-z,y+2,z*1.9,2,roof)
    for(let k=0;k<5;k++) box(x+random(z*2)-z,y+5+random(10),random(z)+1,1,foam)
  }
  sail(178,206,37);sail(73,185,14)

  // Jagged shoreline, grass, cedars and the path up the hill.
  const stone=ink('465861','232640'), stoneFace=ink('93755c','53455a')
  for (let i=0;i<35;i++) {
    const x=240+random(100), y=228+random(31), r=2+random(8)
    oval(x,y,r,Math.max(1,Math.floor(r*.45)),stone);box(x-r-3,y+3,2*r+7,1,foam)
  }
  slope([[251,230],[260,219],[269,219],[277,198],[284,198],[297,181],[309,180],[340,169],[379,155],[433,175],[487,177],[512,145]],239,stone)
  for (let k=0;k<42;k++) {
    const x=271+random(235), y=199+random(34)
    const h=Math.min(9+random(31),y-(x<310?220:199))
    if (h<1) continue
    box(x,y-h,4+random(7),h,k%2?stoneFace:deep)
    box(x-1,y-h,2,h*.66,ink('b99464','645472'))
  }
  box(253,239,202,2,foam)
  const bluff=[[265,217],[284,193],[294,191],[312,177],[332,175],[341,167],[383,164],[403,169],[446,165],[476,155],[512,142]]
  slope(bluff,219,leaf)
  slope(bluff.filter(([x])=>x>=284),197,lime)
  function pine(x,y,h) {
    box(x-1,y-h,2,h,deep)
    for (let i=3;i<h-2;i++) {
      const r=Math.floor((i+random(4))*.18)
      box(x-r,y-h+i,2*r+1,2,green)
      if (i%3!==0) box(x-r-1,y-h+i,1+r*.75,1,leaf)
    }
  }
  for (let i=0;i<7;i++) pine(311+i*6,185-random(6),18+random(26))
  for (let i=0;i<11;i++) pine(447+i*7,184-random(10),29+random(42))
  function house(x,y,w) {
    const h=Math.floor(w*.53)
    box(x,y-h,w,h,white);box(x+w*.68,y-h,w*.33,h,ink('c2c3a8','78748a'))
    box(x+w*.72,y-h-12,4,12,deep)
    for(let i=0;i<10;i++)box(x-4+i,y-h-i,w+8-2*i,1,i===9?vermilion:roof)
    box(x-3,y-h,w+7,2,deep);box(x+5,y-10,6,10,green)
    box(x+15,y-12,5,6,night?glow:deep);box(x+w-7,y-11,4,6,night?glow:deep)
  }
  house(399,186,41);house(433,195,34)
  const cx=367
  for(let i=0;i<79;i++) {
    const r=11+Math.floor(i/12)
    const red=(i>=16 && i<31)||(i>=50 && i<65)
    box(cx-r-1,92+i,2*r+2,1,stone)
    box(cx-r,92+i,2*r,1,red?roof:white)
    box(cx-r,92+i,4,1,red?vermilion:glow)
    box(cx+Math.floor(r*.46),92+i,Math.ceil(r*.54),1,red?ink('9f3e35','69324c'):ink('afc0b6','767698'))
  }
  for(const y of [99,131,158]) {
    box(cx-4,y,5,9,deep)
    if(night) box(cx-3,y+1,3,5,glow)
  }
  box(cx-19,170,38,4,deep);box(cx-15,91,31,4,deep)
  box(cx-11,73,23,14,deep);box(cx-8,74,17,11,night?'#ffcc66':'#ffda81')
  box(cx-5,75,8,8,'#fff6c4');box(cx-3,74,1,12,deep);box(cx+5,74,1,12,deep)
  box(cx-18,86,37,5,roof);box(cx-19,85,39,2,deep)
  for(let x=cx-17;x<=cx+17;x+=4)box(x,80,1,5,deep)
  box(cx-17,80,35,1,deep)
  for(let i=0;i<11;i++) {
    const half=1+Math.floor(i*1.28)
    box(cx-half,61+i,half*2+1,1,roof)
    box(cx-half,61+i,half,1,vermilion)
  }
  box(cx-15,71,31,2,deep);box(cx,53,1,9,deep);box(cx+1,53,9,4,vermilion)
  if (night) {
    for(let i=0;i<224;i++){
      const half=2+Math.floor(i*.108)
      box(cx-11-i,77-half,1,2*half,'rgba(255,213,114,'+(1-i/224)*.39+')')
    }
  }
  for(let x=295;x<512;x+=5) {
    const y=204-Math.round((x-300)*.06)+random(6)
    oval(x,y,13,8,green);oval(x-4,y-3,9,6,leaf)
  }
  const bank=[[0,263],[29,265],[58,279],[100,281],[136,293],[199,289],[240,276],[279,270],[324,242],[363,227],[433,219],[462,207],[512,190]]
  slope(bank,321,green)
  for(let i=1;i<bank.length;i++){
    let [x,y]=bank[i-1], [x1,y1]=bank[i]
    for (;x<x1;x+=3) {
      const h=y1-(y1-y)*(x1-x)/(x1-bank[i-1][0])
      const r=random(10)+6
      oval(x,h,r,r,leaf);oval(x-2,h-r*.5,Math.ceil(r*.8),Math.floor(r*.52),lime)
      oval(x+2,h+random(8)+5,r,8,green)
    }
  }
  for(let i=0;i<170;i++){
    const x=random(512), y=294+random(37)-Math.max(0,Math.floor((x-156)*.215))
    line(x,y,x+random(9)-4,y-random(15),i%2?leaf:lime)
    if (i%3===0) oval(x,y-9,2,2,i%2?glow:vermilion)
  }
  for (let i=0;i<10;i++)pine(7*i-4,294,54+random(44)-i*3)
  for (let i=0;i<9;i++)pine(465+8*i,284,45+random(35)+i*5)
  for(let i=0;i<94;i++){
    const x=random(530)-9, y=328+random(30)-Math.abs(230-x)*.19
    oval(x,y,15,12,deep)
    if (i%2===0) oval(x-4,y-10,10,4,green)
  }
}
