// Shared playful homework pass; not authentication or access security.
(function(root){
 const KEY='20pagine.chronos.pass.v3',DURATION=86400000,COOKIE='20pagine_homework';
 function clear(){try{root.localStorage.removeItem(KEY);}catch{}document.cookie=COOKIE+'=; Path=/; Max-Age=0; SameSite=Lax';}
 function sync(pass){document.cookie=COOKIE+'=1; Path=/; Max-Age='+Math.max(0,Math.floor((pass.expiresAt-Date.now())/1000))+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');}
 function isReader(){try{return new URL(location.origin+location.pathname+location.search).searchParams.get('ai')==='1';}catch{return false;}}
 function hasPass(){if(isReader())return true;try{const p=JSON.parse(root.localStorage.getItem(KEY)||'null'),now=Date.now();if(p&&Number.isFinite(p.passedAt)&&Number.isFinite(p.expiresAt)&&p.expiresAt-p.passedAt===DURATION&&p.passedAt<=now&&p.expiresAt>now){sync(p);return true;}}catch{}clear();return false;}
 function grant(){const p={passedAt:Date.now()};p.expiresAt=p.passedAt+DURATION;try{root.localStorage.setItem(KEY,JSON.stringify(p));}catch{}sync(p);return p;}
 function safeReturn(value){try{if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||/[\\\r\n]/.test(value))return '/';const u=new URL(value,location.origin);if(u.origin!==location.origin||/^\/(?:compiti(?:\.html)?)(?:\/|$)/i.test(u.pathname))return '/';return u.pathname+u.search+u.hash;}catch{return '/';}}
 const access=root.HomeworkAccess={hasPass,grant,clear,safeReturn,isReader};
 if(/^\/compiti(?:\.html)?\/?$/i.test(location.pathname))return;
 function check(){if(!access.hasPass()){
  document.documentElement.style.visibility='hidden';
  location.replace('/COMPITI?returnTo='+encodeURIComponent(location.pathname+location.search+location.hash));
 }}
 check();root.addEventListener('pageshow',event=>{if(event.persisted)check();});
})(window);
