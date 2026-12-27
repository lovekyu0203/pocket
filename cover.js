// 打開 App 時的動畫首頁。只在啟動時出現一次。
function showCover(onStart, onCheck) {
const face=document.createElement('style');face.textContent="@font-face{font-family:Hand;src:url(data:font/woff2;base64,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) format('woff2')}";document.head.appendChild(face);


const c=document.createElement('canvas');c.width=780;c.height=1688;
const g=c.getContext('2d');
const W=390,H=844,GY=604,INK='#5f5149',TAU=Math.PI*2,DUR=13,KRAFT=9.1;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
g.lineCap=g.lineJoin='round';
function path(pts,close){g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);if(close)g.closePath()}
function shape(fill,w=2.5,stroke=INK){if(fill){g.fillStyle=fill;g.fill()}if(w){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}}
function circle(x,y,r,fill,w,stroke){g.beginPath();g.arc(x,y,r,0,TAU);shape(fill,w,stroke)}
function rrect(x,y,w,h,r,fill,lw,stroke){g.beginPath();g.roundRect(x,y,w,h,r);shape(fill,lw,stroke)}
/* 有外框的粗線條：手腳 */
function limb(pts,w,col){path(pts);g.strokeStyle=INK;g.lineWidth=w+4;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke()}

/* ---------- 背景 ---------- */
function sky(top,bot){const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,top);s.addColorStop(1,bot);g.fillStyle=s;g.fillRect(0,0,W,H)}
function cloud(x,y,k){g.beginPath();g.arc(x,y,18*k,Math.PI*.5,Math.PI*1.5);g.arc(x+24*k,y-12*k,22*k,Math.PI,TAU);g.arc(x+52*k,y,18*k,Math.PI*1.5,Math.PI*.5);g.closePath();shape('#fffdf9',2,'#b9ab9c')}
const LAND=[[0,300,58,1],[.85,262,44,2],[1.7,300,66,3],[2.55,250,40,4],[3.3,305,62,5],[4.2,272,50,6],[5.0,305,56,7],[5.75,248,38,8],[.4,190,46,9],[2.1,180,52,10],[3.9,175,44,11],[5.4,185,40,12]];
function globeScene(t){
  sky('#dcebf0','#f9f5ee');
  for(let i=0;i<4;i++)cloud(((i*137-t*22)%520+520)%520-80,110+rnd(i)*240,.7+rnd(i+9)*.5);
  const R=340,cx=195,cy=GY+R-2;
  circle(cx,cy,R,'#a9d3dc',3);
  g.save();g.beginPath();g.arc(cx,cy,R-2,0,TAU);g.clip();g.translate(cx,cy);g.rotate(-t*.42);
  for(const [a,d,r,s] of LAND){
    const x=Math.cos(a)*d,y=Math.sin(a)*d,pts=[];
    for(let i=0;i<9;i++){const q=i/9*TAU,k=r*(.6+rnd(s*20+i)*.75);pts.push([x+Math.cos(q)*k,y+Math.sin(q)*k])}
    g.beginPath();g.moveTo((pts[8][0]+pts[0][0])/2,(pts[8][1]+pts[0][1])/2);
    for(let i=0;i<9;i++){const p=pts[i],n=pts[(i+1)%9];g.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2)}
    g.closePath();shape('#eec7a0',2.5);
  }
  g.restore();circle(cx,cy,R,null,3);
}
function tree(x,base,k,crown,dot){
  g.save();g.translate(x,base);g.scale(k,k);
  path([[-9,4],[-5,-70],[-28,-112],[-20,-114],[0,-86],[6,-124],[13,-122],[7,-78],[30,-104],[35,-98],[8,-60],[10,4]],true);shape('#a98467',2.5);
  const b=[[-42,-128,30],[-8,-160,38],[34,-140,32],[44,-108,24],[-30,-100,24],[4,-122,34]];
  for(const [bx,by,r] of b)circle(bx,by,r+2,INK,0);
  for(const [bx,by,r] of b)circle(bx,by,r,crown,0);
  for(let i=0;i<14;i++)circle(-52+rnd(i)*104,-180+rnd(i+30)*88,2.6,dot,0);
  g.restore();
}
function sakura(x,y,r,rot){g.save();g.translate(x,y);g.rotate(rot);
  g.beginPath();g.moveTo(0,r);g.bezierCurveTo(-r*1.2,r*.1,-r*.7,-r,-r*.18,-r*.75);g.lineTo(0,-r*.45);g.lineTo(r*.18,-r*.75);g.bezierCurveTo(r*.7,-r,r*1.2,r*.1,0,r);shape('#f6b8c6',1.2,'#c9788c');g.restore()}
const LEAF=[[0,-10],[2,-4],[6,-6],[5,-1],[10,0],[5,3],[7,7],[1,5],[0,11],[-1,5],[-7,7],[-5,3],[-10,0],[-5,-1],[-6,-6],[-2,-4]];
function maple(x,y,r,rot,col){g.save();g.translate(x,y);g.rotate(rot);g.scale(r/10,r/10);path(LEAF,true);shape(col,1.2,'#8c3f24');g.restore()}
function forest(t,autumn){
  sky(autumn?'#f8e3c4':'#fbe4e6','#f9f5ee');
  const row=(speed,base,k,gap,cols,dot,off)=>{for(let i=-1;i<6;i++){const x=i*gap-((t*speed+off)%gap),n=i+Math.floor((t*speed+off)/gap);tree(x,base,k*(.9+rnd(n+50)*.2),cols[((n%cols.length)+cols.length)%cols.length],dot)}};
  const far=autumn?['#eec08a','#e9a878','#f0cf93']:['#f8d3da','#f5dfe3','#f3c9d4'];
  const near=autumn?['#d9623b','#e58f3a','#c4472f']:['#f4b6c6','#f8c9d4','#efa3b8'];
  row(20,GY-20,.9,92,far,autumn?'#f6dcae':'#fdeef1',40);
  g.globalAlpha=1;row(55,GY+2,1.35,190,near,autumn?'#f4bd62':'#fde3e9',0);
  g.fillStyle=autumn?'#e8c48f':'#e9d9c4';g.fillRect(0,GY,W,H-GY);
  path([[0,GY],[W,GY]]);shape(null,3);
  for(let i=0;i<60;i++){const x=((rnd(i)*460-t*90)%460+460)%460-30,y=GY+14+rnd(i+80)*210;
    autumn?maple(x,y,5,rnd(i)*TAU,['#d9623b','#e58f3a','#c4472f'][i%3]):sakura(x,y,4,rnd(i)*TAU)}
}
function falling(t,autumn){
  for(let i=0;i<46;i++){
    const v=70+rnd(i+3)*80,y=((rnd(i+1)*900+t*v)%900)-30,x=((rnd(i+2)*470+Math.sin(t*2.2+i)*18-t*26)%470+470)%470-40,rot=t*(1+rnd(i)*2)+i;
    autumn?maple(x,y,7+rnd(i+4)*5,rot,['#d9623b','#e58f3a','#c4472f'][i%3]):sakura(x,y,5+rnd(i+4)*4,rot);
  }
}

/* ---------- 小人 ---------- */
const SKIN='#fbe0c6',HAIR='#5a4033',M={shirt:'#3f5f8a',pant:'#6d6a75'},F={shirt:'#e79a83',pant:'#f3d7a7'};
function leg(hx,hy,ph,col,len){
  const swing=Math.sin(ph)*.5,lift=Math.max(0,Math.cos(ph))*.75;
  const kx=hx+Math.sin(swing)*len,ky=hy+Math.cos(swing)*len,a=swing-lift;
  const fx=kx+Math.sin(a)*len,fy=ky+Math.cos(a)*len;
  limb([[hx,hy],[kx,ky],[fx,fy]],11,col);
  g.beginPath();g.ellipse(fx+5,fy+2,9,5,0,0,TAU);shape(INK,0);
}
function arm(sx,sy,hx,hy,col){const ex=(sx+hx)/2,ey=(sy+hy)/2+5;limb([[sx,sy],[ex,ey],[hx,hy]],8,col);circle(hx,hy,6,SKIN,2)}
function bow(x,y,rot){g.save();g.translate(x,y);g.rotate(rot);
  for(const k of[-1,1]){g.beginPath();g.moveTo(0,0);g.bezierCurveTo(k*8,-13,k*19,-10,k*17,0);g.bezierCurveTo(k*19,10,k*8,9,0,0);g.closePath();shape('#d62f20',2)}
  circle(0,0,4.5,'#d62f20',2);g.restore()}
function sideWalk(t){
  const ph=t*TAU*1.45;
  const who=[{x:138,s:M,len:34,p:0},{x:252,s:F,len:32,p:.5}];
  const sw=Math.sin(ph)*18;
  const curve=clamp((2.35-t)/.35),ground=x=>GY+(GY+338-Math.sqrt(340*340-(x-195)*(x-195))-GY)*curve;
  const stand=(w,ph)=>Math.min(...[[3,0],[-3,Math.PI]].map(([off,add])=>{const q=ph+w.p+add,swing=Math.sin(q)*.5,a=swing-Math.max(0,Math.cos(q))*.75;
    const fx=w.x+off+(Math.sin(swing)+Math.sin(a))*w.len+5,dy=(Math.cos(swing)+Math.cos(a))*w.len+7;return ground(fx)-dy}));
  // 前後一小段時間平均，換腳時身體不會頓一下
  const HIP=who.map(w=>{let sum=0,n=0;for(let i=-8;i<=8;i++){const k=9-Math.abs(i);sum+=stand(w,ph+i*.14)*k;n+=k}return sum/n});
  const BOB=who.map((w,i)=>HIP[i]-(GY-w.len*2-4)),bob=BOB[1];
  const join=[197,GY-92+(BOB[0]+BOB[1])/2-Math.abs(sw)*.25];
  { const hx=who[1].x+4,hy=GY-who[1].len*2-4+bob-84,px=hx-20,py=hy-18;
    g.save();g.translate(px,py);g.rotate(Math.sin(t*TAU*1.45)*.2);g.translate(-px,-py);
    g.beginPath();g.moveTo(hx-16,hy-24);g.bezierCurveTo(hx-44,hy-36,hx-56,hy-8,hx-48,hy+20);
    g.quadraticCurveTo(hx-46,hy+38,hx-54,hy+48);g.bezierCurveTo(hx-30,hy+46,hx-24,hy+18,hx-20,hy-8);g.closePath();shape(HAIR);g.restore();
  }
  // 後面那隻手、後腳
  who.forEach((w,i)=>{const hip=HIP[i],sy=hip-48;
    if(i===0)arm(w.x,sy,w.x-24-sw,hip-4-Math.abs(sw)*.3,w.s.shirt);
    leg(w.x-3,hip,ph+w.p+Math.PI,w.s.pant,w.len)});
  who.forEach((w,i)=>{
    const hip=HIP[i],sy=hip-48,hx=w.x+4,hy=sy-36;
    leg(w.x+3,hip,ph+w.p,w.s.pant,w.len);
    g.beginPath();
    if(i===0)g.roundRect(w.x-16,sy-10,32,62,[14,14,8,8]);else{g.moveTo(w.x-10,sy-9);g.quadraticCurveTo(w.x+16,sy-16,w.x+14,sy+14);g.lineTo(w.x+23,hip+14);g.lineTo(w.x-23,hip+14);g.lineTo(w.x-14,sy+14);g.closePath()}
    shape(w.s.shirt);
    circle(hx,hy,27,SKIN);
    g.beginPath();
    if(i===0){g.arc(hx,hy,28,Math.PI*.86,Math.PI*1.86);g.quadraticCurveTo(hx+2,hy-6,hx-12,hy-4);g.quadraticCurveTo(hx-18,hy+12,hx-24,hy+13)}
    else{g.arc(hx,hy,29,Math.PI*.8,Math.PI*1.83);g.quadraticCurveTo(hx+4,hy-8,hx-6,hy+2);g.quadraticCurveTo(hx-10,hy+16,hx-22,hy+17)}
    g.closePath();shape(HAIR);
    circle(hx+14,hy,3,INK,0);
    g.beginPath();g.arc(hx+16,hy+9,6,.3,1.9);shape(null,2);
    circle(hx+7,hy+9,4,'#f3a99a',0);
    if(i===1)bow(hx-23,hy-19,-.75);
  });
  // 牽著的手與外側手畫在最前面
  who.forEach((w,i)=>{const hip=HIP[i],sy=hip-48;
    arm(w.x,sy+2,join[0]+(i?5:-5),join[1],w.s.shirt);
    if(i===1)arm(w.x+4,sy,w.x+26+sw,hip-6-Math.abs(sw)*.3,w.s.shirt)});
}
/* 掉落圖標：[掉落開始時間, 左右, 疊第幾個, 圖示] */
const T0=6.55,DROPS=[0,1,2,3,4,5].map(i=>({at:T0+i*.32,side:i<3?0:1,n:i%3,icon:i}));
const HANDX=[64,326],HANDY=GY-112,SIZE=60;
const fallTime=.34;
function front(t){
  const who=[{x:154,s:M,len:34},{x:236,s:F,len:32}];
  who.forEach((w,i)=>{
    const out=i?1:-1,hip=GY-w.len*2-4,sy=hip-48,hy=sy-36;
    // 被砸到時手微微下沉
    let dip=0;for(const d of DROPS)if(d.side===i){const u=t-d.at-fallTime;if(u>0&&u<.3)dip=Math.max(dip,Math.sin(u/.3*Math.PI)*5)}
    for(const k of[-1,1]){limb([[w.x+k*9,hip],[w.x+k*11,GY-6]],11,w.s.pant);g.beginPath();g.ellipse(w.x+k*13,GY-3,9,5,0,0,TAU);shape(INK,0)}
    if(i===1){const px=w.x+20,py=hy-22;g.save();g.translate(px,py);g.rotate(Math.sin(t*4)*.09);g.translate(-px,-py);
      g.beginPath();g.moveTo(w.x+14,hy-26);g.bezierCurveTo(w.x+44,hy-36,w.x+58,hy-4,w.x+48,hy+24);
      g.quadraticCurveTo(w.x+46,hy+40,w.x+54,hy+48);g.bezierCurveTo(w.x+30,hy+48,w.x+30,hy+20,w.x+24,hy-8);g.closePath();shape(HAIR);g.restore()}
    g.beginPath();
    if(i===0)g.roundRect(w.x-21,sy-11,42,64,[15,15,8,8]);else{g.moveTo(w.x-13,sy-10);g.lineTo(w.x+13,sy-10);g.lineTo(w.x+27,hip+15);g.lineTo(w.x-27,hip+15);g.closePath()}
    shape(w.s.shirt);
    arm(w.x-out*16,sy+4,195-out*3,hip-6,w.s.shirt);
    arm(w.x+out*16,sy+2,HANDX[i]-out*2,HANDY+8+dip,w.s.shirt);
    circle(w.x,hy,28,SKIN);
    g.beginPath();g.arc(w.x,hy,29,Math.PI*1.02,Math.PI*1.98);
    g.quadraticCurveTo(w.x+8,hy-4,w.x-(i?2:10),hy-14);g.quadraticCurveTo(w.x-18,hy-2,w.x-29,hy-2);g.closePath();shape(HAIR);
    for(const k of[-1,1]){const happy=t>T0+2;
      if(happy){g.beginPath();g.arc(w.x+k*10,hy+4,4,Math.PI*1.1,Math.PI*1.9);shape(null,2.5)}else circle(w.x+k*10,hy+2,3,INK,0);
      circle(w.x+k*17,hy+11,4.5,'#f3a99a',0)}
    g.beginPath();g.arc(w.x,hy+9,6,.35,2.8);shape(null,2);
    if(i===1)bow(w.x+22,hy-24,.6);
    // 掌心
    g.beginPath();g.moveTo(HANDX[i]-14,HANDY+4+dip);g.quadraticCurveTo(HANDX[i],HANDY+14+dip,HANDX[i]+14,HANDY+4+dip);shape(null,7,INK);shape(null,3.5,SKIN);
  });
}
/* 簡筆圖示，畫在以 (0,0) 為中心的 40×40 內 */
const ICONS=[
 ()=>{g.beginPath();g.moveTo(-17,-1);g.quadraticCurveTo(-15,16,0,17);g.quadraticCurveTo(15,16,17,-1);g.closePath();shape('#e79a83');
   for(const x of[-9,-2,5]){g.beginPath();g.moveTo(x,-6);g.bezierCurveTo(x-4,-9,x+4,-12,x,-16);shape(null,2)}
   path([[-2,-1],[16,-17]]);shape(null,2.5);path([[4,-1],[19,-13]]);shape(null,2.5)},
 ()=>{path([[-13,-7],[13,-7],[16,17],[-16,17]],true);shape('#eec7a0');g.beginPath();g.arc(0,-7,8,Math.PI,TAU);shape(null,2.5);circle(-8,-1,1.6,INK,0);circle(8,-1,1.6,INK,0)},
 ()=>{g.beginPath();g.moveTo(-19,-15);g.quadraticCurveTo(0,-9,19,-15);g.lineTo(18,-9);g.quadraticCurveTo(0,-4,-18,-9);g.closePath();shape('#d9623b');
   rrect(-15,-2,30,5,1,'#d9623b',2);rrect(-12,-7,6,25,1,'#d9623b',2);rrect(6,-7,6,25,1,'#d9623b',2)},
 ()=>{rrect(-14,-14,28,31,3,'#a9d3dc',2.5);for(const y of[-9,0])for(const x of[-9,3])rrect(x,y,6,5,1,'#fffdf9',1.5);rrect(-4,8,8,9,1,'#fffdf9',2);path([[-18,17],[18,17]]);shape(null,2.5);path([[-6,-18],[6,-18]]);shape(null,3)},
 ()=>{path([[-18,-13],[-11,-13],[-6,7],[12,7],[17,-7],[-10,-7]]);shape(null,2.5);path([[-9,-7],[17,-7],[12,7],[-6,7]],true);shape('#eec7a0');circle(-4,14,3.5,INK,0);circle(10,14,3.5,INK,0)},
 ()=>{g.save();g.rotate(Math.PI/4);g.beginPath();g.moveTo(0,-19);g.quadraticCurveTo(5,-17,4,-6);g.lineTo(19,4);g.lineTo(19,8);g.lineTo(4,4);g.lineTo(3,12);g.lineTo(9,16);g.lineTo(9,19);g.lineTo(0,17);g.lineTo(-9,19);g.lineTo(-9,16);g.lineTo(-3,12);g.lineTo(-4,4);g.lineTo(-19,8);g.lineTo(-19,4);g.lineTo(-4,-6);g.quadraticCurveTo(-5,-17,0,-19);shape('#a9d3dc',2);g.restore()}
];
function drops(t){
  for(const d of DROPS){
    const u=t-d.at;if(u<0)continue;
    const land=HANDY-1-SIZE/2-d.n*(SIZE-2);let y,sq=0;
    if(u<fallTime)y=mix(-50,land,(u/fallTime)**2);
    else{const v=u-fallTime;y=land-(v<.42?Math.abs(Math.sin(v/.42*TAU))*14*(1-v/.42):0);sq=v<.12?Math.sin(v/.12*Math.PI)*.1:0;
      // 後面的疊上來時，下面的跟著顫一下
      for(const e of DROPS)if(e.side===d.side&&e.n>d.n){const w=t-e.at-fallTime;if(w>0&&w<.22)y+=Math.sin(w/.22*Math.PI)*4}}
    g.save();g.translate(HANDX[d.side],y+SIZE*sq/2);g.scale(1+sq,1-sq);
    rrect(-SIZE/2,-SIZE/2,SIZE,SIZE,17,'#fffdf9',2.5,'#74675f');ICONS[d.icon]();g.restore();
  }
}
/* 牛皮紙：底色加紙纖維，只畫一次 */
const paper=document.createElement('canvas');paper.width=W*2;paper.height=H*2;
{const p=paper.getContext('2d');p.scale(2,2);p.fillStyle='#c9a678';p.fillRect(0,0,W,H);
  for(let i=0;i<9000;i++){const x=rnd(i)*W,y=rnd(i+10000)*H,a=rnd(i+20000)*TAU,l=1+rnd(i+30000)*5;
    p.strokeStyle=rnd(i+40000)<.55?'rgba(110,78,48,.22)':'rgba(255,238,205,.28)';p.lineWidth=.6+rnd(i+50000)*.6;p.beginPath();p.moveTo(x,y);p.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);p.stroke()}
  const v=p.createRadialGradient(W/2,H/2,150,W/2,H/2,520);v.addColorStop(0,'rgba(120,85,50,0)');v.addColorStop(1,'rgba(120,85,50,.28)');p.fillStyle=v;p.fillRect(0,0,W,H)}
/* 一個字母一個字母由左到右出現；位置照整行寬度先算好，字才不會左右移動 */
function typed(text,y,size,start,step,t){
  g.font=`${size}px Hand, cursive`;g.textBaseline='alphabetic';g.textAlign='left';
  const x0=(W-g.measureText(text).width)/2;
  for(let i=0;i<text.length;i++){
    const k=clamp((t-start-i*step)/.22);if(!k)continue;
    g.save();g.globalAlpha=k;g.fillStyle='#4a3326';g.fillText(text[i],x0+g.measureText(text.slice(0,i)).width,y+(1-k)*8);g.restore();
  }
}
/* 首頁按鍵：一開始就在最上層，不用等動畫播完 */
const BTN=[{t:'START!',x:52,fill:'#e89a84'},{t:'CHECK!',x:210,fill:'#a9d3df'}];
function buttons(){
  for(const b of BTN){g.save();g.translate(b.x+64,716);g.rotate(b.x<150?-.022:.022);
    g.fillStyle='rgba(75,55,40,.22)';g.beginPath();g.roundRect(-64,-49,128,108,26);g.fill();
    g.fillStyle=b.fill;g.strokeStyle='#74675f';g.lineWidth=3;g.beginPath();g.roundRect(-64,-54,128,108,26);g.fill();g.stroke();
    g.fillStyle='#4a3326';g.font='29px Hand, cursive';g.textAlign='center';g.textBaseline='middle';g.fillText(b.t,0,2);g.restore()}
}
function scene(n,t){if(n===0)globeScene(t);else forest(t,n===2)}
const buf=document.createElement('canvas');buf.width=c.width;buf.height=c.height;
function draw(t){
  g.setTransform(2,0,0,2,0,0);g.lineCap=g.lineJoin='round';
  const n=t<2?0:t<4?1:2;scene(n,t);
  // 換景：前一個場景淡出 0.35 秒
  const since=t-n*2;
  if(n>0&&since<.35){
    const now=buf.getContext('2d');now.setTransform(1,0,0,1,0,0);now.drawImage(c,0,0);
    scene(n-1,t);g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=clamp(since/.35);g.drawImage(buf,0,0);g.restore();
  }
  const kraft=clamp((t-6)/.36); /* 轉身時同步換成牛皮紙 */
  if(kraft){g.save();g.globalAlpha=kraft;g.drawImage(paper,0,0,W,H);g.globalAlpha=kraft*.18;g.fillStyle='#4a3326';g.beginPath();g.ellipse(195,GY+2,110,9,0,0,TAU);g.fill();g.restore()}
  const turn=clamp((t-6)/.36);
  g.save();
  if(turn>0&&turn<1){const s=Math.max(.08,Math.abs(1-turn*2));g.translate(195,0);g.scale(s,1);g.translate(-195,0)}
  turn<.5?sideWalk(t):front(t);
  g.restore();
  if(n===1)falling(t,false);
  if(n===2){g.save();g.globalAlpha=(1-.55*clamp((t-6)/1))*(1-kraft);falling(t,true);g.restore()}
  drops(t);
  typed("H&I's",178,72,9.0,.16,t);
  typed('Experience Plan',236,42,10.0,.1,t);
  buttons();
}

const box=document.createElement('div');box.id='cover';
const stage=document.createElement('div');stage.className='stage';stage.appendChild(c);
BTN.forEach((b,i)=>{const e=document.createElement('button');e.id=i?'coverCheck':'coverStart';e.setAttribute('aria-label',b.t);
  e.style.cssText=`left:${b.x/W*100}%;top:${(716-54)/H*100}%;width:${128/W*100}%;height:${108/H*100}%`;
  e.onclick=()=>{live=false;removeEventListener('resize',fit);box.remove();(i?onCheck:onStart)()};stage.appendChild(e)});
box.appendChild(stage);document.body.appendChild(box);
// 盡量鋪滿螢幕，但文字、圖標和按鍵一定要看得到
function fit(){const vw=box.clientWidth,vh=box.clientHeight,k=Math.min(Math.max(vw/W,vh/H),vw/340,vh/670);
  stage.style.width=W*k+'px';stage.style.height=H*k+'px';stage.style.left=(vw-W*k)/2+'px';
  stage.style.top=(H*k<=vh?(vh-H*k)/2:Math.max(vh-H*k,Math.min(0,vh/2-450*k)))+'px'}
addEventListener('resize',fit);fit();
let live=true,t0;draw(0);
document.fonts.load('40px Hand').catch(()=>{}).then(()=>requestAnimationFrame(function f(now){
  if(!live)return;t0??=now;const t=Math.min(DUR,(now-t0)/1000);draw(t);
  box.style.background=t<6?'#f9f5ee':'#bd9a6c';if(t<DUR)requestAnimationFrame(f)}));
}
