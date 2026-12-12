(function(){
const S={t:[],shift:false,mode:'DEG',mem:0,ans:0,done:false,err:false};
const OPS=['+','−','×','÷','^','!','%','P','C'];
const B=(l,t,a,at,c)=>({l,t,a,at,c});
const rows=[
 [B('SHIFT','@shift',0,0,'sm shift'),B('DRG','@drg',0,0,'sm'),B('MC','@mc',0,0,'sm'),B('MR','@mr',0,0,'sm'),B('M+','@m+','M−','@m-','sm')],
 [B('sin','sin(','sin⁻¹','asin('),B('cos','cos(','cos⁻¹','acos('),B('tan','tan(','tan⁻¹','atan('),B('log','log(','10ˣ','10^('),B('ln','ln(','eˣ','e^(')],
 [B('x²','^2','√','√('),B('xʸ','^(','∛','∛('),B('x⁻¹','^(−1)','x!','!'),B('(','(','Abs','Abs('),B(')',')','Ran#','@ran')],
 [B('7','7',0,0,'num'),B('8','8',0,0,'num'),B('9','9',0,0,'num'),B('DEL','@del',0,0,'ac'),B('AC','@ac',0,0,'ac')],
 [B('4','4',0,0,'num'),B('5','5',0,0,'num'),B('6','6',0,0,'num'),B('×','×','nPr','P','op'),B('÷','÷','nCr','C','op')],
 [B('1','1',0,0,'num'),B('2','2',0,0,'num'),B('3','3',0,0,'num'),B('+','+',0,0,'op'),B('−','−',0,0,'op')],
 [B('0','0',0,0,'num'),B('.','.','π','π','num'),B('EXP','×10^(','e','e'),B('Ans','Ans','%','%'),B('=','@eq',0,0,'eq')]
];
const grid=document.getElementById('grid'),calc=document.getElementById('calc');
rows.forEach(r=>r.forEach(b=>{
  const c=document.createElement('div');c.className='cell';
  const a=document.createElement('div');a.className='alt';a.textContent=b.a||'';
  const k=document.createElement('button');k.type='button';k.textContent=b.l;k.className=b.c||'';
  k.setAttribute('aria-label',b.l);
  k.addEventListener('click',()=>press(b));
  c.append(a,k);grid.append(c);
}));

class CalcError extends Error{}
const ME=()=>new CalcError('Math ERROR'),SE=()=>new CalcError('Syntax ERROR');
const toR=x=>S.mode==='DEG'?x*Math.PI/180:S.mode==='GRAD'?x*Math.PI/200:x;
const fromR=x=>S.mode==='DEG'?x*180/Math.PI:S.mode==='GRAD'?x*200/Math.PI:x;
const isInt=x=>Number.isInteger(x);
function fact(n){if(!isInt(n)||n<0||n>170)throw ME();let r=1;for(let i=2;i<=n;i++)r*=i;return r}
function fn(name,v){
  switch(name){
    case 'sin':return Math.sin(toR(v));
    case 'cos':return Math.cos(toR(v));
    case 'tan':{const r=toR(v);if(Math.abs(Math.cos(r))<1e-10)throw ME();return Math.tan(r)}
    case 'asin':if(Math.abs(v)>1)throw ME();return fromR(Math.asin(v));
    case 'acos':if(Math.abs(v)>1)throw ME();return fromR(Math.acos(v));
    case 'atan':return fromR(Math.atan(v));
    case 'sinh':return Math.sinh(v);case 'cosh':return Math.cosh(v);case 'tanh':return Math.tanh(v);
    case 'log':if(v<=0)throw ME();return Math.log10(v);
    case 'ln':if(v<=0)throw ME();return Math.log(v);
    case '√':if(v<0)throw ME();return Math.sqrt(v);
    case '∛':return Math.cbrt(v);
    case 'Abs':return Math.abs(v);
  }
  throw SE();
}
function evaluate(tokens){
  const src=tokens.join(''),re=/Ans|Abs\(|a?(?:sin|cos|tan)h?\(|log\(|ln\(|[√∛]\(|\d+\.?\d*|\.\d+|π|e|[+−×÷^()!%PC]/y,T=[];
  let m;
  while(re.lastIndex<src.length){m=re.exec(src);if(!m)throw SE();T.push(m[0])}
  if(!T.length)return 0;
  let i=0;const peek=()=>T[i],next=()=>T[i++];
  const starts=t=>t!==undefined&&(/^[\d.]/.test(t)||t==='π'||t==='e'||t==='Ans'||/\($/.test(t));
  function expr(){let v=term();while(peek()==='+'||peek()==='−'){const o=next(),r=term();v=o==='+'?v+r:v-r}return v}
  function term(){let v=unary();for(;;){const t=peek();
    if(t==='×'){next();v*=unary()}
    else if(t==='÷'){next();const r=unary();if(r===0)throw ME();v/=r}
    else if(starts(t)){v*=unary()}
    else return v}}
  function unary(){const t=peek();if(t==='−'){next();return -unary()}if(t==='+'){next();return unary()}return perm()}
  function perm(){let v=power();while(peek()==='P'||peek()==='C'){const o=next(),r=power();
    if(!isInt(v)||!isInt(r)||v<0||r<0||r>v)throw ME();
    v=o==='P'?fact(v)/fact(v-r):fact(v)/(fact(r)*fact(v-r))}return v}
  function power(){const b=post();if(peek()==='^'){next();return Math.pow(b,unary())}return b}
  function post(){let v=prim();while(peek()==='!'||peek()==='%'){v=next()==='!'?fact(v):v/100}return v}
  function prim(){const t=next();if(t===undefined)throw SE();
    if(/^[\d.]/.test(t))return parseFloat(t);
    if(t==='π')return Math.PI;if(t==='e')return Math.E;if(t==='Ans')return S.ans;
    if(t.endsWith('(')){const v=expr();if(peek()===')')next();return t==='('?v:fn(t.slice(0,-1),v)}
    throw SE()}
  const r=expr();if(i<T.length)throw SE();
  if(!isFinite(r)||isNaN(r))throw ME();
  return parseFloat(r.toPrecision(12));
}
function fmt(x){
  if(x===0)return '0';const a=Math.abs(x);
  if(a>=1e10||a<1e-9){const [m,e]=x.toExponential(9).split('e');return parseFloat(m)+'×10<sup>'+parseInt(e,10)+'</sup>'}
  return parseFloat(x.toPrecision(10)).toString();
}
const $=id=>document.getElementById(id);
function render(msg){
  const ex=$('expr');ex.textContent=S.t.join('');ex.classList.toggle('done',S.done);ex.scrollLeft=ex.scrollWidth;
  const rs=$('res');
  if(msg!==undefined){rs.innerHTML=msg;rs.classList.toggle('err',S.err)}
  $('sS').classList.toggle('on',S.shift);
  ['D','R','G'].forEach(k=>$('s'+k).classList.toggle('on',S.mode[0]===k));
  $('sM').classList.toggle('on',S.mem!==0);
  calc.classList.toggle('shifted',S.shift);
  grid.querySelector('.shift').classList.toggle('on',S.shift);
}
function add(tok){
  if(S.err){S.t=[];S.err=false;S.done=false}
  if(S.done){S.t=OPS.includes(tok)?['Ans']:[];S.done=false;$('res').textContent='0'}
  S.t.push(tok);render(S.done?undefined:undefined);
}
function equals(){
  if(S.err)return;
  try{const v=evaluate(S.t);S.ans=v;S.done=true;render(fmt(v))}
  catch(e){if(!(e instanceof CalcError))throw e;S.err=true;S.done=true;sfx({t:'@err'});render(e.message)}
}
function press(b){
  sfx(b);
  let t=b.t;
  if(S.shift&&b.a){t=b.at}
  if(S.shift&&t!=='@shift'&&!(S.shift&&b.a===0&&false)){S.shift=false}
  if(t==='@shift'){S.shift=!S.shift;return render()}
  if(t[0]==='@'){
    switch(t){
      case '@eq':return equals();
      case '@ac':S.t=[];S.done=false;S.err=false;return render('0');
      case '@del':if(S.err){S.t=[];S.err=false;S.done=false;return render('0')}S.done=false;S.t.pop();return render();
      case '@drg':S.mode=S.mode==='DEG'?'RAD':S.mode==='RAD'?'GRAD':'DEG';return render();
      case '@mc':S.mem=0;return render();
      case '@mr':return add(String(parseFloat(S.mem.toPrecision(12))));
      case '@ran':return add((Math.floor(Math.random()*1000)/1000).toFixed(3));
      case '@m+':case '@m-':
        try{const v=S.t.length?evaluate(S.t):0;S.mem+=t==='@m+'?v:-v;S.ans=v;S.done=true;render(fmt(v))}
        catch(e){if(!(e instanceof CalcError))throw e;S.err=true;S.done=true;sfx({t:'@err'});render(e.message)}
        return;
    }
  }
  add(t);
}
const KEYMAP={'*':'×','/':'÷','-':'−','+':'+','^':'^','(':'(',')':')','.':'.','!':'!','%':'%',
  s:'sin(',c:'cos(',t:'tan(',l:'log(',n:'ln(',r:'√(',p:'π',e:'e',a:'Ans'};
document.addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
  const k=ev.key;if(stage.classList.contains('flipped')&&k!=='f'&&k!=='F')return;let h=true;
  if(/^\d$/.test(k)){sfx({c:'num'});add(k)}
  else if(k==='Enter'||k==='='){sfx({t:'@eq'});equals();if(document.activeElement&&document.activeElement.tagName==='BUTTON')document.activeElement.blur()}
  else if(k==='Backspace')press(B('', '@del'));
  else if(k==='Escape'||k==='Delete')press(B('', '@ac'));
  else if(k==='f'||k==='F')doFlip();
  else if(Object.prototype.hasOwnProperty.call(KEYMAP,k)){sfx({c:'op'});add(KEYMAP[k])}
  else h=false;
  if(h)ev.preventDefault();
});
/* ---------- sound ---------- */
let AC=null,muted=false;
function actx(){if(muted)return null;if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC}
function env(g,t,v,d){g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function noiseBuf(a,d){const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);return b}
function click(a,t,f,v){const s=a.createBufferSource();s.buffer=noiseBuf(a,.03);const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=1.2;const g=a.createGain();env(g,t,v,.03);s.connect(bp).connect(g).connect(a.destination);s.start(t)}
function tone(a,t,f0,f1,d,v,type){const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,v,d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function whoosh(a,t){const s=a.createBufferSource(),n=Math.floor(a.sampleRate*.7),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;s.buffer=b;
  const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(2800,t+.35);bp.frequency.exponentialRampToValueAtTime(400,t+.7);
  const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.45,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+.7);
  s.connect(bp).connect(g).connect(a.destination);s.start(t);tone(a,t+.62,120,60,.14,.5);click(a,t+.62,1200,.5)}
function sfx(b){
  const a=actx();if(!a)return;const t=a.currentTime,c=b.c||'';
  const k=b.t==='@eq'?'eq':b.t==='@err'?'err':b.t==='@flip'?'flip':(b.t==='@del'||b.t==='@ac')?'del':b.t==='@shift'?'shift':c.includes('num')?'num':c.includes('sm')?'soft':'op';
  switch(k){
    case 'num':click(a,t,3200,.55);tone(a,t,230,110,.05,.35);break;
    case 'op':click(a,t,2200,.55);tone(a,t,170,90,.06,.4);break;
    case 'soft':click(a,t,1800,.45);tone(a,t,300,150,.04,.25);break;
    case 'del':click(a,t,1400,.55);tone(a,t,130,60,.09,.55);break;
    case 'shift':click(a,t,3800,.4);tone(a,t,880,1320,.08,.15,'square');break;
    case 'eq':click(a,t,2600,.5);tone(a,t,660,660,.09,.22,'triangle');tone(a,t+.07,990,990,.15,.22,'triangle');break;
    case 'err':tone(a,t,150,100,.28,.25,'sawtooth');break;
    case 'flip':whoosh(a,t);break;
  }
}
/* ---------- flip / drag ---------- */
const stage=$('stage'),flipper=$('flipper');let ang=0,drag=null;
function measure(){flipper.style.setProperty('--w',calc.offsetWidth+'px');flipper.style.setProperty('--h',calc.offsetHeight+'px')}
measure();if(window.ResizeObserver)new ResizeObserver(measure).observe(calc);
function setAng(a,anim){flipper.classList.toggle('drag',!anim);flipper.style.transform='rotateY('+a+'deg)'}
function settle(){stage.classList.toggle('flipped',Math.abs(Math.round(ang/180))%2===1)}
function doFlip(){ang+=180;setAng(ang,true);settle();sfx({t:'@flip'})}
$('flipBtn').addEventListener('click',()=>{doFlip();$('flipBtn').blur()});
$('sndBtn').addEventListener('click',()=>{muted=!muted;$('sndBtn').textContent='SOUND: '+(muted?'OFF':'ON');$('sndBtn').blur();if(!muted)sfx({t:'@shift'})});
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,a:ang,cur:ang};stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!drag)return;drag.cur=drag.a+(e.clientX-drag.x)*.7;setAng(drag.cur,false)});
function endDrag(){if(!drag)return;const n=Math.round(drag.cur/180)*180,ch=n!==ang;ang=n;drag=null;setAng(ang,true);settle();if(ch)sfx({t:'@flip'})}
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
/* ---------- back-panel QR ---------- */
(function(){const q=$('qr');let seed=991;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let y=0;y<13;y++)for(let x=0;x<13;x++){const f=(x<4&&y<4)||(x>8&&y<4)||(x<4&&y>8),i=document.createElement('i');if(f||rnd()>.5)i.className='on';q.appendChild(i)}})();

(function(){
  const cv=document.getElementById('rain'),cx=cv.getContext('2d');
  const chars='01アイウエオカキクケコサシスセソ<>{}[]/\\$#%&=+*'.split('');
  let cols,drops,fs=16;
  function size(){cv.width=innerWidth;cv.height=innerHeight;cols=Math.ceil(cv.width/fs);drops=Array.from({length:cols},()=>Math.random()*-40)}
  size();addEventListener('resize',size);
  function draw(){
    cx.fillStyle='rgba(1,3,2,.12)';cx.fillRect(0,0,cv.width,cv.height);
    cx.font=fs+'px "Share Tech Mono",monospace';
    for(let i=0;i<cols;i++){
      cx.fillStyle=Math.random()<.04?'#d6ffe8':'#00ff7f';
      cx.fillText(chars[Math.floor(Math.random()*chars.length)],i*fs,drops[i]*fs);
      if(drops[i]*fs>cv.height&&Math.random()>.975)drops[i]=0;
      drops[i]+=.6;
    }
  }
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){for(let k=0;k<60;k++)draw()}
  else setInterval(draw,55);
})();
render('0');
})();
