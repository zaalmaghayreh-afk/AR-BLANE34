// ===== حط بيانات مشروعك هون =====
const SUPABASE_URL='https://oviznjwwykxsbiuqcfwl.supabase.co';
const SUPABASE_KEY='sb_publishable_iW0DXjJSAa46SaneEO-1_Q_udsT_8Z0'; // المفتاح العام فقط، مش secret
(()=>{const L=localStorage,KEYS=['fsMoney','fsDone','fsOwn','fsVol'];
const snap=()=>{const d={};KEYS.forEach(k=>{if(L[k]!=null)d[k]=L[k]});return d};
const same=(a,b)=>KEYS.every(k=>a[k]===b[k]);
if('serviceWorker' in navigator&&location.protocol!='file:')navigator.serviceWorker.register('sw.js');
const btn=(text,fn)=>{const b=document.createElement('button');b.id='fsout';b.textContent=text;b.style.cssText='position:fixed;z-index:50;left:10px;bottom:10px;padding:6px 10px;cursor:pointer';b.onclick=fn;document.body.append(b);return b};
function overlay(sb){const o=document.createElement('div');o.id='fslog';o.dir='rtl';
o.innerHTML='<div class="card"><div class="ic">✈️</div><h2>محاكي الطيران</h2><p>سجّل دخولك وكمّل رحلتك</p><input id="au" type="email" placeholder="الإيميل" autocomplete="email"><input id="ap" type="password" placeholder="كلمة السر (6 خانات على الأقل)" autocomplete="current-password"><button id="ai" class="main">دخول</button><button id="an">إنشاء حساب جديد</button><span id="am"></span></div>';
document.body.append(o);o.onkeydown=o.onkeyup=e=>e.stopPropagation();
const $=s=>o.querySelector('#'+s),say=t=>$('am').textContent=t;
const ar=m=>/Invalid login/i.test(m)?'الإيميل أو كلمة السر غلط':/already registered/i.test(m)?'هاد الإيميل مسجّل، اكبس دخول':/not confirmed/i.test(m)?'أكّد الإيميل أول':/valid/i.test(m)?'تأكد من الإيميل':'صار خطأ، جرّب كمان مرة';
async function go(isNew){const email=$('au').value.trim(),password=$('ap').value;if(!email||password.length<6)return say('اكتب الإيميل وكلمة سر من 6 خانات على الأقل');say('لحظة…');
try{const{data,error}=isNew?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});
if(error)return say(ar(error.message));if(!data.session)return say('افتح إيميلك وأكد الحساب، وبعدين اكبس دخول');location.reload()}catch(e){say('ما في اتصال بالإنترنت')}}
$('ai').onclick=()=>go(false);$('an').onclick=()=>go(true);$('ap').addEventListener('keydown',e=>{if(e.key=='Enter')go(false)})}
async function start(){if(SUPABASE_URL.startsWith('PUT_')||!window.supabase)return;
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);const{data:{session}}=await sb.auth.getSession();if(!session)return overlay(sb);
const id=session.user.id,{data,error}=await sb.from('saves').select('data').eq('user_id',id).maybeSingle();
if(error){btn('⚠ الحفظ مش شغال: '+error.message,()=>location.reload());return}
let last=null;
const push=async()=>{const d=snap();if(last&&same(d,last)){L.fsSynced=JSON.stringify(d);return}const{error}=await sb.from('saves').upsert({user_id:id,data:d});if(!error){last=d;L.fsSynced=JSON.stringify(d)}};
if(L.fsOwner!==id){ // أول دخول لهاد الحساب على الجهاز
 if(data||L.fsOwner){KEYS.forEach(k=>L.removeItem(k));if(data)Object.assign(L,data.data)}
 L.fsOwner=id;if(!data)await push();location.reload();return}
if(data){ // إذا ما في تغيير محلي من آخر حفظ، خذ نسخة السيرفر (من جهاز تاني)
 const old=JSON.parse(L.fsSynced||'null');if(old&&same(old,snap())&&!same(data.data,snap())){KEYS.forEach(k=>L.removeItem(k));Object.assign(L,data.data);L.fsSynced=JSON.stringify(data.data);location.reload();return}last=data.data}
await push();setInterval(push,10000);addEventListener('visibilitychange',push);
btn(`👤 ${session.user.email} · خروج`,async()=>{await push();await sb.auth.signOut();location.reload()})}
const run=()=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';s.onload=start;document.head.append(s)};
document.readyState=='loading'?addEventListener('DOMContentLoaded',run):run()})();

// ===== اختيار الجهاز وتحكم الجوال =====
(()=>{const css=`#fslog,#fsdev{position:fixed;inset:0;display:flex;overflow:auto;background:linear-gradient(160deg,#071426,#123e6b 55%,#e8825a);font:16px system-ui,Tahoma;color:#fff}
#fslog{z-index:99999}#fsdev{z-index:100000;direction:rtl}
.card{margin:auto;width:min(320px,88vw);display:flex;flex-direction:column;gap:10px;text-align:center;padding:22px;border-radius:20px;background:#0b1728e6;border:1px solid #ffffff2a;box-shadow:0 20px 60px #0008}
.card h2,.card p{margin:0}.card p{color:#a9bdd6;font-size:14px}.ic{font-size:40px;line-height:1}
.card input,.card button{font:inherit;padding:12px;border-radius:12px;border:1px solid #ffffff30;background:#ffffff14;color:#fff;cursor:pointer}
.card button.main{background:#2e8bff;border:0;font-weight:bold}.card span{min-height:20px;color:#ffd27a;font-size:14px}
.mob .hb{zoom:.55!important}.mob #hkeys,.mob #hkb,.mob #t,.pc #t{display:none!important}
.mob #bar{zoom:.6}.mob #hvol{zoom:.7;top:44px!important}.mob #spd{display:none!important}
.mob #hwal{top:90px!important;max-width:240px;white-space:normal}.mob #hbot{bottom:2px!important}.mob #hap{bottom:64px!important;padding:8px 20px!important}
.mob #fsout{top:auto!important;bottom:150px!important;zoom:.7;max-width:180px;overflow:hidden;white-space:nowrap}
.tc{position:fixed;z-index:40;touch-action:none;user-select:none;-webkit-user-select:none;direction:ltr}
.tc button{width:42px;height:42px;border-radius:50%;border:1px solid #ffffff60;background:#0f1923aa;color:#fff;font:12px system-ui;touch-action:none;padding:0}
#pad{left:14px;bottom:14px;width:120px;height:120px;border-radius:50%;background:#0f192388;border:1px solid #ffffff50}
#knob{position:absolute;left:38px;top:38px;width:44px;height:44px;border-radius:50%;background:#4de1ffcc;pointer-events:none}
#tb{right:10px;bottom:10px;display:grid;grid-template-columns:repeat(4,42px);gap:6px}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
function controls(){const pad=document.createElement('div');pad.id='pad';pad.className='tc';pad.innerHTML='<div id="knob"></div>';const knob=pad.firstChild;
const set=(x,y)=>{K.KeyA=x<-.3?1:0;K.KeyD=x>.3?1:0;K.KeyW=y<-.3?1:0;K.KeyS=y>.3?1:0;knob.style.transform=`translate(${x*36}px,${y*36}px)`};
const move=e=>{const r=pad.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const m=Math.max(1,Math.hypot(x,y));set(x/m,y/m)};
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);move(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))move(e)};pad.onpointerup=pad.onpointercancel=()=>set(0,0);
const tb=document.createElement('div');tb.id='tb';tb.className='tc';
for(const[c,l]of[['KeyM','☰'],['KeyV','👁'],['KeyR','↺'],['KeyP','AP'],['KeyG','عجل'],['KeyF','قلاب'],['KeyC','إقلاع'],['ShiftLeft','＋'],['KeyQ','◀'],['KeyE','▶'],['Space','فرامل'],['ControlLeft','−']]){const b=document.createElement('button');b.textContent=l;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);K[c]=1;press(c)};b.onpointerup=b.onpointercancel=()=>K[c]=0;b.oncontextmenu=e=>e.preventDefault();tb.append(b)}
document.body.append(pad,tb);
setInterval(()=>{const on=typeof run!='undefined'&&run;pad.style.display=on?'block':'none';tb.style.display=on?'grid':'none'},300)}
function apply(d){document.documentElement.classList.add(d);if(d=='mob')controls()}
function ask(){let d=null;try{d=sessionStorage.fsDev}catch(e){}if(d)return apply(d);
const o=document.createElement('div');o.id='fsdev';o.innerHTML='<div class="card"><div class="ic">🎮</div><h2>على شو بدك تلعب؟</h2><button data-d="mob">📱 جوال</button><button data-d="pc">💻 كمبيوتر</button></div>';document.body.append(o);
o.querySelectorAll('button').forEach(b=>b.onclick=()=>{const v=b.dataset.d;try{sessionStorage.fsDev=v}catch(e){}o.remove();apply(v)})}
addEventListener('load',ask)})();
