/* מציג התראות בטלפון של הזוג גם כשהאפליקציה סגורה (ראו push.js). הפתיחה בלי קליטה נמצאת ב-offline.js */
importScripts('offline.js?v=202612311506');
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('push',e=>{ let m={}; try{ m=e.data.json()||{} }catch(x){}
  e.waitUntil(registration.showNotification(String(m.title||'האולם עדכן').slice(0,80),{body:String(m.body||'').slice(0,400),icon:'icon-192.png',dir:'rtl',lang:'he',data:{go:/^(home|hall|tasks|budget)$/.test(m.go)?m.go:'home'}})) });
/* לחיצה: האפליקציה הפתוחה עולה למסך המתאים, או נפתחת אם היא סגורה */
addEventListener('notificationclick',e=>{ e.notification.close(); const go=(e.notification.data||{}).go||'home';
  e.waitUntil((async()=>{ const L=await clients.matchAll({type:'window',includeUncontrolled:true}), top=L.find(c=>c.frameType==='top-level'&&/couple\.html/.test(c.url));
    if(top){ L.forEach(c=>c.postMessage({go})); try{ await top.focus(); return }catch(x){} }
    await clients.openWindow('couple.html?go='+go) })()) });
