(() => {
  'use strict';
  const API = 'https://scut202602-interactions.top262026.workers.dev';
  const state = {likes:{}, messages:[], open:true, online:false}, busy=new Set();
  const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
  let device;
  try { device=localStorage.getItem('scut-interactions-device');if(!device||!/^[-a-f0-9]{36}$/.test(device)){device=crypto.randomUUID();localStorage.setItem('scut-interactions-device',device)} }
  catch {device=crypto.randomUUID();}
  async function api(path,body){const res=await fetch(API+path,{method:body?'POST':'GET',mode:'cors',credentials:'omit',cache:'no-store',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(9000)});const j=await res.json();if(!res.ok)throw Error(j.error||'互动服务暂不可用');return j}
  const setStatus=t=>document.querySelector('#guestbook-status').textContent=t;
  function paint(){document.querySelectorAll('[data-like-photo]').forEach(b=>{const p=b.dataset.likePhoto,d=state.likes[p];b.disabled=!state.online||busy.has(p);b.setAttribute('aria-pressed',String(!!d?.liked));b.textContent=(d?.liked?'♥':'♡')+' '+(d?.count??'—');b.setAttribute('aria-label',(d?.liked?'取消点赞':'点赞')+'，'+(d?.count??'暂不可用'));});}
  function likeButton(p){const b=make('button','♡ —','photo-like');b.type='button';b.dataset.likePhoto=p;b.disabled=true;b.onclick=async()=>{if(busy.has(p)||!state.online)return;busy.add(p);paint();try{const j=await api('/api/like',{photo:p,device,liked:!state.likes[p]?.liked});state.likes=j.likes;}catch(e){setStatus(e.message||'点赞失败，请稍后试试');}finally{busy.delete(p);paint();}};return b}
  document.querySelectorAll('button[data-modal]').forEach(b=>{if(!b.querySelector('img'))return;const p=b.dataset.modal,wrap=make('div',undefined,'photo-reaction-wrap');if(b.classList.contains('identity-card')&&b.classList.contains('flag'))wrap.classList.add('wide-identity');b.before(wrap);wrap.append(b,likeButton(p));});
  const dialog=document.querySelector('dialog'), modalLike=make('div',undefined,'modal-like-row');
  dialog?.querySelector('.modal-body')?.append(modalLike);
  document.addEventListener('click',e=>{const t=e.target.closest('button[data-modal]');if(t&&modalLike){modalLike.replaceChildren(likeButton(t.dataset.modal));paint()}});
  function renderMessages(){const list=document.querySelector('#guestbook-messages');list.replaceChildren();if(!state.messages.length){list.append(make('p','还没有公开留言，欢迎留下第一条祝福。','guestbook-empty'));return}for(const m of state.messages){let a=make('article',undefined,'guestbook-message'),top=make('div',undefined,'guestbook-meta');top.append(make('strong',m.nickname),make('small',(m.pinned?'置顶 · ':'')+new Date(m.created*1000).toLocaleDateString('zh-CN')));a.append(top,make('p',m.body));if(m.reply)a.append(make('p','管理员回复：'+m.reply,'guestbook-reply'));list.append(a)}}
  const form=document.querySelector('#guestbook-form'),submit=form.querySelector('button[type=submit]');
  function renderForm(){submit.disabled=!state.online||!state.open;if(!state.open)setStatus('留言暂时关闭，谢谢关注。');}
  async function refresh(){try{const j=await api('/api/state?device='+encodeURIComponent(device));Object.assign(state,j,{online:true});setStatus('留言审核通过后公开显示。');renderMessages();}catch{state.online=false;setStatus('互动服务暂不可用，可以稍后刷新；班级照片和资讯仍可正常浏览。')}paint();renderForm()}
  form.addEventListener('submit',async e=>{e.preventDefault();if(!state.online||!state.open)return;const f=new FormData(form);submit.disabled=true;try{const j=await api('/api/message',{device,nickname:f.get('nickname'),body:f.get('body'),trap:f.get('website')});form.reset();setStatus(j.message);}catch(e){setStatus(e.message||'留言发送失败，请重试');}finally{renderForm()}});
  document.querySelector('#guestbook-refresh').onclick=refresh;
  refresh();
})();
