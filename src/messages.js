import './styles.css';
import './forum.css';
import './vice-city-shell.js';
const $=s=>document.querySelector(s);
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let activeId='';
let currentUser='';
async function api(url,options={}){
 const response=await fetch(url,{credentials:'same-origin',...options,headers:{accept:'application/json',...(options.headers||{})}});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.message||(data.error==='authentication_required'?'سجّل الدخول أولاً لفتح الرسائل.':data.error==='recipient_not_found'?'لم نعثر على عضو بهذا الاسم.':data.error==='rate_limited'?'أرسلت رسائل كثيرة. حاول لاحقاً.':'تعذر تنفيذ العملية.'));
 return data;
}
function status(message,error=false){$('#messages-status').textContent=message;$('#messages-status').classList.toggle('error',error);}
async function loadList(){
 const data=await api('/api/forum/messages');
 const rows=data.conversations||[];
 $('#conversation-list').innerHTML=rows.map(c=>`<button type="button" class="conversation-item ${c.id===activeId?'active':''}" data-id="${safe(c.id)}"><b>${safe(c.other_name)}</b><small>@${safe(c.other_username)}</small><span>${safe(c.last_message||'ابدأ المحادثة')}</span>${Number(c.unread)>0?`<i>${Number(c.unread)}</i>`:''}</button>`).join('')||'<div class="conversation-empty compact">لا توجد محادثات بعد.</div>';
 $('#conversation-list').querySelectorAll('[data-id]').forEach(b=>b.addEventListener('click',()=>openConversation(b.dataset.id)));
}
async function openConversation(id){
 activeId=id;
 $('#conversation-empty').hidden=true;$('#conversation-active').hidden=false;
 const data=await api('/api/forum/messages?conversationId='+encodeURIComponent(id));
 $('#conversation-name').textContent=data.member.display_name;
 $('#conversation-username').textContent='@'+data.member.username;
 $('#conversation-profile').href='/profile.html?username='+encodeURIComponent(data.member.username);
 $('#message-stream').innerHTML=(data.messages||[]).map(m=>`<article class="message-bubble ${m.sender_id===currentUser?'mine':'theirs'}"><div>${safe(m.body)}</div><small>${safe(new Intl.DateTimeFormat('ar',{dateStyle:'medium',timeStyle:'short'}).format(new Date(m.created_at)))}</small></article>`).join('')||'<div class="conversation-empty compact">لا توجد رسائل في هذه المحادثة. ابدأ الحديث الآن.</div>';
 $('#message-stream').scrollTop=$('#message-stream').scrollHeight;
 await api('/api/forum/messages',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'read',conversationId:id})});
 await loadList();
}
$('#new-conversation').addEventListener('submit',async e=>{
 e.preventDefault();const button=e.submitter;button.disabled=true;
 try{const username=$('#recipient-username').value.trim();const data=await api('/api/forum/messages',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'start',username})});$('#recipient-username').value='';await loadList();await openConversation(data.conversationId);status('تم فتح المحادثة.');}
 catch(error){status(error.message,true);}
 finally{button.disabled=false;}
});
$('#send-message').addEventListener('submit',async e=>{
 e.preventDefault();if(!activeId)return;const form=e.currentTarget,button=e.submitter,body=form.elements.body.value.trim();if(!body)return;button.disabled=true;
 try{await api('/api/forum/messages',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'send',conversationId:activeId,body})});form.reset();await openConversation(activeId);status('تم إرسال الرسالة.');}
 catch(error){status(error.message,true);}
 finally{button.disabled=false;}
});
async function init(){
 try{const session=await api('/api/auth/me');if(!session.authenticated){status('يلزم تسجيل الدخول لعرض رسائلك.');$('#messages-status').innerHTML='يلزم تسجيل الدخول. <a href="/account.html">تسجيل الدخول</a>';$('#new-conversation').hidden=true;return;}currentUser=session.user.id;await loadList();status('رسائلك الخاصة محمية ولا يراها إلا المشاركون في المحادثة.');}
 catch(error){status(error.message,true);}
}
init();
