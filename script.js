// Mogxel — editor logic
const $=s=>document.querySelector(s);
const PAL=['#000000','#222034','#45283c','#663931','#8f563b','#df7126','#d9a066','#eec39a','#fbf236','#99e550','#6abe30','#37946e','#4b692f','#524b24','#323c39','#3f3f74','#306082','#5b6ee1','#639bff','#5fcde4','#cbdbfc','#ffffff','#9badb7','#847e87','#696a6a','#595652','#76428a','#ac3232','#d95763','#d77bba','#8f974a','#8a6f30'];
let W=32,H=32,frames=[],cur=0,tool='pen',color='#2b2b2b',grid=true,zoom=16,undoS=[],redoS=[];
const cv=$('#cv'),cx=cv.getContext('2d');
const blank=()=>new Array(W*H).fill('');
function save(){try{localStorage.setItem('pf',JSON.stringify({W,H,frames,cur}))}catch(e){}}
function load(){try{const d=JSON.parse(localStorage.getItem('pf'));if(d&&d.frames&&d.frames.length){({W,H,frames,cur}=d);return}}catch(e){}frames=[blank()]}
function push(){undoS.push({f:frames.map(a=>a.slice()),cur});if(undoS.length>60)undoS.shift();redoS=[]}
function restore(s){frames=s.f;cur=Math.min(s.cur,frames.length-1);render();renderFrames()}
function paintFrame(ctx,f,s,alpha){ctx.globalAlpha=alpha;for(let i=0;i<f.length;i++)if(f[i]){ctx.fillStyle=f[i];ctx.fillRect((i%W)*s,Math.floor(i/W)*s,s,s)}ctx.globalAlpha=1}
let preview=null;
function render(){cv.width=W*zoom;cv.height=H*zoom;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){cx.fillStyle=(x+y)%2?'#c9c9c9':'#ececec';cx.fillRect(x*zoom,y*zoom,zoom,zoom)}
 if($('#onion').checked&&cur>0)paintFrame(cx,frames[cur-1],zoom,.3);
 paintFrame(cx,frames[cur],zoom,1);
 if(preview)paintFrame(cx,preview,zoom,1);
 if(grid&&zoom>=6){cx.strokeStyle='rgba(0,0,0,.12)';cx.lineWidth=1;cx.beginPath();for(let x=0;x<=W;x++){cx.moveTo(x*zoom+.5,0);cx.lineTo(x*zoom+.5,H*zoom)}for(let y=0;y<=H;y++){cx.moveTo(0,y*zoom+.5);cx.lineTo(W*zoom,y*zoom+.5)}cx.stroke()}
 $('#info').textContent=`${W}×${H} px · frame ${cur+1} of ${frames.length}`}
function thumb(f){const c=document.createElement('canvas');c.width=W;c.height=H;paintFrame(c.getContext('2d'),f,1,1);return c}
function renderFrames(){const box=$('#frames');box.textContent='';frames.forEach((f,i)=>{const c=thumb(f);if(i===cur)c.className='sel';c.title='Frame '+(i+1);c.onclick=()=>{cur=i;render();renderFrames()};box.appendChild(c)});save()}
function setPx(f,x,y,v){const r=+$('#size').value,o=Math.floor((r-1)/2);const put=(px)=>{for(let dy=0;dy<r;dy++)for(let dx=0;dx<r;dx++){const X=px-o+dx,Y=y-o+dy;if(X>=0&&Y>=0&&X<W&&Y<H)f[Y*W+X]=v}};put(x);if($('#mirror').checked)put(W-1-x)}
function linePts(x0,y0,x1,y1){const p=[],dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){p.push([x0,y0]);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}return p}
function fill(f,x,y,v){const t=f[y*W+x];if(t===v)return;const st=[[x,y]];while(st.length){const[a,b]=st.pop();if(a<0||b<0||a>=W||b>=H||f[b*W+a]!==t)continue;f[b*W+a]=v;st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}}
function pos(e){const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left)/r.width*W),Math.floor((e.clientY-r.top)/r.height*H)]}
let down=false,last=null,start=null,erasing=false;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const[x,y]=pos(e);erasing=e.button===2;const t=erasing?'erase':tool,f=frames[cur];
 if(t==='pick'){const c=f[y*W+x];if(c)setColor(c);return}
 push();down=true;start=[x,y];last=[x,y];
 if(t==='fill'){fill(f,x,y,color);down=false;render();renderFrames();return}
 if(t==='pen'||t==='erase'){setPx(f,x,y,t==='erase'?'':color);render()}});
cv.addEventListener('pointermove',e=>{if(!down)return;const[x,y]=pos(e),t=erasing?'erase':tool,f=frames[cur];
 if(t==='pen'||t==='erase'){linePts(last[0],last[1],x,y).forEach(([a,b])=>setPx(f,a,b,t==='erase'?'':color));last=[x,y];render()}
 else{preview=blank();shape(preview,t,start,[x,y]);render()}});
function shape(f,t,[a,b],[c,d]){if(t==='line')linePts(a,b,c,d).forEach(([x,y])=>setPx(f,x,y,color));else{const x0=Math.min(a,c),x1=Math.max(a,c),y0=Math.min(b,d),y1=Math.max(b,d);for(let x=x0;x<=x1;x++){setPx(f,x,y0,color);setPx(f,x,y1,color)}for(let y=y0;y<=y1;y++){setPx(f,x0,y,color);setPx(f,x1,y,color)}}}
cv.addEventListener('pointerup',e=>{if(!down)return;down=false;const t=erasing?'erase':tool;if(t==='line'||t==='rect'){shape(frames[cur],t,start,pos(e));preview=null}render();renderFrames()});
function setTool(t){tool=t;document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t))}
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
function setColor(c){color=c;$('#col').value=c;$('#hex').textContent=c.toUpperCase();document.querySelectorAll('.pal i').forEach(i=>i.classList.toggle('sel',i.dataset.c===c))}
PAL.forEach(c=>{const i=document.createElement('i');i.style.background=c;i.dataset.c=c;i.title=c;i.onclick=()=>setColor(c);$('#pal').appendChild(i)});
$('#col').oninput=e=>setColor(e.target.value);
let mine=[];try{mine=JSON.parse(localStorage.getItem('pf-colors'))||[]}catch(e){}
function drawMine(){const b=$('#mine');b.textContent='';mine.forEach(c=>{const i=document.createElement('i');i.style.background=c;i.dataset.c=c;i.title=c.toUpperCase();i.onclick=()=>setColor(c);i.oncontextmenu=e=>{e.preventDefault();mine=mine.filter(x=>x!==c);keepMine()};b.appendChild(i)});setColor(color)}
function keepMine(){try{localStorage.setItem('pf-colors',JSON.stringify(mine))}catch(e){}drawMine()}
function addMine(c){c=c.toLowerCase();if(PAL.includes(c))return;mine=[c,...mine.filter(x=>x!==c)].slice(0,36);keepMine()}
$('#col').onchange=e=>addMine(e.target.value);
$('#keep').onclick=()=>addMine(color);
$('#undo').onclick=()=>{if(!undoS.length)return;redoS.push({f:frames.map(a=>a.slice()),cur});restore(undoS.pop())};
$('#redo').onclick=()=>{if(!redoS.length)return;undoS.push({f:frames.map(a=>a.slice()),cur});restore(redoS.pop())};
$('#gridBtn').onclick=e=>{grid=!grid;e.target.classList.toggle('on',grid);render()};
$('#zoom').oninput=e=>{zoom=+e.target.value;render()};
$('#onion').onchange=render;
$('#newBtn').onclick=()=>{const w=Math.max(1,Math.min(256,+$('#w').value||32)),h=Math.max(1,Math.min(256,+$('#h').value||32));
 const box=$('#newBtn');if(box.dataset.ok!=='1'){box.textContent='Click again to clear';box.dataset.ok='1';setTimeout(()=>{box.textContent='New canvas';box.dataset.ok=''},2500);return}
 box.textContent='New canvas';box.dataset.ok='';W=w;H=h;frames=[blank()];cur=0;undoS=[];redoS=[];fitZoom();render();renderFrames()};
$('#addF').onclick=()=>{push();frames.splice(cur+1,0,blank());cur++;render();renderFrames()};
$('#dupF').onclick=()=>{push();frames.splice(cur+1,0,frames[cur].slice());cur++;render();renderFrames()};
$('#delF').onclick=()=>{if(frames.length<2)return;push();frames.splice(cur,1);cur=Math.max(0,cur-1);render();renderFrames()};
let playing=true,pi=0;$('#play').onclick=e=>{playing=!playing;e.target.textContent=playing?'Pause':'Play';e.target.classList.toggle('on',playing)};
const pv=$('#prev');(function tick(){if(playing&&frames.length){pi=(pi+1)%frames.length;pv.width=W;pv.height=H;const p=pv.getContext('2d');p.clearRect(0,0,W,H);paintFrame(p,frames[pi],1,1)}setTimeout(tick,1000/Math.max(1,+$('#fps').value||8))})();
function toCanvas(list,s){const c=document.createElement('canvas');c.width=W*s*list.length;c.height=H*s;const g=c.getContext('2d');list.forEach((f,i)=>{g.save();g.translate(i*W*s,0);paintFrame(g,f,s,1);g.restore()});return c}
let dl=null;(async()=>{try{dl=await window.claude?.use?.('downloads')}catch(e){}})();
async function saveFile(name,data){if(dl)return dl.save({filename:name,data});const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function exportC(c,name){c.toBlob(async b=>{try{await saveFile(name,b)}catch(e){$('#info').textContent='Export was not saved.'}},'image/png')}
$('#png').onclick=()=>exportC(toCanvas([frames[cur]],+$('#scale').value),`sprite-${W}x${H}.png`);
$('#sheet').onclick=()=>exportC(toCanvas(frames,+$('#scale').value),`spritesheet-${frames.length}f-${W}x${H}.png`);
$('#imp').onclick=()=>$('#impF').click();
$('#impF').onchange=e=>{const file=e.target.files[0];e.target.value='';if(!file)return;const img=new Image();
 img.onload=()=>{const w=Math.min(256,img.width),h=Math.min(256,img.height),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(img,0,0);const d=g.getImageData(0,0,w,h).data,px=[];
  for(let i=0;i<w*h;i++){px.push(d[i*4+3]<128?'':'#'+[0,1,2].map(k=>d[i*4+k].toString(16).padStart(2,'0')).join(''))}
  URL.revokeObjectURL(img.src);push();if(w===W&&h===H){frames.splice(cur+1,0,px);cur++}else{W=w;H=h;frames=[px];cur=0;undoS=[];redoS=[];$('#w').value=W;$('#h').value=H;fitZoom()}
  render();renderFrames();$('#info').textContent+=' · imported '+file.name};
 img.onerror=()=>{$('#info').textContent='That file could not be read as an image.'};img.src=URL.createObjectURL(file)};
$('#saveP').onclick=async()=>{try{await saveFile(`mogxel-${W}x${H}.json`,JSON.stringify({app:'mogxel',v:1,W,H,frames,colors:mine}))}catch(e){$('#info').textContent='Project was not saved.'}};
$('#openP').onclick=()=>$('#openF').click();
$('#openF').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
 try{const d=JSON.parse(await file.text());if(!Array.isArray(d.frames)||!d.frames.length||!(d.W>0&&d.W<=256&&d.H>0&&d.H<=256)||d.frames.some(f=>!Array.isArray(f)||f.length!==d.W*d.H))throw 0;
  W=d.W;H=d.H;frames=d.frames.map(f=>f.map(v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:''));cur=0;undoS=[];redoS=[];
  if(Array.isArray(d.colors)){mine=d.colors.filter(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)).slice(0,36);keepMine()}
  $('#w').value=W;$('#h').value=H;fitZoom();render();renderFrames();$('#info').textContent+=' · opened '+file.name}
 catch(err){$('#info').textContent='That file is not a Mogxel project.'}};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click();return}
 if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();$('#redo').click();return}
 const m={b:'pen',e:'erase',g:'fill',i:'pick',l:'line',r:'rect'};if(m[k])setTool(m[k])});
function fitZoom(){zoom=Math.max(1,Math.min(40,Math.floor(Math.min(innerWidth-400,innerHeight-220)/Math.max(W,H))||1));$('#zoom').value=zoom}
load();$('#w').value=W;$('#h').value=H;fitZoom();drawMine();render();renderFrames();
const menu=$('.menu');menu.querySelectorAll('.pop button').forEach(b=>b.addEventListener('click',()=>{menu.open=false}));
document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
