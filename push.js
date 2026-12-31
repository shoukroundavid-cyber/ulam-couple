/* ===== התראות לטלפון של הזוג =====
   הטלפון נרשם אצל ulam-push (server-push), והוא זה ששולח: כשהאולם מעדכן, ופעם ביום אם משהו מתקרב או באיחור.
   לשם נשלחים רק שם ותאריך של משימות ותשלומים פתוחים. בלי סכומים, בלי תקציב ובלי מוזמנים.
   באייפון זה עובד רק מאייקון במסך הבית (iOS 16.4 ומעלה), ולכן שם מוצג קודם הסבר איך מוסיפים. */
window.Push=(function(){
  const cfg=()=>{ try{ return parent.FBCFG }catch(e){ return null } }, base=()=>(cfg()||{}).push||'https://ulam-push.ulam-app.workers.dev';
  /* יש רשתות שחוסמות את הכתובת הרגילה. כשהחיבור עצמו נכשל, פונים לאותו שרת בפורט 8443 */
  const call=(p,o)=>fetch(base()+p,o).catch(e=>{ if((cfg()||{}).push) throw e; return fetch('https://ulam-push.ulam-app.workers.dev:8443'+p,o) });
  const top=()=>{ try{ return parent }catch(e){ return window } }, ua=navigator.userAgent, ios=/iP(hone|ad|od)/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  const installed=()=>!!(navigator.standalone||top().navigator.standalone)||matchMedia('(display-mode: standalone)').matches;
  const can=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window, cid=()=>{ try{ return LIVE&&CS.cid()||'' }catch(e){ return '' } };
  let key='', busy=false, ep='', lastV='';
  const on=()=>can()&&Notification.permission==='granted'&&lsGet('pushOn')==='1';
  const post=(p,b)=>call(p,{method:'POST',body:JSON.stringify(b)});
  const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)), same=(a,b)=>{ a=new Uint8Array(a||0); return a.length===b.length&&a.every((x,i)=>x===b[i]) };
  async function getKey(){ if(!key){ const r=await call('/key'); if(!r.ok) throw new Error('key '+r.status); const t=await r.text(); if(!/^[\w-]{80,100}$/.test(t)) throw new Error('key'); key=t } return key }

  /* רישום הטלפון. נקרא בהפעלה, ובכל פתיחה, כי הדפדפן מחליף לפעמים את הכתובת של הטלפון */
  async function join(){ const c=cid(); if(!c) return false; const k=un(await getKey()), reg=await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
    let s=await reg.pushManager.getSubscription(); if(s&&!same(s.options.applicationServerKey,k)){ await s.unsubscribe(); s=null }
    if(!s) s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});
    const old=lsGet('pushCid')||'', r=await post('/sub',{cid:c,sub:s.toJSON(),old:old!==c?old:''}); if(!r.ok) return false;
    ep=s.endpoint; if(old!==c||await r.text()==='new') lsSet('pushSig',''); lsSet('pushCid',c); return true }

  const day=t=>{ const d=new Date(t); return isNaN(d)?'':d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0') };
  /* מה פתוח ועד מתי. כמות סופית ותשלום לאולם מגיעים מהאולם עצמו, ולכן לא נשלחים מכאן */
  function items(){ const L=TASKS.filter(t=>!t.done&&t.id!==1&&t.id!==12&&t.due).map(t=>({i:'t'+t.id,d:day(t.due),n:t.n,k:'t'}));
    Object.keys(PAY).forEach(c=>(PAY[c].items||[]).forEach((x,i)=>{ if(!x.paid&&x.amt>0&&x.due) L.push({i:'p'+c+i,d:day(x.due),n:'תשלום ל'+(PAY[c].name||'ספק'),k:'p'}) }));
    return L.map(x=>Object.assign(x,{n:String(x.n).slice(0,50)})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.i<b.i?-1:1).slice(0,100) }
  async function sendItems(){ if(!ep||busy) return; const L=items(), sig=cid()+JSON.stringify(L); if(sig===lsGet('pushSig')) return; busy=true;
    try{ const r=await post('/items',{cid:cid(),items:L}); if(r.ok) lsSet('pushSig',sig) }catch(e){} busy=false }
  /* הזוג כבר רואה את העדכון על המסך: בלי התראה כפולה */
  function seen(){ if(!ep||top().document.visibilityState!=='visible') return; const v=lsGet('venueInfo')||''; if(v===lastV) return; lastV=v; post('/seen',{cid:cid(),ep}).catch(()=>{}) }

  const redraw=()=>{ if(tab==='home'||tab==='hall'){ const a=document.activeElement; if(a&&/INPUT|TEXTAREA/.test(a.tagName)) return; const y=$('view').scrollTop; render(); $('view').scrollTop=y } };
  async function enable(b){ if(b) b.disabled=true;
    try{ const p=await Notification.requestPermission(); /* חייב להיות ראשון, מיד אחרי הלחיצה */
      if(p!=='granted'){ toast(p==='denied'?'ההתראות חסומות בהגדרות הטלפון':'ההתראות לא הופעלו'); redraw(); return }
      if(!await join()) throw new Error('join'); lsSet('pushOn','1'); toast('ההתראות פועלות ✓'); redraw(); sendItems() }
    catch(e){ console.warn('push',e&&e.message); toast('לא הצלחנו להפעיל. נסו שוב בעוד רגע'); if(b) b.disabled=false } }
  async function disable(){ lsSet('pushOn','0'); const e=ep, c=cid(); ep=''; try{ const r=await navigator.serviceWorker.getRegistration(), s=r&&await r.pushManager.getSubscription(); await post('/off',{cid:c,ep:e||(s&&s.endpoint)||''}); if(s) await s.unsubscribe() }catch(x){} toast('ההתראות כבויות'); redraw() }

  const box=(t,x,btn)=>`<div class="sec" id="pushCard"><div class="bud"><div class="sec-h"><h2>${t}</h2></div><p style="margin:0;color:var(--muted);font-size:.92rem">${x}</p>${btn?`<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">${btn}</div>`:''}</div></div>`;
  const quiet='background:none;color:var(--ink);box-shadow:none', IOS='באייפון מוסיפים קודם את האפליקציה למסך הבית: בספארי לוחצים על כפתור השיתוף, ואז "הוספה למסך הבית". פותחים מהאייקון החדש, ושם מפעילים את ההתראות.';
  const WHAT='תקפוץ לכם התראה כשהאולם מעדכן משהו, וכשמשהו מתקרב או באיחור. גם כשהאפליקציה סגורה.';
  /* full: במסך האולם מוצג תמיד. במסך הבית רק מי שעוד לא הפעיל ולא דחה */
  function card(full){ if(!cid()||!key||(typeof After!=='undefined'&&After.open())) return ''; const st=can()?Notification.permission:'none';
    if(on()) return full?box('התראות לטלפון','פועלות. '+WHAT,`<button class="btn" style="${quiet}" data-pushoff>כיבוי</button>`):'';
    if(!full&&(+lsGet('pushLater')||0)>Date.now()) return ''; const later=full?'':`<button class="btn" style="${quiet}" data-pushlater>לא עכשיו</button>`;
    if(ios&&!installed()) return box('עדכונים ישר לטלפון',WHAT+' '+IOS,later);
    if(!can()) return full?box('התראות לטלפון',ios?'צריך לעדכן את האייפון לגרסה 16.4 ומעלה.':'הדפדפן הזה לא תומך בהתראות. באנדרואיד פותחים את הקישור ב-Chrome.',''):'';
    if(st==='denied') return full?box('התראות לטלפון','ההתראות חסומות. כדי לקבל אותן, מאשרים התראות לאפליקציה בהגדרות הטלפון.',''):'';
    return box('עדכונים ישר לטלפון',WHAT,`<button class="btn" data-pushon>הפעלה</button>${later}`) }

  document.addEventListener('click',e=>{ const t=e.target; if(!t.closest) return; const b=t.closest('[data-pushon]'); if(b) enable(b); else if(t.closest('[data-pushoff]')) disable(); else if(t.closest('[data-pushlater]')){ lsSet('pushLater',String(Date.now()+14*864e5)); redraw() } });
  const go=k=>{ if(/^(home|hall|tasks|budget)$/.test(k||'')){ closeSheet(); tab=k; render() } };
  function start(){ if(!cid()||!cfg()) return;
    try{ const L=top().location, q=new URLSearchParams(L.search), g=q.get('go'); if(g){ q.delete('go'); const s=q.toString(); top().history.replaceState(null,'',L.pathname+(s?'?'+s:'')+L.hash); go(g) } }catch(e){}
    if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{ if(e.data) go(e.data.go) });
    const first=async()=>{ try{ await getKey() }catch(e){ setTimeout(first,60000); return } 
      if(on()) try{ await join() }catch(e){ console.warn('push',e&&e.message); setTimeout(first,60000) } redraw() }; first();
    /* הרשימה נשלחת רק אחרי שמה שנשמר באינטרנט נטען, כדי שטלפון ישן לא יחזיר משימות שכבר סומנו */
    (window.Keep&&Keep.first||Promise.resolve()).then(()=>setInterval(()=>{ if(!on()) return; if(ep&&lsGet('pushCid')!==cid()){ ep=''; join().catch(()=>{}) } seen(); sendItems() },3000)) }
  return {card,start,enable,_:{items}} })();
