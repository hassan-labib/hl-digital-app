
const PATH="assets/js/site.js";
const r=await fetch('https://api.github.com/repos/hassan-labib/hl-digital-app/contents/'+PATH+'?ref=main&cb='+Math.random(),{headers:{'Accept':'application/vnd.github.v3+json'}});
const j=await r.json();
let t=decodeURIComponent(escape(atob(j.content.replace(/\n/g,''))));
const n=(t.split("chat-bot-v9.js").length-1);
if(n<1) return {err:'anchor'};
t=t.split("chat-bot-v9.js").join("chat-bot-v10.js");
const c=document.querySelector('.cm-content');
if(!c) return {err:'no editor'};
c.focus(); await new Promise(r=>setTimeout(r,400));
document.execCommand('selectAll', false, null); await new Promise(r=>setTimeout(r,400));
document.execCommand('insertText', false, t); await new Promise(r=>setTimeout(r,1500));
return {ok:true, replaced:n, len:t.length};
