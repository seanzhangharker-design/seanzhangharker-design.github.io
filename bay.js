// All artwork is drawn on an integer grid. The distant shore is the baseline
// for the sky, the bridge, the reflection and the foreground sprites.
function drawBay(canvas, width, height) {
  const round = Math.round, min = Math.min, max = Math.max;
  const narrow = width / height < 1.13;
  const W = canvas.width = narrow ? max(224, round(width / height * 380)) : round(width / height * 300);
  const H = canvas.height = narrow ? round(W * height / width) : 300;
  const ctx = canvas.getContext("2d", { alpha:false });
  let seed = 4719;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const int = (a,b) => a + Math.floor(rand()*(b-a+1));
  const pick = list => list[int(0,list.length-1)];
  function box(x,y,w,h,c) {
    ctx.fillStyle=c;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  function dot(x,y,c) { box(x,y,1,1,c); }
  function line(x,y,a,b,c,t=1) {
    const n=max(Math.ceil(Math.abs(a-x)), Math.ceil(Math.abs(b-y)), 1);
    for(let i=0;i<=n;i++) box(x+(a-x)*i/n,y+(b-y)*i/n,t,t,c);
  }
  function disk(x,y,r,c,ry=r) {
    ry=round(ry);
    for(let i=-ry;i<=ry;i++) {
      const d=round(Math.sqrt(1-(i/(ry+.3))**2)*r);
      box(x-d,y+i,d*2+1,1,c);
    }
  }
  function poly(coords,c) {
    const ys=coords.map(p=>p[1]);
    for(let y=min(...ys);y<=max(...ys);y++) {
      const ends=[];
      coords.forEach(([x1,y1],i)=>{
        const [x2,y2]=coords[(i+1)%coords.length];
        if((y1<=y && y2>y)||(y2<=y && y1>y)) ends.push(round(x1+(x2-x1)*(y-y1)/(y2-y1)));
      });
      ends.sort((a,b)=>a-b);
      for(let j=1;j<ends.length;j+=2) box(ends[j-1],y,ends[j]-ends[j-1]+1,1,c);
    }
  }
  function wash(top,base,stops) {
    const g=ctx.createLinearGradient(0,top,0,base);
    for(const [p,c] of stops) g.addColorStop(p,c);
    box(0,top,W,base-top,g);
  }
  function glow(x,y,r,c) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c);
    g.addColorStop(1,c.slice(0,7)+'00');
    box(x-r,y-r,r*2+1,r*2+1,g);
  }
  const shore=round(H*(narrow ? .746:.686));
  const sx=round(W*(narrow ? .606:.682)), sy=narrow?shore-63:round(H*.406);
  const radius=narrow?24:33;
  const glints=[], stars=[], birds=[];
  wash(0,shore,[[0,'#f69998'],[.25,'#ffb39a'],[.55,'#ffcb9c'],[.76,'#ffd094'],[1,'#ff9c73']]);
  glow(W*.29,shore*.50,W*.5,'#ffe4b498');
  glow(sx,sy,152,'#ff985688');
  glow(sx,sy,110,'#ffdf67cc');
  glow(sx,sy,63,'#fff699b0');
  disk(sx,sy,radius+1,'#fff59788');
  disk(sx,sy,radius,'#fffbc0');

  // Cumulus banks with stepped edges and gold undersides.
  function cloud(x,y,len,ht,pal,flip=1) {
    const lobes=[];
    let i=0;
    while(i<len) {
      const f=i/len;
      const h=ht*(.30+.7*Math.sin(Math.PI*f)**.55)*(.47+rand()*.53);
      const r=round(max(3,h*(.74+rand()*.98)));
      const top=y-round(h*.48);
      lobes.push([round(x+i*flip),top,r,max(1,round(h*.60))]);
      i+=max(4,round(.93*r));
    }
    for(let layer=0;layer<3;layer++) {
      lobes.forEach(([cx,cy,rx,ry],j)=>{
        const v=layer===0?0:layer===1?.23:.58;
        disk(cx+flip*round(v*rx*.48),cy+round(v*ry),rx,ry>2?pal[layer]:pal[2],max(1,ry-round(v*ry*.66)));
        if(layer===2 && j%2===0) box(cx-rx-3,y+1,rx*2+8,1,pal[layer]);
      });
    }
    for(let j=0;j<max(3,len/6);j++) {
      const cx=x+int(0,len)*flip;
      box(cx-int(2,12),y+int(1,4),int(2,22),1,pick([pal[2],pal[2],pal[0]]));
    }
  }
  const rose=['#f18a8f','#ff9b88','#ffb589'];
  const peach=['#ffa282','#ffb483','#ffd493'];
  const cream=['#ffe4a4','#ffe9ad','#fff0b9'];
  const low=['#f9887d','#ff9c76','#ffb778'];
  const cY=narrow?sy-78:0;
  cloud(-35,round(H*.145),W*.2,11,rose);
  cloud(W+13,cY+58,W*.25,24,rose,-1);
  cloud(W+4,cY+76,W*.125,10,rose,-1);
  cloud(W*.461,cY+45,W*.099,6,rose);
  cloud(-12,shore-65,W*.092,10,peach);
  cloud(W+20,sy+8,W*.248,23,peach,-1);
  cloud(sx+26,sy+13,42,5,cream);
  cloud(sx-12,sy+24,44,4,cream,-1);
  if(!narrow)cloud(W*.49,sy+8,W*.094,7,peach);
  for(let i=0;i<16;i++) {
    const x=int(0,W), y=int(shore-33,shore-11);
    if(narrow || x>W*.49 || y>shore-20) cloud(x,y,int(22,72),int(3,11),low);
  }
  for(let i=0;i<29;i++){
    let x=int(0,W),y=int(6,sy+5);
    if(y<35 || (x<W*.51 && x>W*.06 && !narrow) || (Math.abs(x-sx)<radius+4 && Math.abs(y-sy)<radius+4)) continue;
    stars.push([x,y,rand()*6]);
    dot(x,y,'#fff2bd');
  }
  for(const [x,y,sz] of [[-59,-31,3],[-45,-36,2],[-39,-27,2],[33,-47,2],[42,-51,1]]) {
    birds.push([sx+x,sy+y,sz,rand()*6]);
  }

  // Hills behind the bay. Each ridge has a different silhouette.
  function ridge(points,c,noise) {
    let n=0, k=1;
    for(let x=0;x<W;x++){
      const p=x/W;
      if(p>points[k][0])k++;
      const [p1,h1]=points[k-1], [p2,h2]=points[k];
      n=n*.81+(rand()-.5)*noise;
      const h=round(h1+(h2-h1)*(p-p1)/(p2-p1)+n);
      box(x,shore-h,1,h+1,c);
    }
  }
  ridge([[0,36],[.065,29],[.11,32],[.206,18],[.275,24],[.36,14],[.43,24],[.46,23],[.48,28],[.545,22],[.61,24],[.68,15],[.745,18],[.81,8],[.94,27],[1,31]],'#ed8176',1.8);
  ridge([[0,26],[.125,16],[.25,19],[.325,11],[.446,21],[.525,11],[.584,16],[.63,9],[.70,11],[.78,4],[.92,17],[1,24]],'#c96975',1.2);
  const shade=['#984c70','#af5770','#883e66','#ae5065'];
  const light=['#ef826b','#f78e73','#da7369'];
  const win=['#ffc171','#f99c61','#ffe59c','#dc6e68'];
  function city(limit,depth) {
    for(let x=-2;x<limit;){
      const w=int(2,depth?7:5);
      const h=round(int(3,depth?11:7)+4*Math.cos((x/limit-.23)*5));
      const y=shore-h;
      box(x,y,w,h,depth?pick(shade):'#be5d6b');
      if(rand()<.63)box(x+w-1,y,1,h,pick(light));
      if(rand()<.42)box(x+1,y-2,w-2,2,'#ae566a');
      for(let j=2;j<h-1;j+=3)if(rand()>.4)box(x+int(0,w-2),y+j,int(1,2),1,pick(win));
      x+=w+int(0,2);
    }
  }
  city(.69*W,false);
  function tower(x,h,w,type) {
    x=round(x);
    const y=shore-h;
    const c=pick(shade);
    box(x,y,w,h,c);
    box(x+w-2,y,2,h,'#f48369');
    if(type==='point') {
      poly([[x-2,y+6],[x+round(w/2),y-19],[x+w+1,y+7]],c);
      line(x+round(w/2),y-19,x+w+1,y+6,'#ff996e');
      box(x+round(w/2),y-22,1,6,c);
    } else if(type==='round') {
      box(x+1,y-5,w-2,6,c);
      box(x+2,y-8,w-4,4,c);
      box(x+3,y-9,w-6,1,'#ff996e');
      box(x+w-3,y-6,1,6,'#ffad7a');
      box(x+1,y-3,w-3,1,'#e77c68');
    } else if(rand()<.47) {
      box(x+1,y-2,w-2,2,c);
      box(x+1,y-5,1,5,c);
    }
    for(let i=y+1;i<shore;i+=2) {
      if(rand()<.54)box(x+1,i,int(1,w-2),1,pick(['#ce6368','#b56372','#fe9971']));
    }
  }
  const hub=round(W*(narrow ? .195:.285));
  for(let j=-13;j<=13;j++) {
    const x=hub+j*5, h=round((1-Math.abs(j/17))*int(11,29));
    if(x<0 || x>W*.47)continue;
    tower(x,h,int(4,7));
  }
  tower(hub-24,20,7,'point');
  tower(hub+6,33,9,'round');
  city(.50*W,true);
  ridge([[0,15],[.04,13],[.15,4],[.31,3],[.38,5],[.48,2],[.52,6],[.59,3],[.67,0],[.82,0],[.92,6],[1,12]],'#844067',1);
  for(let i=0;i<W*.5;i++)dot(int(0,W*.57),shore-int(1,3),pick(win));

  // Golden Gate. Cable sag and the deck follow the same vanishing point.
  const near=round(W*(narrow ? .813:.843)), far=round(W*(narrow ? .407:.556));
  const topA=shore-(narrow?83:124),topB=shore-(narrow?48:70);
  const deckA=shore-(narrow?25:39),deckB=shore-(narrow?14:22);
  const deck=x=>round(deckB+(deckA-deckB)*(x-far)/(near-far));
  const start=round(far-(near-far)*.54);
  const steel='#853854', cable='#b3464a', orange='#e4503c', shine='#ff8850';
  function span(x1,y1,x2,y2,sag,t) {
    for(let x=x1;x<=min(W,x2);x++) {
      const u=(x-x1)/(x2-x1);
      let y=round(y1+u*(y2-y1)+sag*4*u*(1-u));
      if((x-x1)%t===0) box(x,y,1,max(0,deck(x)-y), '#b74046b8');
      box(x,y,1,t>5?2:1,cable);
    }
  }
  span(start,deck(start)-5,far,topB+3,7,3);
  span(far,topB+3,near,topA+4,narrow?30:47,narrow?4:5);
  span(near,topA+4,round(near+(near-far)*1.85),topA+4,narrow?57:81,7);
  for(let x=start;x<W;x++) {
    const y=deck(x),thick=x<far?2:x<near?3:4;
    box(x,y-1,1,thick+1,steel);
    dot(x,y-1,orange);
    if((x-start)%9===0)dot(x,y-2,'#ffde83');
    if(x<far-2 && (far-x)%16===0)box(x,y+1,2,shore-y,steel);
  }
  function support(x,top,w,depth) {
    const base=deck(x);
    const n=w>10?5:3, leg=w>10?4:2, left=x-Math.floor(w/2);
    const c=w>10?steel:'#a23f51';
    for(let j=0;j<=n;j++) {
      const y=round(top+4+(base-top-7)*j/n);
      box(left,y,w,leg,c);
      box(left,y,w,leg-1,orange);
      box(left+1,y+leg,w-2,1,c);
    }
    for(const pos of [left,left+w-leg]) {
      box(pos,top,leg,shore+depth-top,c);
      box(pos,top,leg-1,base-top,orange);
      box(pos,top,1,base-top,shine);
      box(pos-1,top+2,leg+1,2,orange);
      box(pos+1,top-2,1,2,c);
      dot(pos+1,top-2,'#ffde84');
      box(pos,base+2,1,shore-base-2,'#d75243');
    }
    box(left-1,base+4,w+2,leg,c);
    box(left-2,shore-3,w+4,4+depth,c);
  }
  support(far,topB,8,0);
  support(near,topA,narrow?12:16,0);
  ridge([[0,2],[.46,0],[.67,0],[.82,0],[.88,11],[.964,29],[1,32]],'#633461',1.75);

  // The sun paints a path across the bay, broken into moving flecks.
  wash(shore,H,[[0,'#ff9266'],[.24,'#f97e6c'],[.62,'#c5627a'],[1,'#663f76']]);
  for(let i=0;i<W*1.5;i++) {
    const x=int(-8,W), y=int(shore,H-1);
    box(x,y,int(1,17),1,pick(['#ffb07380','#ff975e80','#f2847177','#933e6e55','#a3456b55','#ffd99865']));
  }
  for(let i=0;i<700;i++) {
    const x=round(sx+(rand()+rand()+rand()-1.5)*(radius+9));
    const y=int(shore,H);
    if(rand()<(H-y)/(H-shore)+.08) {
      box(x,y,int(1,9),1,pick(['#ffb449','#ffdd68','#ffcb5c','#ffec8d']));
      if(rand()<.13)glints.push([x,y,rand()*6]);
    }
  }
  for(let i=0;i<W*.5;i++) {
    const x=int(0,W);
    if(Math.abs(x-sx)>45)box(x,shore+int(0,10),int(1,6),1,'#8e427977');
    if(i%4===0)glints.push([x,int(shore+2,H),rand()*6]);
  }
  function sail(x,y,s) {
    poly([[x-s,y],[x,y-s*2],[x,y]],'#fff1ac');
    poly([[x+2,y],[x+2,y-s*2+4],[x+s,y]],'#ffc478');
    box(x-s-2,y+1,2*s+5,1,'#824063');
    box(x-s,y+2,2*s,1,'#824063');
    box(x-s-3,y+4,2*s+4,1,'#ffbb6d');
    box(x-2,y+6,s+1,1,'#ffab75');
  }
  sail(round(.462*W),shore+24,6);
  if(!narrow)sail(round(.395*W),shore+14,3);

  // Closest shore. A break in the grasses keeps the reflection visible.
  const ink='#211d3a', deep='#33224c', plum='#56305d', berry='#83395a';
  const px=round(narrow?min(W*.74,W-63):min(.78*W,W-78));
  const ground=narrow?H-29:H-36;
  function slope(x) {
    if(x<px-47)return ground+round((px-47-x)*.46)+3;
    return ground+round(Math.cos(x*.08)*1.4);
  }
  function shrub(x,y,r,c,l) {
    for(let j=0;j<r*2;j++){
      const dx=int(-r,r);
      const dy=-round(Math.sqrt(r*r-dx*dx)*rand()*.87);
      disk(x+dx,y+dy,int(2,6),c,int(2,5));
      if(j%3===1)box(x+dx-1,y+dy-4,int(1,3),1,l);
    }
  }
  function grass(x,y,h,c) {
    const theta=int(-5,5);
    line(x,y,x+theta,y-h,c);
    if(h>7)line(x,y,x+theta-3,y-h+3,c);
    if(h>9)line(x,y,x+theta+3,y-h+5,c);
  }
  for(let j=0;j<5;j++) {
    shrub(W-1-j*7,ground-18+j*5,22,plum,berry);
    shrub(0+j*11,ground-6+j*7,23,plum,berry);
  }
  for(let x=0;x<W;x++) {
    const y=min(slope(x),ground+round(x*.39))+int(-1,1);
    if(y>H+14)continue;
    box(x,y,1,max(1,H-y),deep);
    box(x,y,1,int(2,5),plum);
    if(rand()>.18)box(x,y,1,int(1,2),pick([berry,'#b45155','#df7157']));
    if(x<px-44 || x>px+49) grass(x,y+1,int(1,10),pick([plum,deep,deep,berry]));
  }
  for(let j=0;j<10;j++) {
    shrub(j*10,ground+5+j*5,16,deep,berry);
    shrub(W-j*6,ground+j*5,18,deep,berry);
  }
  for(let i=0;i<180;i++) {
    const x=int(px-98,W),y=int(ground+3,H);
    if(y>slope(x)+2)box(x,y,int(1,8),1,pick([plum,ink,plum,berry]));
  }
  disk(px+5,ground+2,51,ink,5);
  disk(px+16,ground+5,43,ink,2);

  // The student sitting on the bluff. Local coordinates start at his hair.
  function student() {
    const X=px,Y=ground-70;
    const path=(color,...points)=>poly(points.map(([a,b])=>[X+a,Y+b]),color);
    const seg=(color,x,y,a,b,t)=>line(X+x,Y+y,X+a,Y+b,color,t);
    const rect=(color,x,y,w,h)=>box(X+x,Y+y,w,h,color);
    const rim='#ffb45b', orange='#ee754e', skin='#ed9560', shadow='#b44f52';
    const midnight='#252142', navy='#343364', blue='#495395', fold='#7277b2', lit='#c17f99';
    // Jeans, bent left knee and sneaker.
    path(ink,[-35,70],[-32,60],[-32,48],[-28,44],[-23,44],[-11,54],[12,61],[12,70],[-17,73],[-22,70],[-24,60],[-26,70]);
    path('#472d58',[-33,66],[-31,48],[-27,45],[-24,45],[-15,55],[-23,53],[-26,50],[-29,51],[-31,65]);
    seg(lit,-32,50,-28,45);rect(rim,-28,44,5,1);
    seg(berry,-28,54,-25,57);seg(berry,-22,62,-16,60);
    path(ink,[-42,72],[-41,69],[-35,66],[-32,62],[-25,64],[-25,71]);
    path(lit,[-41,70],[-36,68],[-32,64],[-29,65],[-32,67],[-29,68],[-34,70]);
    seg(rim,-41,69,-36,67);rect('#a55c78',-42,71,17,1);
    // Hooded sweatshirt and arms.
    path(ink,[-20,64],[-22,60],[-20,45],[-17,36],[-11,30],[9,31],[18,40],[21,55],[24,67],[22,71],[15,70],[13,68],[12,71],[-17,70]);
    path(navy,[-18,66],[-18,59],[-14,42],[-11,34],[10,34],[16,41],[16,51],[13,55],[13,64],[9,67]);
    path(blue,[-18,63],[-16,44],[-12,36],[10,39],[13,45],[10,55],[8,57],[-5,57],[-13,60],[-6,60],[-2,62],[-11,62]);
    path(navy,[-3,52],[10,44],[6,40],[-9,50],[-7,54]);
    path(blue,[-20,60],[-20,48],[-18,39],[-13,34],[-12,45],[-16,55],[-18,63]);
    path(fold,[-21,53],[-19,41],[-15,36],[-16,43],[-18,48]);
    seg(rim,-21,48,-19,39);seg(orange,-21,50,-21,58);
    seg(midnight,-15,46,-18,59);
    path(navy,[13,46],[16,41],[19,54],[21,63],[16,65]);
    seg(blue,16,51,17,57);seg(blue,20,61,16,63);
    path(midnight,[-18,68],[-17,64],[-9,65],[-14,67],[6,64],[14,62],[11,69]);
    seg(fold,-15,55,-11,53);seg(fold,-12,60,-7,59);
    // A loose hood drapes behind the neck.
    path(midnight,[-16,33],[-13,29],[8,28],[14,32],[11,42],[3,48],[-7,46],[-15,41]);
    path(blue,[-16,34],[-12,30],[9,29],[13,34],[10,40],[2,45],[-5,43],[-10,38],[-13,38]);
    path(fold,[-15,33],[-10,29],[7,29],[12,32],[-3,34],[-9,36],[-5,40],[-12,36]);
    seg(lit,-15,34,-12,30,2);seg(rim,-16,34,-13,30);
    seg(midnight,-6,35,4,33);seg(navy,-5,38,9,34,2);
    seg(navy,-4,42,6,39);
    // Cheek and tousled hair, warm on the side facing the sun.
    path(shadow,[-12,14],[5,18],[5,30],[-8,32],[-9,29],[-13,27],[-14,23],[-16,22]);
    path(skin,[-13,15],[-7,19],[-8,28],[-12,27],[-13,22],[-15,22]);
    seg(rim,-14,18,-15,22);seg(rim,-14,23,-12,27);
    path(ink,[-16,17],[-14,10],[-17,11],[-14,7],[-10,4],[-13,4],[-8,2],[-3,2],[2,0],[0,2],[9,2],[7,3],[12,5],[15,9],[16,15],[17,18],[15,17],[14,24],[12,22],[10,28],[7,26],[6,30],[2,28],[-3,29],[-6,26],[-10,25],[-11,18],[-13,15],[-14,19]);
    path('#46274a',[-15,12],[-12,7],[-6,4],[2,4],[8,6],[10,9],[4,7],[6,10],[0,8],[-5,11],[-4,8],[-10,12],[-10,9]);
    path('#733453',[-15,10],[-10,5],[-6,4],[-2,4],[-8,6],[-10,8],[-11,7]);
    seg(orange,-16,10,-11,5);seg(rim,-15,10,-14,8);rect(rim,-10,4,4,1);
    seg(orange,-7,3,-3,2);seg('#ad505c',-16,16,-15,13);
    seg('#733453',-12,16,-11,13);seg('#733453',-11,16,-9,14);
    rect(shadow,-10,20,3,4);rect(skin,-10,20,2,2);rect(orange,-9,19,2,1);
  }
  student();

  const dogX=px+35, dogY=ground-39;
  const fur={k:ink,p:'#8b4050',b:'#c35e46',t:'#ee8b45',g:'#ffb84f',l:'#ffdd85',w:'#fff1c0',s:'#f2ad80',r:'#d73b3e',h:'#ff6850',d:'#7c3044'};
  const pup=[
    '.......................',
    '.......kkkkkkkkk.......',
    '.....kkllllllllgkk.....',
    '....kllgggggggggggk....',
    '...klgggggggggggggtk...',
    '..kkggggggggggggggtkk..',
    '.kltkgggggggggggggkbbk.',
    '.kltpgggggggggggttktbk.',
    'klgtpgggggggggggttptbbk',
    'klgtpgggggggggttttptbbk',
    'klgtpgggggggttttttptbbk',
    'kltbplgggggtttttttpbbpk',
    'kltbplgggggttttttbpbbpk',
    'kgtbpwlgggttttttbbpbbpk',
    '.kppkwlgggtttttbbbkppk.',
    '..kkkwwgggtttbbbbpkkk..',
    '....kwwwwggtbbbbbbk....',
    '....khhwwwwsssssspk....',
    '....khrhhhhrrrrrrdk....',
    '....klrrrddddddddpk....',
    '...klwwllgggttttbbpk...',
    '...klwwlgggggttttbpk...',
    '..klwwlggggggttttbbpk..',
    '..klwlgggggggtttttbbk..',
    '..klwlggggggttttttbbpk.',
    '..klwlggggggttttttbbpk.',
    '..klwlggggggtttttttbbk.',
    '...kwlggggggtttttttbbk.',
    '...kwlggggggtttttttbbpk',
    '...kwlggggggtttttttbbpk',
    '...kwlgggggttttttttbbpk',
    '..klwlggggttttttttbbbpk',
    '..klwlggggttttttttbbbpk',
    '..kwwlgttttttttttbbbbpk',
    '..kwwlgtttttttttbbbbpk.',
    '.kwwslgtttttttbbbbbbpk.',
    'kwssslgtbbbbbbbbbbbpk..',
    'kssskkllsssssssssspk...',
    '.kkkkkkkkkkkkkkkkkk....'
  ];
  function sprite(data,x,y,key) {
    data.forEach((row,j)=>[...row].forEach((letter,i)=>{if(key[letter])dot(x+i,y+j,key[letter]);}));
  }
  sprite(pup,dogX-11,dogY+1,fur);
  sprite([
    '...........kkkk...',
    '.........kklwwsk..',
    '........kllwwwssk.',
    '.......klgggwwssk.',
    '.....kklgggttwssk.',
    '..kkklggggtttpsk..',
    '.klgggggggttbpk...',
    'klgggggtttbbpk....',
    'kgggttttbbppk.....',
    'kttbbbbpppkk......',
    '.kkkkkkkkk........'
  ],dogX+3,ground-10,fur);
  // Wildflowers and front grasses.
  for(let i=0;i<380;i++) {
    const x=int(0,W), y=int(ground-4,H+7);
    if(x>px-48 && x<px+54 && y<ground+16)continue;
    if(y<min(slope(x)+6,ground+x*.39+7))continue;
    grass(x,y,int(2,12),pick([deep,ink,ink,plum]));
    if(rand()<.25) {
      const tip=y-int(3,12);
      line(x,y,x+2,tip,ink);
      box(x+1,tip,3,2,pick(['#f9735c','#fa9054','#f86962','#af485c']));
      dot(x+2,tip,pick(['#ffd167','#ffbc5f','#fd9863']));
    }
  }
  for(let j=0;j<11;j++) {
    const x=int(1,W*.17), y=ground-int(0,16)+round(x*.35);
    const h=int(5,24);
    line(x,y+10,x+1,y-h,deep);
    line(x,y-2,x+5,y-10,deep,2);
    box(x,y-h-4,3,6,pick([berry,plum]));
    box(x+1,y-h-4,2,2,'#fd9260');
  }
  // Return grid positions for animation and the dog’s touch target.
  return { W,H,dogX,dogY,glints,stars,birds };
}

// Redraw only the small moving details over a cached landscape.
function mountBay(view, pet) {
  const layer=document.createElement('canvas');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let scene, ctx, timer, lastWidth=0, lastHeight=0;
  function frame() {
    clearTimeout(timer);
    const {birds,stars,glints}=scene;
    const t=reduced.matches?0:performance.now()/1000;
    ctx.drawImage(layer,0,0);
    ctx.fillStyle='#fff8bf';
    for(const [x,y,p] of stars) {
      if(Math.sin(t*1.4+p)>.85){
        ctx.fillRect(x-1,y,3,1);
        ctx.fillRect(x,y-2,1,5);
      }
    }
    for(const [x,y,p] of glints) {
      const f=Math.sin(p+1.9*t+x*.65);
      if(f>.70) ctx.fillRect(x,y,f>.94?4:2,1);
      if(f>.984 && x%3===0)ctx.fillRect(x+1,y-1,1,3);
    }
    ctx.fillStyle='#783652';
    for(const [x,y,n,p] of birds) {
      const u=x+Math.round(3*Math.sin(t*.38+p)),v=y+Math.round(Math.sin(t*.5+p));
      const tilt=Math.sin(p+t*2)>.57?-1:1;
      ctx.fillRect(u,v,1,1);
      for(let i=1;i<=n;i++) {
        const ly=v-Math.ceil(i/2)*tilt;
        ctx.fillRect(u-i,ly,1,1);
        ctx.fillRect(u+i,ly,1,1);
      }
    }
    if(!reduced.matches && !document.hidden && !document.querySelector('dialog[open]')) {
      timer=setTimeout(frame,125);
    }
  }
  function update() {
    const w=view.clientWidth, h=view.clientHeight;
    if(!w||!h||(w===lastWidth && h===lastHeight))return;
    lastWidth=w; lastHeight=h;
    scene=drawBay(layer,w,h);
    const {W,H,dogX,dogY}=scene;
    view.width=W; view.height=H;
    ctx=view.getContext('2d',{alpha:false});
    Object.assign(pet.style,{
      left:(dogX-14)*100/W+'%',top:(dogY-2)*100/H+'%',
      width:36*100/W+'%',height:44*100/H+'%'
    });
    frame();
  }
  update();
  new ResizeObserver(update).observe(view);
  reduced.addEventListener('change',frame);
  document.addEventListener('visibilitychange',frame);
  document.querySelector('dialog').addEventListener('close',frame);
}
