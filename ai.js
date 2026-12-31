/* המלווה החכם: תשובות אמיתיות מ-AI, והצעה לחלוקת התקציב. נטען אחרי הקוד של 14-companion-app.html.
   השאלה נשלחת לשרת שלנו (server-ai), ורק שם נמצא המפתח. לשרת נשלח מה שצריך כדי לענות: פרטי האירוע, משימות, ספקים ותקציב.
   לא נשלחים: רשימת המוזמנים, מספרי טלפון, חתימות והחוזה עצמו. התקציב לא עובר דרך ההודעות של האולם.
   שום דבר לא נשמר ולא נשלח לאולם בלי לחיצה של הזוג. */
(function(){
  const HOSTS=window.AI_URL?[].concat(window.AI_URL):['https://ulam-ai.ulam-app.workers.dev/','https://ulam-ai.ulam-app.workers.dev:8443/'];
  const HIST=[], P=()=>{ try{ return window.Start&&Start.profile()||null }catch(e){ return null } };
  const iso=d=>Offer.dateKey(new Date(d)), cid=()=>{ try{ return LIVE&&CS&&CS.cid()||'' }catch(e){ return '' } };

  /* ---------- החיבור לשרת ----------
     יש רשתות שחוסמות את הכתובת הרגילה, ולכן יש גם שנייה. אם הראשונה נכשלת או שותקת, מנסים גם את השנייה, ומי שענתה נשארת ראשונה.
     on = ה-AI מוכן. כל עוד הוא לא מוכן בודקים שוב, לכל היותר פעם בדקה, כך שדף פתוח עובר לבד ל-AI ובחזרה. */
  const hit=(u,o,ms)=>{ const c=new AbortController(), t=setTimeout(()=>c.abort(),ms), end=()=>clearTimeout(t); return fetch(u,{...o,signal:c.signal}).then(x=>x.json()).then(j=>{ end(); return j },e=>{ end(); throw e }) };
  const first=u=>{ if(HOSTS[0]!==u) HOSTS.reverse() };
  const look=()=>new Promise((res,rej)=>{ const L=HOSTS.slice(); let i=0, left=L.length, t, done=false; const go=()=>{ clearTimeout(t); if(done||i>=L.length) return; const u=L[i++]; t=setTimeout(go,1200); hit(u,{},6000).then(j=>{ if(!j||!j.ok) throw new Error('bad'); if(!done){ done=true; clearTimeout(t); first(u); res(j) } }).catch(e=>{ if(!--left) rej(e); else go() }) }; go() });
  /* קישור לבדיקה: ‎?ai=1 מפעיל את ה-AI בדפדפן הזה גם לפני שהוא נפתח לכולם */
  const TRY=(()=>{ let q=location.search; try{ q+=parent.location.search }catch(e){} return /[?&]ai=1(?!\d)/.test(q) })();
  let on=false, sim=true, at=0, run=null;
  const probe=()=>{ if(!cid()||on) return Promise.resolve(); if(run) return run; if(Date.now()-at<60000) return Promise.resolve();
    return run=look().then(j=>{ on=!!(j.ready||(TRY&&j.key)); sim=!j.live },()=>{ on=false; sim=false }).then(()=>{ at=Date.now(); run=null }) };
  const post=async o=>{ let err; for(const u of HOSTS.slice()) try{ const j=await hit(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)},50000); first(u); if(j&&j.e==='off'){ on=false; at=Date.now() } return j }catch(e){ err=e; if(e.name!=='TypeError') break } on=false; at=Date.now(); throw err };
  /* מספרי טלפון, תעודות זהות וכרטיסי אשראי לא יוצאים מהמכשיר, גם אם הזוג כתב אותם. במקום טלפון נשלח סימן כמו TEL1, וכאן הוא מוחלף חזרה */
  let TELS=[]; const telOf=p=>{ const x=p.replace(/\D/g,'').replace(/^972/,'0'); let i=TELS.indexOf(x); if(i<0) i=TELS.push(x)-1; return 'TEL'+(i+1) }, back=s=>String(s==null?'':s).replace(/TEL[ -]?(\d{1,3})(?!\d)/gi,(x,i)=>TELS[i-1]||'(המספר לא רשום)');
  const hide=v=>typeof v==='string'?v.replace(/(^|\D)(?:\d{13,19}|\d{4}[ -]\d{4}[ -]\d{4}[ -]\d{4})(?!\d)/g,'$1[מספר מוסתר]').replace(/(^-?|[^\d-]|\D-)((?:\+?972[ -]?|0)\d(?:[ -]?\d){7,8})(?!\d)/g,(x,a,p)=>a+telOf(p)).replace(/(^|\D)\d{9}(?!\d)/g,'$1[מספר מוסתר]'):Array.isArray(v)?v.map(hide):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,hide(x)])):v;

  /* ---------- מה המלווה יודע ---------- */
  function hall(){ const vi=VI(), V=Offer.V, o={name:VN};
    /* בלי עדכון מהמשרד אין לנו נתונים מאושרים, ולכן לא ממציאים: המלווה יפנה לאולם */
    if(vi){ Object.assign(o,{guests_agreed:vi.guests,price_agreed:vi.agreed,paid:vi.paid,balance:vi.bal,next_payment:vi.nxt?{what:vi.nxt.n,amount:vi.nxt.amt,due:vi.nxt.due||null}:null,
        payments:(vi.lines||[]).map(x=>({what:x[0],amount:x[1],paid:x[2],due:x[3]||null})),
        final_count_due:vi.finalDue||null,final_count_sent:vi.final||+lsGet('coupleFinalN')||null,menu_approved:!!(vi.menuOk||lsGet('coupleMenuOk')),
        evening_schedule:(vi.sched||[]).map(x=>x[0]+' '+x[1]),contract:vi.ctr?(vi.ctr.done?'חתום':'מחכה לחתימה'):'לא נשלח באפליקציה'});
      const ext=(Array.isArray(vi.ext)?vi.ext:[]).filter(Array.isArray); if(ext.length) o.added_after_quote=ext.map(x=>({what:x[0],amount:x[1],quantity:x[2]||undefined}));
      if(vi.hrs) o.hours={start:vi.hrs[0],end:vi.hrs[1]};
      if(vi.bar){ const r=Offer.REQ.find(x=>x.id==='bar'), p=r&&r.packs.find(x=>x.name===vi.bar); o.bar=p?{package:p.name,includes:p.desc}:{package:vi.bar,includes:'הפירוט לא רשום באפליקציה'} }
      const t=vi.tst; if(t&&t.d) o.tasting={date:t.d,from:t.f,to:t.t,choices_allowed:(t.m||[]).map(m=>m[1]+': '+m[4])};
      if(vi.q){ const S=Offer.state(); o.quote={menu:Offer.MENU.map(m=>m.name+': '+((S.menu[m.id]||{}).n||m.base)),kashrut:(C.kash||{}).name||null,
          paid_extras:C.adj.filter(a=>a.mode==='paid'&&a.rid!=='bar').map(a=>({what:a.name,amount:a.value})),gifts:C.adj.filter(a=>a.mode==='gift').map(a=>a.name)};
        const T=V.terms||{}; o.quote_terms=['vat','extraGuest','reserve','extraHour','methods','installments','indexed'].map(k=>T[k]).filter(Boolean) } }
    /* תצוגה לדוגמה: אין משרד מחובר, ולכן הנתונים באים מהצעת הדוגמה שבמסך */
    if(!LIVE){ const bar=C.adj.find(a=>a.rid==='bar'), S=Offer.state(), D=(o,k,v)=>{ if(o[k]==null||o[k]==='') o[k]=v }; const due=new Date(EVENT); due.setDate(due.getDate()-10);
      D(o,'guests_agreed',C.billable); D(o,'price_agreed',C.total); D(o,'final_count_due',iso(due)); D(o,'hours',{start:S.hours.start,end:S.hours.end}); if(bar) D(o,'bar',{package:bar.pack.name,includes:bar.pack.desc});
      D(o,'quote',{menu:Offer.MENU.map(m=>m.name+': '+((S.menu[m.id]||{}).n||m.base)),kashrut:(C.kash||{}).name||null}); D(o,'terms',V.terms||{}) }
    else if(vi&&vi.q) o.terms=V.terms||{};
    o.facilities=Offer.FAC.map(f=>f.name+': '+f.v+(f.note?' ('+f.note+')':''));
    o.vendors=hallCats().map(c=>({field:c.name||VDEF[c.id],list:c.list.map(v=>({name:v.name,type:v.type,price_from:v.lo,price_to:v.hi,includes:v.incl,available_on_date:{free:'פנוי',few:'מעט תאריכים',busy:'תפוס'}[v.avail]||'לא ידוע',hall_says:v.rec||undefined}))}));
    return o }
  /* התקציב מתוך שאלון הפתיחה. open = מה שעוד לא נסגר, עם הסכום שמתוכנן עכשיו */
  function budget(){ const p=P(); if(!p) return null; const now=Start.split(p)||{}, closed=Object.assign({},p.closed); Object.keys(vclosed).forEach(k=>{ if(vclosed[k]&&vcat[k]) closed[k]=vcat[k] }); const fix={}; Object.keys(p.fix||{}).forEach(k=>{ if(k!=='hall'&&closed[k]==null&&now[k]!=null) fix[k]=+p.fix[k]||0 });
    const open=Object.keys(now).filter(k=>k!=='hall'&&closed[k]==null&&fix[k]==null), sum=Object.values(closed).concat(Object.values(fix)).reduce((s,v)=>s+(+v||0),0), L=k=>Start.label(k);
    return {total:p.total,hall:p.hall,left:Math.max(0,p.total-p.hall-sum),guests:p.guests,top:(p.top||[]).map(L),save:(p.save||[]).map(L),note:p.note||'',
      closed:Object.keys(closed).map(k=>({what:L(k),amount:closed[k]})),fixed:Object.keys(fix).map(k=>({what:L(k),amount:fix[k]})),open:open.map(k=>({k,name:L(k),now:now[k]}))} }
  function facts(){ const o=openByUrgency(), b=budget(), f={couple:NAMES,wedding_date:iso(EVENT),wedding_day:new Date(EVENT).toLocaleDateString('he-IL',{weekday:'long'}),days_left:days,hall:hall(),
      open_tasks:o.slice(0,25).map(x=>({task:x.n,due:iso(x.due),status:{late:'באיחור',now:'דחוף'}[lvl(x)]||'בהמשך',why:x.why||undefined})),done_tasks:TASKS.filter(x=>x.done).map(x=>x.n),
      closed_vendors:Object.keys(vclosed).filter(k=>vclosed[k]).map(k=>({field:vLabel(k),name:vclosed[k],price:vcat[k]||null})),
      rsvp:{invited:GUESTS.reduce((a,g)=>a+(g.n||1),0),coming:yesPeople()}};
    if(b) f.budget=b; return f }

  /* הסכומים של ה-AI מותאמים כאן בדיוק למה שנשאר, כך שמה שהזוג רואה הוא מה שיישמר */
  function fit(split,b){ const m={}; b.open.forEach(x=>m[x.k]=0); split.forEach(x=>{ if(x.k in m) m[x.k]=Math.max(0,+x.amt||0) });
    const ks=Object.keys(m), s=ks.reduce((a,k)=>a+m[k],0); if(!ks.length||!s||b.left<=0) return null;
    ks.forEach(k=>m[k]=Math.round(m[k]/s*b.left/100)*100); const big=ks.reduce((a,k)=>m[k]>m[a]?k:a,ks[0]); m[big]+=b.left-ks.reduce((a,k)=>a+m[k],0); return m[big]<0?null:m }

  /* ---------- תשובות מוכנות ----------
     לתצוגה לדוגמה, ולזמן שבו ה-AI לא זמין. כל תשובה נבנית מהנתונים האמיתיים שבאפליקציה. מה שלא ידוע הולך לאולם. */
  const day=s=>fd(pdk(s)), row=a=>a.join('\n'), toHall=(answer,hall_msg)=>({answer,hall_msg,action:'hall',split:[]}), say=(answer,action)=>({answer,action:action||'none',hall_msg:'',split:[]});
  const FIELD=[['cam',/צלם|צילום|צלמ|וידאו/],['dj',/די ?ג|dj|תקליטן|מוזיקה/i],['fl',/פרח|זר /],['des',/עיצוב|מעצב/],['makeup',/איפור|מאפר|שיער/],['dress',/שמל/],['suit',/חליפ/],['rings',/טבעות/]];
  const PLACE=[['parking',/חני/],['access',/נגיש|כיסא גלגלים|מעלית/],['rain',/גשם|קירוי/],['shelter',/ממ"?ד|מקלט|מוגן|אזעק/],['suite',/חדר (חתן|כלה)|להתארגן/],['yichud',/ייחוד/],['safe',/כספת|מעטפות/],['gen',/גנרטור|הפסקת חשמל/],['smoke',/עישון|לעשן/],['garden',/גן |גינה|בחוץ/],['excl',/אירוע נוסף|עוד אירוע|לבד באולם|בלעדיות/]];
  const RULE=[
    [/חל(ק|וק|קו).*תקציב|תקציב.*(חל(ק|וק)|לפזר|לתכנן)|לפזר/,(q,f)=>{ const b=f.budget; if(!b) return say('כדי לחלק את התקציב נכון אני צריך לדעת כמה התקציב ומה חשוב לכם. ממלאים את שאלון הפתיחה, וחוזרים אליי.','quiz');
        if(b.left<=0||!b.open.length) return say('לפי מה שרשום לא נשאר סכום לחלק. אפשר להגדיל את התקציב הכולל במסך התקציב, או לעבור על מה שכבר נסגר.','budget');
        if(b.fixed.length&&b.open.every(x=>x.k==='other')) return say('את כל הסכומים כבר קבעתם בעצמכם, אז אין לי מה לשנות. כדי שאציע חלוקה חדשה, לוחצים על "חלוקה מחדש" במסך התקציב.','budget');
        return {answer:'אחרי האולם'+(b.closed.length?(b.fixed.length?', ':' ו')+'מה שכבר סגרתם':'')+(b.fixed.length?' והסכומים שקבעתם בעצמכם':'')+' נשארו '+fmt(b.left)+' לחלק.'+(b.top.length?' נתתי יותר למה שחשוב לכם: '+b.top.join(', ')+'.':'')+(b.save.length?' חסכתי ב: '+b.save.join(', ')+'.':'')+' זו הצעה לתכנון, ולא מחירים של ספקים.',action:'budget',hall_msg:'',
          split:b.open.map(x=>({k:x.k,amt:x.now,why:b.top.includes(x.name)?'חשוב לכם':b.save.includes(x.name)?'ביקשתם לחסוך כאן':''}))} }],
    [/הנחה|להוזיל|יותר זול|להוריד.*מחיר/,()=>toHall('על מחיר והנחות רק האולם מחליט. אפשר לשלוח לו את הבקשה מכאן.','היי, רצינו לבדוק אם יש אפשרות לשיפור במחיר של האירוע שלנו. תודה!')],
    [/לבטל|ביטול|לדחות|לשנות.*תאריך|תאריך.*(אחר|לשנות)/,()=>toHall('ביטול או שינוי תאריך תלויים בחוזה שלכם עם האולם, ולכן כדאי לבדוק ישירות מולו.','היי, רצינו להבין מה התנאים לשינוי תאריך או לביטול לפי החוזה שלנו. תודה!')],
    [/(כמות|מספר|כמה).*(אורח|מוזמ|סופי)|(אורח|מוזמ).*(לשנות|להוסיף|להוריד|סופי|פחות|יותר)|(לשנות|להוסיף|להוריד|להזמין).*(כמות|אורח|מוזמ)/,(q,f)=>{ const h=f.hall; if(h.final_count_sent) return toHall('הכמות הסופית שרשומה היא '+h.final_count_sent+' אורחים. שינוי עכשיו מתאמים ישירות עם האולם.','היי, רצינו לעדכן את הכמות הסופית של האורחים. זה עוד אפשרי?');
        return h.final_count_due?say('את הכמות הסופית מוסרים לאולם עד '+day(h.final_count_due)+'. עד אז מתאמים איתו כל שינוי.'+(h.guests_agreed?' כרגע רשומים '+h.guests_agreed+' מוזמנים.':''),'hall'):null }],
    [/בר(?![א-ת])|אלכוהול|שתיי?ה|משקאות|וויסקי|קוקטייל/,(q,f)=>{ const b=f.hall.bar; return b&&!/לא רשום/.test(b.includes)?say('סגרתם '+(b.package||'')+'. מה כלול: '+b.includes):null }],
    [/טעימות/,(q,f)=>{ const t=f.hall.tasting; return t&&t.date?say('ערב הטעימות שלכם ב-'+day(t.date)+(t.from?' בשעה '+t.from:'')+'. באותו ערב הבחירה נפתחת באפליקציה.'):null }],
    [/כשר/,(q,f)=>{ const k=f.hall.quote&&f.hall.quote.kashrut; return k?say('הכשרות שנבחרה בהצעה שלכם: '+k+'.'):null }],
    [/תפריט|מנות|אוכל|סלטים|עיקריות|קינוח/,(q,f)=>{ const x=f.hall.quote; return x&&x.menu?say('לפי ההצעה אתם בוחרים:\n'+row(x.menu)):null }],
    [/תשלום|לשלם|שילמנו|יתרה|חייבים|מקדמה/,(q,f)=>{ const h=f.hall; if(h.balance==null) return h.price_agreed?say('המחיר שסוכם עם האולם הוא '+fmt(h.price_agreed)+'. את מועדי התשלום רואים במסך "האולם שלכם".','hall'):null; if(h.balance<=0) return say('הכול שולם לאולם. אין יתרה.');
        const p=h.next_payment; return say('שילמתם '+fmt(h.paid)+' מתוך '+fmt(h.price_agreed)+', ונשארו '+fmt(h.balance)+'.'+(p?' התשלום הבא: '+fmt(p.amount)+(p.due?' עד '+day(p.due):'')+'.':''),'hall') }],
    [/כמה.*(ימים|זמן)|מתי.*(חתונה|אירוע)/,(q,f)=>say('החתונה ב-'+fd(EVENT)+', בעוד '+f.days_left+' ימים.')],
    [/כמה.*(נשאר|תקציב)|תקציב/,(q,f)=>f.budget||!LIVE||leftNow()?say('נשארו '+fmt(leftNow())+' מתוך תקציב של '+fmt(BUDGET)+'.','budget'):null],
    [/שעה נוספת|להאריך/,(q,f)=>f.hall.terms&&f.hall.terms.extraHour?say(f.hall.terms.extraHour):null],
    [/שע(ה|ות)|מתי.*(מתחיל|נגמר|מסתיים)|לו"?ז/,(q,f)=>{ const h=f.hall.hours; return h?say('האירוע מתחיל ב-'+h.start+' ומסתיים ב-'+h.end+'.'):null }],
    [/דחוף|מה.*(עכשיו|לעשות|נשאר)|משימ|מאיפה.*מתחיל/,(q,f)=>{ const o=f.open_tasks.slice(0,3); return o.length?say('הדברים הבאים לפי הסדר:\n'+row(o.map(x=>x.task+', עד '+day(x.due)+(x.status==='באיחור'?' (באיחור)':''))),'tasks'):say('סיימתם את כל המשימות. כל הכבוד!') }],
    [/אישור.*הגעה|מי מגיע|כמה מגיעים/,(q,f)=>say(f.rsvp.invited?'עד עכשיו אישרו '+f.rsvp.coming+' מתוך '+f.rsvp.invited+' מוזמנים.':'עוד אין מוזמנים ברשימה.','rsvp')],
    [/^(היי|שלום|הי|בוקר טוב|ערב טוב)/,()=>say('היי! מה תרצו לדעת? אפשר לשאול על האולם, על התקציב או על המשימות.')],
    [/תודה|מעולה|אחלה/,()=>say('בשמחה! אני כאן לכל שאלה.')]
  ];
  function local(q,f){ for(const [k,re] of PLACE) if(re.test(q)){ const x=Offer.FAC.find(y=>y.k===k); if(x) return say(x.name+': '+x.v+(x.note?'. '+x.note:'')+'.') }
    const w=/עזרו לי עם: (.+)/.exec(q), t=w&&TASKS.find(x=>x.n===w[1]); if(t) return say(t.n+', עד '+fd(t.due)+'.'+(t.why?' '+t.why:'')+(t.d?'\n'+t.d:''),'tasks');
    for(const [re,fn] of RULE.slice(0,1)) if(re.test(q)){ const a=fn(q,f); if(a) return a }
    const v=FIELD.find(x=>x[1].test(q)); if(v){ const c=f.hall.vendors.find(x=>x.field===VDEF[v[0]]), got=vclosed[v[0]]; if(got) return say('כבר סגרתם '+vLabel(v[0])+': '+got+(vcat[v[0]]?', '+fmt(vcat[v[0]]):'')+'.','vendors');
      return c?say('אלה הספקים שעובדים עם '+VN+':\n'+row(c.list.map(x=>x.name+', '+fmt(x.price_from)+' עד '+fmt(x.price_to))),'vendors'):say('בתחום הזה אין ספק שעובד עם '+VN+', ואני ממליץ רק על ספקים של האולם. כשתסגרו מישהו, רושמים אותו במסך "ספקים" והתקציב מתעדכן.','vendors') }
    for(const [re,fn] of RULE.slice(1)) if(re.test(q)){ const a=fn(q,f); if(a) return a } return null }

  /* ---------- השיחה ---------- */
  /* בלי ה-AI המלווה עונה מתשובות מוכנות, שנבנות מהנתונים של הזוג */
  const E={off:'המלווה עוד לא מחובר. בינתיים הכפתורים שלמטה עובדים, ואת האולם אפשר לשאול במסך "האולם שלכם".',month:'הגעתם למספר השאלות של החודש. הכפתורים שלמטה ממשיכים לעבוד, ואת האולם אפשר לשאול במסך "האולם שלכם".',
    slow:'רגע אחד, יותר מדי שאלות ברצף. נסו שוב בעוד חצי דקה.',who:'לא הצלחתי לזהות את הקוד שלכם. בקשו מהאולם קוד חדש.',net:'אין כרגע חיבור לאינטרנט. נסו שוב כשהחיבור יחזור.',
    busy:'לא הצלחתי לענות עכשיו. נסו שוב בעוד רגע.'};
  E.day=E.busy; const PEND={}; let n=0;
  const html=t=>esc(String(t).replace(/\*\*/g,'').replace(/₪ /g,'₪\u00a0')).replace(/\n+/g,'<br>');
  /* מוסיף הודעה גם אם עברו בינתיים למסך אחר: היא תחכה בצ'אט */
  function put(h){ const d=bot(h); if(d) return d; const x=document.createElement('div'); x.className='m bot'; x.innerHTML=`<span class="mav"><svg viewBox="0 0 24 24">${CI.spark}</svg></span><div class="bd">${h}</div>`; keep.push(x); return x }
  function drop(d){ if(!d) return; d.remove(); const i=keep.indexOf(d); if(i>=0) keep.splice(i,1) }
  const card=(id,title,body,ok)=>`<div class="act" data-aic="${id}"><small>הצעה · ממתינה לאישור שלכם</small><b>${title}</b>${body}<div class="bt"><button data-ai="ok" style="background:var(--accent);border-color:var(--accent);color:#fff">${ok}</button><button data-ai="no">לא עכשיו</button></div><div class="st"></div></div>`;
  const GO={hall:'לשיחה עם האולם',budget:'למסך התקציב',tasks:'למשימות',vendors:'לספקים',rsvp:'לאישורי הגעה'};
  function show(r,b){ let h=html(r.answer), m=r.split&&r.split.length&&b?fit(r.split,b):null;
    if(m){ const id='a'+(++n), why={}; r.split.forEach(x=>why[x.k]=x.why); PEND[id]={split:m};
      h+=card(id,'חלוקה מוצעת · '+fmt(b.left),`<div class="vcs">${b.open.map(x=>`<div class="vcm" style="cursor:default"><div>${esc(x.name)}${why[x.k]?`<br><small style="margin:0;font-weight:400;color:var(--muted)">${esc(why[x.k])}</small>`:''}</div><span style="white-space:nowrap">${fmt(m[x.k])}</span></div>`).join('')}</div>`,'לשמור בתקציב') }
    if(r.hall_msg){ const id='a'+(++n); PEND[id]={msg:r.hall_msg}; h+=card(id,'לשלוח את השאלה לאולם?',`<p>${html(r.hall_msg)}</p>`,'שליחה לאולם') }
    else if(!m){ if(r.action==='quiz'&&window.Start&&Start.open) h+='<div style="margin-top:8px"><button class="pill" data-ai="quiz">לשאלון</button></div>'; else if(GO[r.action]) h+=`<div style="margin-top:8px"><button class="pill" data-go="${r.action}">${GO[r.action]}</button></div>` }
    put(h) }
  const ready=(q,f)=>local(q,f)||toHall('על זה אין לי תשובה בנתונים שלכם. אפשר לשלוח את השאלה לאולם.',q);
  async function ask(t){ if(chatState.busy) return; const q=String(t).trim().slice(0,600); me(esc(q)); const c=cid();
    chatState.busy=true; const w=put('<span class="dots" role="status" aria-label="המלווה כותב"><i></i><i></i><i></i></span>'); let r=null, b=null;
    try{ const f=facts(); b=f.budget||null; await probe(); if(!on){ await new Promise(z=>setTimeout(z,900)); r=ready(q,f) } else { TELS=[]; const F=hide(f), H=HIST.slice(-8).map(hide); r=await post({c,q:hide(q),h:H,f:F}); if(r&&r.answer){ r.answer=back(r.answer); r.hall_msg=back(r.hall_msg) } if(r&&r.e&&r.e!=='who'&&r.e!=='slow') r=local(q,f)||(r.e==='off'?ready(q,f):r) } }
    catch(e){ try{ r=local(q,facts()) }catch(x){} r=r||{e:navigator.onLine===false?'net':'busy'} }
    drop(w); chatState.busy=false; mark();
    if(!r||r.e||!r.answer){ put(E[r&&r.e]||E.busy); return }
    HIST.push([0,q],[1,r.answer]); show(r,b) }

  document.addEventListener('click',e=>{ const x=e.target.closest('[data-ai]'); if(!x) return; if(x.dataset.ai==='quiz'){ Start.open(); return }
    const c=x.closest('[data-aic]'), p=PEND[c.dataset.aic]; if(!p) return; delete PEND[c.dataset.aic]; let s='בסדר, לא שיניתי דבר.';
    if(x.dataset.ai==='ok'){ if(p.split){ let ok=true; try{ ok=!!Start.apply(p.split) }catch(err){ ok=false } s=ok?'נשמר בתקציב ✓':'השמירה לא הצליחה. התקציב לא השתנה.' }
      else if(!cid()) s='בתצוגה לדוגמה לא נשלחת הודעה אמיתית.'; else { const L=myMsgs(); L.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:p.msg,at:Date.now(),f:1}); lsSet('myMsgs',JSON.stringify(L.slice(-60))); msgPush(); s='נשלח לאולם ✓ התשובה תופיע במסך "האולם שלכם".' } }
    c.classList.add('done'); c.querySelector('.st').textContent=s });

  S.free=ask; S.aiBar=()=>ask('מה כולל הבר שלנו?'); S.aiCount=()=>ask('עד מתי אפשר לשנות את מספר האורחים?'); S.aiSplit=()=>ask('חלקו לנו את התקציב לפי מה שחשוב לנו');
  { QUICK.splice(1,0,['מה כולל הבר?','aiBar'],['עד מתי אפשר לשנות כמות?','aiCount']); if(window.Start) QUICK.splice(1,0,['חלוקת התקציב','aiSplit']) }
  const TAG='<span id="aiTag" style="display:inline-block;background:var(--sand);color:var(--muted);border-radius:999px;padding:2px 9px;margin-inline-start:6px;font:500 .78rem var(--sans)"></span>';
  let told=false; async function mark(){ await probe(); if(!$('msgs')) return; const t=document.querySelector('.chead b'); if(on){ if($('aiTag')) $('aiTag').remove() } else { if(t&&!$('aiTag')) t.insertAdjacentHTML('beforeend',TAG); if($('aiTag')) $('aiTag').textContent=sim?'הדמיה':'בלי AI כרגע' }
    if(on&&!told){ told=true; bot('אפשר לשאול אותי כל דבר על החתונה. אני עונה בעזרת AI ויכול לטעות, אז דברים חשובים בודקים מול האולם. לא כותבים כאן מספר זהות או פרטי אשראי.') } }
  const init=window.initChat; window.initChat=function(){ init(); mark() };
  window.AI={ask,facts,fit,local,real:()=>on,split(){ tab='ai'; render(); setTimeout(S.aiSplit,250) }};
  if(tab==='ai') render();
})();
