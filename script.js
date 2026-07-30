// ---------- state ----------
const CATS = ['ทั้งหมด','หนังสือ','เสื้อผ้า','อิเล็กทรอนิกส์','ของสะสม','เกม','อื่นๆ'];
const EMOJIS = ['📚','👕','🎧','🎮','🪴','⌚','📷','🎸','🧸','🍳'];
let user = null;
let activeFilter = 'ทั้งหมด';
let items = [
  {emoji:'📚',title:'ชุดหนังสือ Harry Potter',cat:'หนังสือ',want:'บอร์ดเกม',owner:'Ploy'},
  {emoji:'🎧',title:'หูฟังไร้สาย (สภาพดี)',cat:'อิเล็กทรอนิกส์',want:'คีย์บอร์ด',owner:'Beam'},
  {emoji:'👕',title:'เสื้อยืดวินเทจ 5 ตัว',cat:'เสื้อผ้า',want:'กระเป๋าผ้า',owner:'Nan'},
  {emoji:'🎮',title:'เกม Nintendo Switch',cat:'เกม',want:'หนังสือเรียน',owner:'Ton'},
  {emoji:'🪴',title:'ต้นมอนสเตอร่า',cat:'อื่นๆ',want:'กระถางเซรามิก',owner:'Mint'},
  {emoji:'📷',title:'กล้องฟิล์มเก่า',cat:'อิเล็กทรอนิกส์',want:'หูฟัง',owner:'Guide'},
];

// ---------- render ----------
function renderFilters(){
  document.getElementById('filters').innerHTML = CATS.map(c=>
    `<span class="chip ${c===activeFilter?'active':''}" onclick="setFilter('${c}')">${c}</span>`).join('');
}
function setFilter(c){ activeFilter=c; renderFilters(); renderItems(); }

function renderItems(){
  const grid = document.getElementById('itemGrid');
  const list = items.filter(i=>activeFilter==='ทั้งหมด'||i.cat===activeFilter);
  if(!list.length){ grid.innerHTML='<div class="empty">ยังไม่มีของในหมวดนี้ — ลองลงเป็นคนแรกสิ!</div>'; return; }
  grid.innerHTML = list.map((i,idx)=>`
    <div class="card">
      <div class="thumb">${i.img?`<img src="${i.img}" alt="${i.title}">`:i.emoji}</div>
      <div class="card-body">
        <h3>${i.title}</h3>
        <div class="want">อยากแลกกับ: <b>${i.want}</b></div>
        <span class="tag">${i.cat}</span>
        <div class="card-foot">
          <span class="owner">👤 ${i.owner}</span>
          <div style="display:flex;gap:6px">
            <button class="btn btn-ghost" style="padding:7px 11px;font-size:13px"
              onclick="requireAuth(()=>openChat('${i.owner}'))">💬</button>
            <button class="btn btn-ghost" style="padding:7px 11px;font-size:13px"
              onclick="requireAuth(()=>offerSwap(${items.indexOf(i)}))">เสนอแลก</button>
          </div>
        </div>
      </div>
    </div>`).join('');
}

function offerSwap(idx){
  const it = items[idx];
  if(it.owner===user.name){ toast('อันนี้ของคุณเองน้า 😄'); return; }
  toast(`ส่งคำขอแลก "${it.title}" ให้ ${it.owner} แล้ว ✅`);
}

// ---------- auth ----------
let authMode='login';
function openAuth(mode){
  authMode=mode;
  document.getElementById('f-name').style.display = mode==='signup'?'block':'none';
  document.getElementById('passReq').style.display = mode==='signup'?'block':'none';
  document.getElementById('authForm').reset();
  document.querySelectorAll('#passReq .req').forEach(r=>{r.classList.remove('ok');r.querySelector('.mk').textContent='•';});
  document.getElementById('authTitle').textContent = mode==='signup'?'สมัครสมาชิก':'เข้าสู่ระบบ';
  document.getElementById('authSub').textContent = mode==='signup'?'สร้างบัญชีเพื่อเริ่มแลกของ 🎉':'ยินดีต้อนรับกลับมา 👋';
  document.getElementById('authSubmit').textContent = mode==='signup'?'สมัครสมาชิก':'เข้าสู่ระบบ';
  document.getElementById('authSwitch').innerHTML = mode==='signup'
    ? `มีบัญชีอยู่แล้ว? <a onclick="openAuth('login')">เข้าสู่ระบบ</a>`
    : `ยังไม่มีบัญชี? <a onclick="openAuth('signup')">สมัครสมาชิก</a>`;
  clearErrors('authForm');
  openModal('authOverlay');
}

function validEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
// ชื่อ: ตัวอักษร (ไทย/อังกฤษ) ตัวเลข และเว้นวรรคเท่านั้น — ห้ามอักขระพิเศษ
function validName(v){ return v.length>0 && /^[a-zA-Z0-9ก-๙\s]+$/.test(v); }
// เช็ครหัสผ่านแต่ละเงื่อนไข
function passChecks(p){
  return { len:p.length>=6, lower:/[a-z]/.test(p), upper:/[A-Z]/.test(p), special:/[^a-zA-Z0-9]/.test(p) };
}
function passStrong(p){ const c=passChecks(p); return c.len&&c.lower&&c.upper&&c.special; }
function setInvalid(id,bad){ document.getElementById(id).classList.toggle('invalid',bad); return !bad; }
function clearErrors(f){ document.querySelectorAll('#'+f+' .field').forEach(x=>x.classList.remove('invalid')); }

document.getElementById('authForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=document.getElementById('in-name').value.trim();
  const email=document.getElementById('in-email').value.trim();
  const pass=document.getElementById('in-pass').value;
  let ok=true;
  ok = setInvalid('f-email',!validEmail(email)) && ok;
  if(authMode==='signup'){
    ok = setInvalid('f-name',!validName(name)) && ok;
    ok = setInvalid('f-pass',!passStrong(pass)) && ok;   // สมัคร: รหัสต้องแข็งแรง
  }else{
    ok = setInvalid('f-pass',pass.length<6) && ok;        // เข้าสู่ระบบ: แค่ 6 ตัวขึ้นไป
  }
  if(!ok) return;
  user = { name: authMode==='signup'? name : (email.split('@')[0]) , email };
  closeModal('authOverlay');
  renderNav();
  toast(`สวัสดี ${user.name}! เข้าสู่ระบบสำเร็จ 🎊`);
  if(pendingAction){ const a=pendingAction; pendingAction=null; a(); }
});

// live validation clear + อัปเดต checklist รหัสผ่านแบบเรียลไทม์
['in-name','in-email','in-pass'].forEach(id=>{
  document.getElementById(id).addEventListener('input',e=>e.target.closest('.field').classList.remove('invalid'));
});
document.getElementById('in-pass').addEventListener('input',e=>{
  if(authMode!=='signup') return;
  const c=passChecks(e.target.value);
  document.querySelectorAll('#passReq .req').forEach(r=>{
    const ok=c[r.dataset.k];
    r.classList.toggle('ok',ok);
    r.querySelector('.mk').textContent = ok?'✓':'•';
  });
});

function renderNav(){
  const el=document.getElementById('navActions');
  if(user){
    el.innerHTML = `
      <button class="btn btn-primary" onclick="requireAuth(openPost)">+ ลงของแลก</button>
      <div class="avatar" title="${user.name}">${user.name[0].toUpperCase()}</div>
      <button class="btn btn-ghost" onclick="logout()">ออก</button>`;
  }else{
    el.innerHTML = `
      <button class="btn btn-ghost" onclick="openAuth('login')">เข้าสู่ระบบ</button>
      <button class="btn btn-primary" onclick="openAuth('signup')">สมัครสมาชิก</button>`;
  }
}
function logout(){ user=null; renderNav(); toast('ออกจากระบบแล้ว'); }

let pendingAction=null;
function requireAuth(fn){
  if(user){ fn(); } else { pendingAction=fn; openAuth('login'); toast('เข้าสู่ระบบก่อนนะ 🙂'); }
}

// ---------- post item ----------
let pickedEmoji='📚';
function renderEmoji(){
  document.getElementById('emojiPick').innerHTML = EMOJIS.map(e=>
    `<span class="${e===pickedEmoji?'sel':''}" onclick="pickEmoji('${e}')">${e}</span>`).join('');
}
function pickEmoji(e){ pickedEmoji=e; renderEmoji(); }

let uploadedImg=null;
function readImage(file, cb){
  if(!file) return;
  if(!file.type.startsWith('image/')){ toast('ไฟล์นี้ไม่ใช่รูปภาพ'); return; }
  if(file.size > 4*1024*1024){ toast('ไฟล์ใหญ่เกิน 4 MB'); return; }
  const r=new FileReader();
  r.onload=()=>cb(r.result);
  r.readAsDataURL(file);
}
document.getElementById('p-img').addEventListener('change',e=>{
  readImage(e.target.files[0], data=>{
    uploadedImg=data;
    const box=document.getElementById('uploadBox');
    const prev=document.getElementById('imgPreview');
    prev.src=data; prev.style.display='block';
    document.getElementById('uploadHint').style.display='none';
    box.classList.add('has');
  });
});
function clearUpload(ev){
  ev.preventDefault(); ev.stopPropagation();
  uploadedImg=null;
  document.getElementById('p-img').value='';
  document.getElementById('imgPreview').style.display='none';
  document.getElementById('uploadHint').style.display='inline';
  document.getElementById('uploadBox').classList.remove('has');
}
function openPost(){
  pickedEmoji='📚'; renderEmoji();
  document.getElementById('postForm').reset();
  uploadedImg=null;
  document.getElementById('imgPreview').style.display='none';
  document.getElementById('uploadHint').style.display='inline';
  document.getElementById('uploadBox').classList.remove('has');
  clearErrors('postForm'); openModal('postOverlay');
}

document.getElementById('postForm').addEventListener('submit',e=>{
  e.preventDefault();
  const title=document.getElementById('p-in-title').value.trim();
  const want=document.getElementById('p-in-want').value.trim();
  const cat=document.getElementById('p-cat').value;
  let ok=true;
  ok = setInvalid('p-title',!title) && ok;
  ok = setInvalid('p-want',!want) && ok;
  if(!ok) return;
  items.unshift({emoji:pickedEmoji,img:uploadedImg,title,cat,want,owner:user.name});
  closeModal('postOverlay');
  activeFilter='ทั้งหมด'; renderFilters(); renderItems();
  toast('ลงประกาศสำเร็จ! 🎉');
});
['p-in-title','p-in-want'].forEach(id=>{
  document.getElementById(id).addEventListener('input',e=>e.target.closest('.field').classList.remove('invalid'));
});

// ---------- modal helpers ----------
function openModal(id){ document.getElementById(id).classList.add('open'); }
function closeModal(id){ document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.overlay').forEach(o=>o.addEventListener('click',e=>{ if(e.target===o) closeModal(o.id); }));

let toastT;
function toast(msg){
  const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2600);
}

// ---------- chat ----------
let chats={};
let currentChat=null;
const REPLIES=['สนใจแลกด้วยอะไรดีคะ/ครับ 🙂','ของยังอยู่นะ ว่างคุยได้เลย','โอเค เดี๋ยวดูรูปให้เพิ่มน้า','ขอบคุณที่ทักมาา 🙌','สภาพดีมากเลย สนใจไหมคะ/ครับ','นัดรับแถวไหนสะดวกคะ/ครับ'];
function esc(s){ return s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }

function openChat(owner){
  if(owner===user.name){ toast('คุยกับตัวเองไม่ได้น้า 😄'); return; }
  currentChat=owner;
  document.getElementById('chatName').textContent=owner;
  document.getElementById('chatAvatar').textContent=owner[0].toUpperCase();
  if(!chats[owner]) chats[owner]=[{from:'them',text:`สวัสดีค่ะ/ครับ คุณ ${user.name} 👋 สนใจของชิ้นไหนสอบถามได้เลย`}];
  renderChat();
  openModal('chatOverlay');
  setTimeout(()=>document.getElementById('chatText').focus(),50);
}
function renderChat(){
  const b=document.getElementById('chatBody');
  b.innerHTML=chats[currentChat].map(m=>{
    const inner = m.img ? `<img src="${m.img}" style="max-width:190px;border-radius:8px;display:block">` : esc(m.text);
    return `<div class="msg ${m.from}">${inner}</div>`;
  }).join('');
  b.scrollTop=b.scrollHeight;
}
function botReply(who){
  setTimeout(()=>{
    chats[who].push({from:'them',text:REPLIES[Math.floor(Math.random()*REPLIES.length)]});
    if(currentChat===who) renderChat();
  },900);
}
document.getElementById('chatForm').addEventListener('submit',e=>{
  e.preventDefault();
  const inp=document.getElementById('chatText'); const txt=inp.value.trim();
  if(!txt) return;
  const who=currentChat;
  chats[who].push({from:'me',text:txt}); inp.value=''; renderChat();
  botReply(who);
});
document.getElementById('chatImg').addEventListener('change',e=>{
  const who=currentChat;
  readImage(e.target.files[0], data=>{
    chats[who].push({from:'me',img:data});
    if(currentChat===who) renderChat();
    botReply(who);
  });
  e.target.value='';
});

// ---------- init ----------
renderFilters(); renderItems(); renderEmoji();
