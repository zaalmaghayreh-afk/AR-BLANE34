// ===== حط بيانات مشروعك هون =====
const SUPABASE_URL='https://oviznjwwykxsbiuqcfwl.supabase.co';
const SUPABASE_KEY='sb_publishable_iW0DXjJSAa46SaneEO-1_Q_udsT_8Z0'; // المفتاح العام فقط، مش secret
(()=>{const L=localStorage,KEYS=['fsMoney','fsDone','fsOwn','fsVol'];
const snap=()=>{const d={};KEYS.forEach(k=>{if(L[k]!=null)d[k]=L[k]});return d};
const same=(a,b)=>KEYS.every(k=>a[k]===b[k]);
if('serviceWorker' in navigator&&location.protocol!='file:')navigator.serviceWorker.register('sw.js');
const btn=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.style.cssText='position:fixed;z-index:50;left:10px;bottom:10px;padding:6px 10px;cursor:pointer';b.onclick=fn;document.body.append(b);return b};
function overlay(sb){const o=document.createElement('div');o.dir='rtl';o.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b1420;color:#fff;display:flex;align-items:center;justify-content:center;font:16px Tahoma';
o.innerHTML='<div style="display:flex;flex-direction:column;gap:10px;width:270px;text-align:center"><b>تسجيل الدخول</b><input id="au" type="email" placeholder="الإيميل"><input id="ap" type="password" placeholder="كلمة السر"><button id="ai">دخول</button><button id="an">حساب جديد</button><span id="am"></span></div>';
o.querySelectorAll('input,button').forEach(e=>e.style.cssText='padding:10px;font:inherit');document.body.append(o);o.onkeydown=o.onkeyup=e=>e.stopPropagation();
const $=s=>o.querySelector('#'+s),say=t=>$('am').textContent=t;
async function go(isNew){const email=$('au').value.trim(),password=$('ap').value;if(!email||password.length<6)return say('اكتب إيميل وكلمة سر من 6 خانات على الأقل');say('لحظة…');
const{data,error}=isNew?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});
if(error)return say(error.message);if(!data.session)return say('افتح إيميلك وأكد الحساب، وبعدين اكبس دخول');location.reload()}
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
