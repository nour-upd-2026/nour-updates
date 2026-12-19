(function(){

/* حارس «بدون نت» مركزي: أي محاولة شبكة في التطبيق تترفض لو المفتاح شغال */
(function(){ try{ var _f=window.fetch; if(!_f||_f.__ftoff) return;
  var w=function(u,o){ var off=false; try{ off=JSON.parse(localStorage.getItem('feat.offline')||'false')===true; }catch(e){}
    if(off) return Promise.reject(new Error('offline-mode')); return _f.apply(window,arguments); };
  w.__ftoff=1; window.fetch=w; }catch(e){} })();
'use strict';
var view=document.getElementById('view'),titleEl=document.getElementById('title'),backBtn=document.getElementById('backBtn');
var stack=[];
function esc(s){return String(s).replace(/@(\d+):(\d+)/g,function(m,a,b){var sn=window.SURA_NAMES||[],su=+a;return (su>=1&&su<=sn.length)?('سورة '+sn[su-1]+' — الآية '+arD(b)):m;}).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ar(n){return Number(n).toLocaleString('ar-EG');}
function arD(s){return String(s).replace(/[0-9]/g,function(d){return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d);});}
function arVer(t){return String(t).replace(/[0-9]/g,function(d){return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d);}).replace(/\./g,'\u066B');}
function R(fn,route){try{fn.__route=route;}catch(e){}return fn;}
function goR(route,label){return go(R(function(v){resolveRoute(route)(v);},route),label);}
function go(fn,label){stack.push({fn:fn,label:label,route:(fn&&fn.__route)||null,scroll:0});savePath();if(stack.length>1){try{history.pushState({d:stack.length},'');}catch(e){}}render();}
function back(){if(stack.length>1){try{history.back();}catch(e){stack.pop();render(true);}}}
backBtn.onclick=back;
function render(keep){var cur=stack[stack.length-1];if(!cur)return;window.__readCtx=null;titleEl.textContent=cur.label;backBtn.classList.toggle('hidden',stack.length<=1);view.innerHTML='';cur.fn(view);if(keep){window.scrollTo(0,cur.scroll||0);}else{cur.scroll=0;window.scrollTo(0,0);}}
function savePath(){try{localStorage.setItem('deeni.path',JSON.stringify(stack.map(function(s){return {label:s.label,route:s.route,scroll:s.scroll||0};})));}catch(e){}}
function resolveRoute(r){
  if(!r)return home;
  switch(r.t){
    case 'listScreen':return function(v){listScreen(v,r.k,r.only,r.label);};
    case 'sectionQuiz':return function(v){sectionQuiz(v,r.k,r.p,r.label);};
    case 'readCards':return function(v){readCards(v,r.k,r.p,r.label);};
    case 'listAll':return function(v){listAll(v,r.k,r.ids,r.label);};
    case 'readMenu':return readMenu;
    case 'cardsView':return cardsView;
    case 'quizMenu':return quizMenu;
    case 'storyList':return storyList;
    case 'storyView':return function(v){storyView(v,STORIES[r.i]);};
    case 'surahList':return surahList;
    case 'surahView':return function(v){surahView(v,r.s);};
    case 'tafSuraList':return tafSuraList;
    case 'tafSuraView':return function(v){tafSuraView(v,r.s);};
    case 'tbSuraList':return tbSuraList;
    case 'tbSuraView':return function(v){tbSuraView(v,r.s);};
    case 'updateView':return updateView;
    default:return home;
  }
}
window.addEventListener('popstate',function(e){var d=(e.state&&e.state.d)||1;if(d<stack.length){stack.length=d;render(true);savePath();}});
var __scT=null;
window.addEventListener('scroll',function(){if(__scT)return;__scT=setTimeout(function(){__scT=null;var cur=stack[stack.length-1];if(cur)cur.scroll=window.scrollY||0;if(window.__readCtx){try{window.__readCtx();}catch(e){}}},160);},{passive:true});
function el(html){var d=document.createElement('div');d.innerHTML=html.trim();return d.firstChild;}
function _vref(t){if(typeof t!=='string'||t.charAt(0)!=='@')return t;var m=/^@(\d+):(\d+)$/.exec(t);if(!m)return t;var sn=window.SURA_NAMES||[];var su=+m[1];if(su>=1&&su<=sn.length)return 'سورة '+sn[su-1]+' — الآية '+arD(m[2]);return t;}
var MCQ_BANK=[],CARDS=[],QS=[],STORYQ=[],MCQ_READY=false;
function cardInfoHTML(q){
  var h='';
  if(q.details)h+='<div class="dsec"><b>تفاصيل</b><div>'+esc(q.details)+'</div></div>';
  if(q.meaning)h+='<div class="dsec"><b>المعنى \u2014 تفسير السعدي</b><div>'+esc(q.meaning)+'</div></div>';
  if(q.explain)h+='<div class="dsec"><b>الدليل</b><div>'+esc(q.explain)+'</div></div>';
  if(q.src)h+='<div class="dsec"><b>المصدر</b><div>'+esc(q.src)+'</div></div>';
  return h;
}
function buildBank(){
  var out=[];
  var K=window.MCQ_K||{},SEC=window.SECTIONS||{};
  function keyNum(k){var m=/(\d+)/.exec(k);return m?parseInt(m[1],10):-1;}
  Object.keys(K).sort(function(a,b){var d=keyNum(a)-keyNum(b);return d?(d>0?1:-1):(a<b?-1:(a>b?1:0));}).forEach(function(kind){
    var o=K[kind],S=o.s,sk=SEC[kind];
    for(var i=0;i<o.r.length;i++){var r=o.r[i];
      var kd=(kind.indexOf('cards')===0)?'cards':kind;
      out.push({kind:kd,q:S[r[1]],answer:S[r[2]],wrong:r[3].map(function(j){return S[j];}),explain:r[4]>=0?_vref(S[r[4]]):'',s:r[5]>0?r[5]:undefined,topic:(r[6]>=0&&S[r[6]]!=null)?S[r[6]]:'',src:(r[6]>=0&&S[r[6]]!=null)?S[r[6]]:'',details:(r.length>7&&r[7]>=0)?S[r[7]]:'',meaning:(r.length>8&&r[8]>=0)?S[r[8]]:'',sec:sk?[sk[i*2],sk[i*2+1]]:null});
    }
  });
  out.forEach(function(x){if(x.answer)x.answer=_vref(x.answer);if(x.wrong)x.wrong=x.wrong.map(_vref);});
  MCQ_BANK=out;
  CARDS=MCQ_BANK.filter(function(x){return x.kind==='cards';});
  QS=MCQ_BANK.filter(function(x){return x.kind!=='cards'&&x.kind!=='stories';});
  STORYQ=MCQ_BANK.filter(function(x){return x.kind==='stories'||x.kind==='story';});
  MCQ_READY=true;
}
var CARD_KINDS=['cards_32','cards_0','cards_1','cards_2','cards_3','cards_4','cards_5','cards_6','cards_7','cards_8','cards_9','cards_10','cards_11','cards_12','cards_13','cards_14','cards_15','cards_16','cards_17','cards_18','cards_19','cards_20','cards_21','cards_22','cards_23','cards_24','cards_25','cards_26','cards_27','cards_28','cards_29','cards_30','cards_31'];
var QKINDS=(window.CARDS_ONLY?CARD_KINDS.concat(['ag_400']):CARD_KINDS.concat(['meaning','tafsir','facts','sura','blank','story','stories','ag_400']));
try{window.QKINDS=QKINDS;}catch(e){}
var _mcqLoading=false,_mcqCbs=[],_mcqProg=null,_mcqTodo=[],_mcqTotal=0,_mcqDone=0,_mcqBad=null;
function ensureMCQ(cb,prog){
  if(MCQ_READY){if(typeof cb==='function')cb();return;}
  if(typeof prog==='function')_mcqProg=prog;
  if(typeof cb==='function')_mcqCbs.push(cb);
  if(_mcqLoading)return;
  _mcqLoading=true;
  var have=window.MCQ_K?Object.keys(window.MCQ_K).length:0;
  if(have>=QKINDS.length){_finishMCQ(null);return;}
  _mcqTodo=QKINDS.filter(function(k){return !(window.MCQ_K&&window.MCQ_K[k]);});
  _mcqTotal=QKINDS.length;_mcqDone=QKINDS.length-_mcqTodo.length;_mcqBad=null;
  if(_mcqProg)_mcqProg(_mcqDone,_mcqTotal);
  _mcqBatch();
}
function _mcqBatch(){
  var chunk=_mcqTodo.splice(0,3);
  if(!chunk.length){_finishMCQ(_mcqBad);return;}
  var left=chunk.length;
  chunk.forEach(function(k){
    var sc=document.createElement('script');
    sc.src='data/q/'+k+'.js';
    sc.onload=function(){_mcqDone++;if(_mcqProg)_mcqProg(_mcqDone,_mcqTotal);if(--left===0)_mcqBatch();};
    sc.onerror=function(){_mcqBad=new Error(k);_mcqDone++;if(_mcqProg)_mcqProg(_mcqDone,_mcqTotal);if(--left===0)_mcqBatch();};
    document.body.appendChild(sc);
  });
}
function _finishMCQ(err){
  _mcqLoading=false;var e2=err;
  if(!e2){try{buildBank();}catch(e){e2=e;}}
  var cbs=_mcqCbs;_mcqCbs=[];_mcqProg=null;
  cbs.forEach(function(f){try{f(e2);}catch(e){}});
}
var COUNTS=window.COUNTS||{q:0,cards:0};
var TAFSIR=window.TAFSIR||{};

function hasTafsir(){try{return !!(window.TAFSIR&&Object.keys(TAFSIR).length>0);}catch(e){return false;}}
function home(v){
  if(window.CARDS_ONLY){homeCards(v);return;}
  var g='<div class="grid">'+
   '<button type="button" class="tile" data-a="quran">القرآن<small>'+ar(114)+' سورة · '+ar(6236)+' آية</small></button>'+
   '<button type="button" class="tile" data-a="quiz">الأسئلة<small>'+ar(COUNTS.q)+' سؤال</small></button>'+
   '<button type="button" class="tile" data-a="stories">القصص<small>'+ar(STORIES.length)+' قصة</small></button>'+
   '<button type="button" class="tile" data-a="cards">المراجعة<small>'+ar(COUNTS.cards)+' كارت مراجعة</small></button>';
  if(hasTafsir()){
    g+='<button type="button" class="tile" data-a="tafsir">التفسير<small>'+ar(TAFBOOKS.length)+' كتب · '+ar(6236)+' آية</small></button>'+
       '<button type="button" class="tile" data-a="tb">كتب التفسير<small>'+ar(TBMETA.length)+' كتب كاملة · تُفتح عند الطلب</small></button>';
  }
  if(!window.TRIAL){g+='<button type="button" class="tile" data-a="upd">تحديث الواجهة<small>إصدار '+arVer(curVer())+'</small></button>';}
  g+='</div>';
  v.appendChild(el(g));
  v.appendChild(el('<div class="hint">إجمالي البنك '+ar(COUNTS.q)+' سؤال (منها '+ar(COUNTS.cards)+' كارت مراجعة). التطبيق يعمل بدون إنترنت.</div>'));
  v.querySelectorAll('[data-a]').forEach(function(t){t.onclick=function(){
    var a=t.getAttribute('data-a');
    if(a==='quran')goR({t:'surahList'},'القرآن');
    if(a==='quiz')goR({t:'quizMenu'},'الأسئلة');
    if(a==='stories')goR({t:'storyList'},'القصص');
    if(a==='cards')goR({t:'cardsView'},'المراجعة');
    if(a==='read')goR({t:'readMenu'},'وضع القراية');
    if(a==='tafsir')goR({t:'tafSuraList'},'التفسير');
    if(a==='tb')goR({t:'tbSuraList'},'كتب التفسير');
    if(a==='upd')goR({t:'updateView'},'تحديث الواجهة');
  };});
}

var SEC_NAME={};(function(){var m=window.SECMETA;if(m&&m.k)m.k.forEach(function(x){SEC_NAME[x[0]]=x[1];});})();
function homeCards(v){
  if(window.HOME_new){window.HOME_new(v);return;}
  setTheme(null);
  var secs=(window.SECMETA&&window.SECMETA.k)||[];
  var g='<div class="grid">';
  var ic={1:'\u25A3',2:'\u2630',3:'\u270E',4:'\u2726',5:'\u275D',6:'\u26E9',7:'\u2721',8:'\u2637',9:'\u265F',10:'\u2764',11:'\u26F0',12:'\u2727',0:'\u25C6'};
  if(window.FT_openSearch)g+='<button type="button" class="tile" data-a="ftsearch">بحث<small>في كل الأسئلة</small></button>';
  var cl={1:'#4aa8ff',2:'#25d08c',3:'#b06bff',4:'#f0b429',5:'#38bdf8',6:'#f472b6',7:'#fbbf24',8:'#22d3ee',9:'#a3e635',10:'#fb7185',11:'#94a3b8',12:'#c084fc',0:'#ff8a5c'};
  secs.forEach(function(x){
    var c=cl[x[0]]||'#25d08c';
    g+='<button type="button" class="tile" data-sec="'+x[0]+'">'+esc(x[1])+'<small data-cnt="'+x[0]+'">…</small></button>';
  });
  g+='<button type="button" class="tile" data-a="cardsq">اختبار سريع<small>'+quizLenLabel()+'</small></button>';
  g+='<button type="button" class="tile" data-a="cards">المراجعة<small>كارت كارت</small></button>';
  g+='<button type="button" class="tile" data-a="read">وضع القراية<small>المحتوى كلام متواصل</small></button>';
  g+='<button type="button" class="tile" data-a="content">المحتوى<small>الإصدار الحالي '+arVer(curVer())+'</small></button>';
  g+='<button type="button" class="tile" data-a="verify">تحقق<small>من وجود تحديث جديد</small></button>';
  if(!window.TRIAL){g+='<button type="button" class="tile" data-a="upd">تحديث المحتوى<small>إصدار '+arVer(curVer())+'</small></button>';}
  g+='</div>';
  v.innerHTML='';
  v.appendChild(el(g));
  v.appendChild(el('<div class="hint" id="homeHint">…</div>'));
  /* الأعداد من البنك الفعلي بعد ما الباكات تتحمّل — مش من أرقام SECMETA المعلنة */
  ensureMCQ(function(err){
    if(err)return;
    var byCat={},bySec={},i,c;
    for(i=0;i<MCQ_BANK.length;i++){c=MCQ_BANK[i];if(!c.sec)continue;byCat[c.sec[0]]=(byCat[c.sec[0]]||0)+1;bySec[c.sec[1]]=(bySec[c.sec[1]]||0)+1;}
    var P=(window.SECMETA&&window.SECMETA.p)||[],secN=0;
    for(i=0;i<P.length;i++)if(bySec[P[i][0]])secN++;
    v.querySelectorAll('[data-cnt]').forEach(function(t){var k=parseInt(t.getAttribute('data-cnt'),10);t.textContent=ar(byCat[k]||0)+' سؤال';});
    var h=v.querySelector('#homeHint');
    if(h)h.textContent=ar(MCQ_BANK.length)+' سؤال في '+ar(secN)+' قسم. كل قسم بيتحفظ مكانك فيه لوحده.';
  });
  v.querySelectorAll('[data-sec]').forEach(function(t){t.onclick=function(){
    var k=parseInt(t.getAttribute('data-sec'),10);
    if(k===4){goR({t:'listScreen',k:4},'قصص الأنبياء');return;}
    if(k===5){goR({t:'listScreen',k:5},'حديث');return;}
    if(k===6){goR({t:'listScreen',k:6},SEC_NAME[6]||'الغيبيات');return;}
    goR({t:'sectionQuiz',k:k,p:null,label:null},SEC_NAME[k]||'أسئلة');
  };});
  v.querySelectorAll('[data-a]').forEach(function(t){t.onclick=function(){
    var a=t.getAttribute('data-a');
    if(a==='cards')goR({t:'cardsView'},'المراجعة');
    if(a==='read')goR({t:'readMenu'},'وضع القراية');
    if(a==='cardsq')startQuiz(-1,QUIZ_TIME);
    if(a==='ftsearch'&&window.FT_openSearch)window.FT_openSearch();
    if(a==='upd')goR({t:'updateView'},'تحديث المحتوى');
    if(a==='content')goR({t:'updateView'},'المحتوى');
    if(a==='verify'){goR({t:'updateView'},'تحقق');if(window.FT_checkUpdate)window.FT_checkUpdate();else if(window.Droid){UPD.state='idle';UPD.msg='';UPD.render&&UPD.render();Droid.check();}}
  };});
  /* فتح سريع: مفيش تحميل باكات على شاشة البداية — الباكات بتتحمّل بعد ما الشاشة تظهر أو أول ما تدخل قسم */
  (function(){var pre=function(){try{ensureMCQ(function(){});}catch(e){}};
    if(window.requestIdleCallback){requestIdleCallback(pre,{timeout:1500});}else{setTimeout(pre,300);}})();
}
function jsNorm(s){
  return String(s).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g,'').replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647');
}
function listScreen(v,k,only,label){
  setTheme(k);
  if(!MCQ_READY){v.innerHTML='';var _lh=el('<div class="hint">جاري التحميل…</div>');v.appendChild(_lh);ensureMCQ(function(){listScreen(v,k,only,label);},function(d,t){if(_lh&&_lh.parentNode)_lh.textContent='جاري التحميل… '+ar(d)+' من '+ar(t);});return;}
  v.innerHTML='';
  var secCnt={};
  for(var ci=0;ci<MCQ_BANK.length;ci++){var cs=MCQ_BANK[ci].sec;if(cs&&cs[0]===k){secCnt[cs[1]]=(secCnt[cs[1]]||0)+1;}}
  var ps=((window.SECMETA&&window.SECMETA.p)||[]).filter(function(x){return (secCnt[x[0]]||0)>0;}).map(function(x){return [x[0],x[1],secCnt[x[0]]];});
  var groups=(window.SECGROUPS&&window.SECGROUPS[k])||[];
  var inGroup={};groups.forEach(function(g){g[1].forEach(function(id){inGroup[id]=1;});});
  var show=only?ps.filter(function(x){return only.indexOf(x[0])>=0;}):ps.filter(function(x){return !inGroup[x[0]];});
  var scope=only?only.slice():ps.map(function(x){return x[0];});
  var pal=['#f0b429','#4aa8ff','#25d08c','#b06bff','#fb7185','#22d3ee','#a3e635','#f472b6'];
  var search=el('<input class="search" type="search" placeholder="\u062f\u0648\u0651\u0631 \u0641\u064a \u0627\u0644\u0642\u0633\u0645 \u062f\u0647 \u0628\u0633\u2026" />');
  var startBtn=el('<button class="btn">\u0627\u0628\u062f\u0623 \u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0642\u0633\u0645 \u0643\u0644\u0647</button>');
  var box=el('<div class="list"></div>');
  var res=el('<div class="list"></div>');
  res.style.display='none';
  function drawList(){
    box.innerHTML='';
    if(!only&&groups.length){
      groups.forEach(function(g,gi){
        var cnt=0;ps.forEach(function(x){if(g[1].indexOf(x[0])>=0)cnt+=x[2];});
        if(!cnt)return;
        var r=el('<button type="button" class="row"><span class="t">'+esc(g[0])+'</span><span class="c">'+ar(g[1].length)+' \u0623\u0642\u0633\u0627\u0645 \u00b7 '+ar(cnt)+' \u0633\u0624\u0627\u0644</span></button>');
        r.onclick=(function(gg,nm){return function(){goR({t:'listScreen',k:k,only:gg,label:nm},nm);};})(g[1],g[0]);
        box.appendChild(r);
      });
    }
    show.forEach(function(x,idx){
      var cc=x[0]===99?'#94a3b8':(x[0]===100?'#64748b':pal[idx%pal.length]);
      var r=el('<button type="button" class="row"><span class="t">'+esc(x[1])+'</span><span class="c">'+ar(x[2])+' \u0633\u0624\u0627\u0644</span></button>');
      r.onclick=(function(pp,nm){return function(){goR({t:'sectionQuiz',k:k,p:pp,label:nm},nm);};})(x[0],x[1]);
      box.appendChild(r);
    });
  }
  var scopeAll=false,SPAGE=50,shownN=0,lastHits=[],stmr=null;
  function collect(t){
    var nt=jsNorm(t),hits=[],i,c;
    for(i=0;i<MCQ_BANK.length;i++){
      c=MCQ_BANK[i];
      if(!c.sec)continue;
      if(!scopeAll&&(c.sec[0]!==k||scope.indexOf(c.sec[1])<0))continue;
      if(jsNorm(c.q+' '+(c.answer||'')+' '+(c.explain||'')).indexOf(nt)>=0)hits.push(c);
    }
    return hits;
  }
  function more(){
    var end=Math.min(shownN+SPAGE,lastHits.length),j;
    for(j=shownN;j<end;j++){
      var c=lastHits[j];
      res.appendChild(el('<div class="q"><div class="qt">'+esc(c.q)+'</div><div class="exp">'+esc(c.answer)+(c.explain?' \u2014 '+esc(c.explain):'')+'</div></div>'));
    }
    shownN=end;
    var ob=res.querySelector('.morebtn');if(ob)ob.parentNode.removeChild(ob);
    if(shownN<lastHits.length){
      var b=el('<button type="button" class="btn ghost morebtn">اعرض '+ar(Math.min(SPAGE,lastHits.length-shownN))+' كمان — '+ar(shownN)+' من '+ar(lastHits.length)+'</button>');
      b.onclick=more;res.appendChild(b);
    }
  }
  function drawRes(t){
    if(t.length<2){res.style.display='none';box.style.display='';return;}
    box.style.display='none';res.style.display='';
    ensureMCQ(function(){
      lastHits=collect(t);shownN=0;res.innerHTML='';
      if(!lastHits.length){res.appendChild(el('<div class="hint">مفيش نتايج '+(scopeAll?'في كل الأقسام':'في القسم ده')+'.</div>'));return;}
      res.appendChild(el('<div class="pill">'+ar(lastHits.length)+' نتيجة '+(scopeAll?'في كل الأقسام':'في القسم ده')+'</div>'));
      more();
    });
  }
  search.oninput=function(){if(stmr)clearTimeout(stmr);stmr=setTimeout(function(){stmr=null;drawRes(search.value.trim());},220);};
  var sbar=el('<div class="chips"></div>');
  [['sec','القسم ده'],['all','كل الأقسام']].forEach(function(o){
    var b=el('<button type="button" class="chip'+(o[0]==='sec'?' on':'')+'">'+o[1]+'</button>');
    b.onclick=function(){
      scopeAll=(o[0]==='all');
      sbar.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');});
      b.classList.add('on');
      if(search.value.trim().length>=2)drawRes(search.value.trim());
    };
    sbar.appendChild(b);
  });
  startBtn.onclick=function(){goR({t:'sectionQuiz',k:k,p:(only?only:null),label:(label||'القسم كله')},label||'أسئلة القسم');};
  v.appendChild(sbar);v.appendChild(search);v.appendChild(startBtn);
  if(only&&only.length){var allBtn=el('<button class="btn">\u0642\u0627\u064a\u0645\u0629 \u0628\u0643\u0644 \u062d\u0627\u062c\u0629 \u0639\u0646\u0647</button>');
    allBtn.onclick=(function(ids,nm){return function(){goR({t:'listAll',k:k,ids:ids,label:nm},'قائمة — '+(nm||''));};})(only,label);
    v.appendChild(allBtn);}
  v.appendChild(box);v.appendChild(res);
  drawList();
}
function prophetList(v){ listScreen(v,4); }
function hadithList(v){ listScreen(v,5); }
function secKey(k,p){var v=(p&&p.length&&typeof p!=='number')?p.join('-'):p;return 'deeni.sp.'+k+'.'+(v===null||v===undefined?'x':v);}
function secIndices(k,p){
  var out=[],arr=(p&&p.length&&typeof p!=='number')?p:null;
  for(var i=0;i<MCQ_BANK.length;i++){var s=MCQ_BANK[i].sec;
    if(!s||s[0]!==k)continue;
    if(p===null||p===undefined||(arr?arr.indexOf(s[1])>=0:s[1]===p))out.push(i);}
  return out;
}
function setTheme(k){try{if(k===null||k===undefined)document.body.removeAttribute('data-sec');else document.body.setAttribute('data-sec',String(k));}catch(e){}}
function readCards(v,k,p,label){
  setTheme(k);
  if(!MCQ_READY){v.innerHTML='';var _lh=el('<div class="hint">جاري التحميل…</div>');v.appendChild(_lh);
    ensureMCQ(function(err){if(err){v.innerHTML='';v.appendChild(el('<div class="hint">تعذّر تحميل ملفات البطاقات.</div>'));return;}readCards(v,k,p,label);},
      function(d,t){if(_lh&&_lh.parentNode)_lh.textContent='جاري التحميل… '+ar(d)+' من '+ar(t);});return;}
  var pool=secIndices(k,p),M=pool.length,nm=label||SEC_NAME[k]||'قراية';
  v.innerHTML='';
  if(!M){v.appendChild(el('<div class="hint">مفيش محتوى في القسم ده لسه.</div>'));return;}
  var key='deeni.readpos.'+k+'.'+((p&&p.length&&typeof p!=='number')?p.join('-'):(p===null||p===undefined?'x':p));
  var start=0;try{start=parseInt(localStorage.getItem(key)||'0',10)||0;}catch(e){start=0;}
  if(start<0||start>=M)start=0;
  var PER=15,shown=0;
  var bar=el('<div class="bar"><span>'+esc(nm)+'</span><span class="rdc"></span></div>');
  v.appendChild(bar);
  var list=el('<div class="rdlist"></div>');
  v.appendChild(list);
  var foot=el('<div class="hint"></div>');
  v.appendChild(foot);
  function counter(){var c=bar.querySelector('.rdc');if(c)c.textContent=ar(Math.min(shown,M))+' من '+ar(M);}
  function add(from,to){
    for(var j=from;j<to&&j<M;j++){
      var q=MCQ_BANK[pool[j]];
      var card=el('<div class="q" data-i="'+j+'"><div class="qt">'+esc(q.q)+'</div></div>');
      card.appendChild(el('<div class="fb ok"><span class="mark">\u2713</span><span>'+esc(q.answer)+'</span></div>'));
      var ih=cardInfoHTML(q);if(ih)card.appendChild(el('<div class="info">'+ih+'</div>'));
      list.appendChild(card);
    }
    counter();
  }
  function savePos(i){try{localStorage.setItem(key,String(i));}catch(e){}}
  function topIndex(){
    var cards=list.children,iy=window.scrollY||0,best=0;
    for(var j=0;j<cards.length;j++){
      var t=cards[j].getBoundingClientRect().top+iy-140;
      if(t<=iy)best=j;else break;
    }
    return best;
  }
  function grow(){
    if(shown>=M)return false;
    var from=shown,to=Math.min(shown+PER,M);
    shown=to;add(from,to);
    if(shown>=M)foot.textContent='خلص القسم.';
    return true;
  }
  shown=0;grow();
  if(start>0){
    while(shown<=start&&shown<M)grow();
    setTimeout(function(){
      var c=list.querySelector('[data-i="'+start+'"]');
      if(c){var y=c.getBoundingClientRect().top+(window.scrollY||0)-90;window.scrollTo(0,Math.max(y,0));}
    },80);
  }
  window.__readCtx=function(){
    if(shown<M&&(window.innerHeight+window.scrollY)>(document.documentElement.scrollHeight-700))grow();
    savePos(topIndex());
  };
}
function listAll(v,k,ids,label){
  setTheme(k);
  if(!MCQ_READY){v.innerHTML='';v.appendChild(el('<div class="hint">\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u062d\u0645\u064a\u0644\u2026</div>'));
    ensureMCQ(function(err){if(err){v.innerHTML='';v.appendChild(el('<div class="hint">\u062a\u0639\u0630\u0651\u0631 \u062a\u062d\u0645\u064a\u0644 \u0645\u0644\u0641\u0627\u062a \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062a.</div>'));return;}listAll(v,k,ids,label);});return;}
  var pool=secIndices(k,ids),M=pool.length,nm=label||'\u0642\u0627\u064a\u0645\u0629';
  v.innerHTML='';
  if(!M){v.appendChild(el('<div class="hint">\u0645\u0641\u064a\u0634 \u0645\u062d\u062a\u0648\u0649 \u0641\u064a \u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0629 \u062f\u0647 \u0644\u0633\u0647.</div>'));return;}
  var page=0,PER=60;
  function draw(){
    v.innerHTML='';
    v.appendChild(el('<div class="pill">\u0642\u0627\u064a\u0645\u0629 \u0628\u0643\u0644 \u062d\u0627\u062c\u0629 \u0639\u0646 '+esc(nm)+' \u2014 '+ar(M)+' \u0628\u0646\u062f</div>'));
    v.appendChild(el('<div class="bar"><span>'+esc(nm)+'</span><span>'+ar(Math.min((page+1)*PER,M))+' \u0645\u0646 '+ar(M)+'</span></div>'));
    pool.slice(page*PER,(page+1)*PER).forEach(function(ix,ii){
      var q=MCQ_BANK[ix];
      var row=el('<div class="q"><div class="qt">'+ar(page*PER+ii+1)+'. '+esc(q.q)+'</div><div class="exp">'+esc(q.answer)+'</div></div>');
      v.appendChild(row);
    });
    if((page+1)*PER<M){var nx=el('<button class="btn">\u0643\u0645\u0651\u0644 \u0627\u0644\u0642\u0627\u064a\u0645\u0629</button>');nx.onclick=function(){page++;draw();window.scrollTo(0,0);};v.appendChild(nx);}
    else{v.appendChild(el('<div class="hint">\u062e\u0644\u0635\u062a \u0627\u0644\u0642\u0627\u064a\u0645\u0629.</div>'));}
  }
  draw();
}
function readMenu(v){
  if(!MCQ_READY){v.innerHTML='';v.appendChild(el('<div class="hint">جاري التحميل…</div>'));
    ensureMCQ(function(err){if(err){v.innerHTML='';v.appendChild(el('<div class="hint">تعذّر تحميل ملفات البطاقات.</div>'));return;}readMenu(v);});return;}
  v.innerHTML='';
  v.appendChild(el('<div class="pill">وضع القراية — نفس المحتوى كلام متواصل</div>'));
  var box=el('<div class="list"></div>');
  var secs=(window.SECMETA&&window.SECMETA.k)||[];
  secs.forEach(function(x){
    var r=el('<button type="button" class="row"><span class="t">'+esc(x[1])+'</span><span class="c">'+ar(x[2])+' بطاقة</span></button>');
    r.onclick=(function(k,nm){return function(){goR({t:'readCards',k:k,p:null,label:nm},nm);};})(x[0],x[1]);
    box.appendChild(r);
  });
  v.appendChild(box);
}
function sectionQuiz(v,k,p,label){
  setTheme(k);
  if(!MCQ_READY){
    v.innerHTML='';
    v.appendChild(el('<div class="hint">جاري التحميل…</div>'));
    ensureMCQ(function(err){
      if(err){v.innerHTML='';v.appendChild(el('<div class="hint">تعذّر تحميل ملفات البطاقات.</div>'));return;}
      sectionQuiz(v,k,p,label);
    });
    return;
  }
  var pool=secIndices(k,p),M=pool.length,nm=label||SEC_NAME[k]||'أسئلة';
  if(!M){v.appendChild(el('<div class="hint">مفيش أسئلة في القسم ده لسه.</div>'));return;}
  var key=secKey(k,p),pos=0;
  try{pos=parseInt(localStorage.getItem(key)||'0',10)||0;}catch(e){pos=0;}
  if(pos<0||pos>=M)pos=0;
  function save(){try{localStorage.setItem(key,String(pos));}catch(e){}}
  function draw(){
    v.innerHTML='';
    var q=MCQ_BANK[pool[pos]];
    v.appendChild(el('<div class="bar"><span>'+esc(nm)+'</span><span>'+ar(pos+1)+' من '+ar(M)+'</span></div>'));
    var card=el('<div class="q"><div class="qt">'+esc(q.q)+'</div></div>');
    var done=false;
    shuffle([q.answer].concat(q.wrong||[])).forEach(function(o){
      var b=el('<button class="opt">'+esc(o)+'</button>');
      b.onclick=function(){
        if(done)return;done=true;
        var ok=(o===q.answer);
        card.querySelectorAll('.opt').forEach(function(x){
          if(x.textContent===q.answer)x.classList.add('ok');
          else if(x===b)x.classList.add('bad');
          else x.classList.add('dim');
        });
        card.appendChild(el('<div class="fb '+(ok?'ok':'bad')+'"><span class="mark">'+(ok?'\u2713':'\u2715')+'</span><span>'+
          (ok?'إجابة صح':'إجابة غلط \u2014 الصح: '+esc(q.answer))+'</span></div>'));
        var _ih=cardInfoHTML(q);if(_ih)card.appendChild(el('<div class="info">'+_ih+'</div>'));
        var nx=el('<button class="btn">'+(pos+1<M?'السؤال التالي':'خلص القسم')+'</button>');
        nx.onclick=function(){pos++;save();if(pos>=M){finishSec();}else{draw();}};
        card.appendChild(nx);
      };
      card.appendChild(b);
    });
    v.appendChild(card);
    var rb=el('<button class="btn ghost">وضع القراية — اقرأ القسم كله كلام متواصل</button>');
    rb.onclick=function(){goR({t:'readCards',k:k,p:p,label:nm},nm+' — قراية');};
    v.appendChild(rb);
    if(pos>0){
      var r0=el('<button class="btn ghost">ابدأ القسم من الأول</button>');
      r0.onclick=function(){pos=0;save();draw();};
      v.appendChild(r0);
    }
  }
  function finishSec(){
    v.innerHTML='';
    v.appendChild(el('<div class="result"><div class="pill">خلص القسم</div><div class="hint">'+esc(nm)+' \u2014 '+ar(M)+' سؤال كاملين.</div></div>'));
    var a=el('<button class="btn">ابدأ من الأول</button>');
    a.onclick=function(){pos=0;save();draw();};
    v.appendChild(a);
    var b2=el('<button class="btn ghost">رجوع</button>');b2.onclick=back;v.appendChild(b2);
  }
  draw();
}
function surahList(v){
  var rev='';
  var bar=el('<div class="chips"></div>');
  [['','الكل'],['Meccan','مكية'],['Medinan','مدنية']].forEach(function(p){
    var b=el('<button class="chip'+(p[0]===''?' on':'')+'">'+p[1]+'</button>');
    b.onclick=function(){
      rev=p[0];
      bar.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');});
      b.classList.add('on');
      fill(search.value.trim());
    };
    bar.appendChild(b);
  });
  v.appendChild(bar);
  var search=el('<input class="search" type="search" placeholder="ابحث باسم السورة أو رقمها" />');
  v.appendChild(search);
  var box=el('<div class="list"></div>');
  v.appendChild(box);
  var last=0; try{last=parseInt(localStorage.getItem('deeni.lastSurah')||'0',10);}catch(e){}
  function fill(q){
    box.innerHTML='';
    if(last&&!q&&!rev){
      var lr=el('<div class="row last"><span class="n">\u25C0</span><span class="t">متابعة: '+esc(QURAN.meta[last-1].n)+'</span><span class="c">آخر ما قرأت</span></div>');
      lr.onclick=function(){goR({t:'surahView',s:last},QURAN.meta[last-1].n);};
      box.appendChild(lr);
    }
    QURAN.meta.forEach(function(m,i){
      var s=i+1;
      if(rev&&m.r!==rev)return;
      if(q&&!(m.n.indexOf(q)>=0||String(s)===q||String(s).indexOf(q)===0))return;
      var r=el('<button type="button" class="row"><span class="n">'+ar(s)+'</span><span class="t">'+esc(m.n)+'</span><span class="c">'+ar(m.c)+' آية</span></button>');
      r.onclick=(function(sv){return function(){goR({t:'surahView',s:sv},QURAN.meta[sv-1].n);};})(s);
      box.appendChild(r);
    });
  }
  search.oninput=function(){fill(search.value.trim());};
  fill('');
}
function surahView(v,s){
  try{localStorage.setItem('deeni.lastSurah',String(s));}catch(e){}
  var taf=TAFSIR[String(s)]||[];
  var frag=document.createDocumentFragment();
  QURAN.v[String(s)].forEach(function(row){
    var idx=row[0],txt=row[1],t=taf[idx-1]?taf[idx-1][1]:'';
    var d=el('<div class="verse"><div class="txt">'+esc(txt)+'</div>'+
      '<div class="meta">'+esc(QURAN.meta[s-1].n)+' — الآية '+ar(idx)+'</div>'+
      (t?'<button class="tafbtn">تفسير الميسر</button><div class="taf hidden">'+esc(t)+'</div>':'')+'</div>');
    var b=d.querySelector('.tafbtn');
    if(b)b.onclick=function(){var f=d.querySelector('.taf');f.classList.toggle('hidden');b.textContent=f.classList.contains('hidden')?'تفسير الميسر':'إخفاء التفسير';};
    frag.appendChild(d);
  });
  v.appendChild(frag);
}

function quizMenu(v){ensureMCQ(function(){quizMenu0(v);});}
function quizMenu0(v){
  v.appendChild(el('<div class="pill">مدة الاختبار</div>'));
  var tbar=el('<div class="chips"></div>');
  [[0,'بدون وقت'],[60,'دقيقة'],[180,'٣ دقايق'],[300,'٥ دقايق'],[600,'١٠ دقايق']].forEach(function(p){
    var b=el('<button class="chip'+(QUIZ_TIME===p[0]?' on':'')+'">'+p[1]+'</button>');
    b.onclick=function(){QUIZ_TIME=p[0];try{localStorage.setItem('deeni.quizTime',String(p[0]));}catch(e){}
      tbar.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');});b.classList.add('on');};
    tbar.appendChild(b);
  });
  v.appendChild(tbar);
  v.appendChild(el('<div class="pill">عدد الأسئلة</div>'));
  var lbar=el('<div class="chips"></div>');
  [[10,'١٠'],[25,'٢٥'],[50,'٥٠'],[0,'الكل']].forEach(function(o){
    var b=el('<button type="button" class="chip'+(QUIZ_LEN===o[0]?' on':'')+'">'+o[1]+'</button>');
    b.onclick=function(){
      QUIZ_LEN=o[0];try{localStorage.setItem('deeni.quizLen',String(o[0]));}catch(e){}
      lbar.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');});b.classList.add('on');
    };
    lbar.appendChild(b);
  });
  v.appendChild(lbar);
  var per={};
  QS.forEach(function(x){if(x.s)per[x.s]=(per[x.s]||0)+1;});
  v.appendChild(el('<div class="pill">اختر سورة</div>'));
  var box=el('<div class="list"></div>');
  var r0=el('<button type="button" class="row"><span class="n">★</span><span class="t">أسئلة عشوائية من كل السور</span><span class="c">'+ar(10)+'</span></button>');
  r0.onclick=function(){startQuiz(0,QUIZ_TIME);};
  box.appendChild(r0);
  var rc=el('<button type="button" class="row"><span class="n">\u25C6</span><span class="t">اختبار من كروت المراجعة</span><span class="c">'+ar(CARDS.length)+'</span></button>');
  rc.onclick=function(){startQuiz(-1,QUIZ_TIME);};
  box.appendChild(rc);
  if(STORYQ.length){
    var rs=el('<button type="button" class="row"><span class="n">\u25A3</span><span class="t">اختبار من أسئلة القصص</span><span class="c">'+ar(STORYQ.length)+'</span></button>');
    rs.onclick=function(){startQuiz(-2,QUIZ_TIME);};
    box.appendChild(rs);
  }
  Object.keys(per).map(Number).sort(function(a,b){return a-b;}).forEach(function(s){
    var r=el('<button type="button" class="row"><span class="n">'+ar(s)+'</span><span class="t">'+esc(QURAN.meta[s-1].n)+'</span><span class="c">'+ar(per[s])+' سؤال</span></button>');
    r.onclick=function(){startQuiz(s,QUIZ_TIME);};
    box.appendChild(r);
  });
  v.appendChild(box);
}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
var QUIZ_TIME=0;
try{var _qt=parseInt(localStorage.getItem('deeni.quizTime')||'0',10);if(!isNaN(_qt))QUIZ_TIME=_qt;}catch(e){}
var QUIZ_LEN=10;
try{var _ql=parseInt(localStorage.getItem('deeni.quizLen')||'10',10);if(!isNaN(_ql))QUIZ_LEN=_ql;}catch(e){}
function quizLenLabel(){return QUIZ_LEN>0?(ar(QUIZ_LEN)+' أسئلة'):'كل الأسئلة';}
function fmtClock(t){t=Math.max(t,0);var m=Math.floor(t/60),r=t%60;return arD((m<10?'0':'')+m)+':'+arD((r<10?'0':'')+r);}
function startQuiz(s,secs){
  ensureMCQ(function(err){ if(err){view.innerHTML='<div class="hint">تعذّر تحميل البطاقات.</div>';return;} startQuiz0(s,secs); });
}
function startQuiz0(s,secs){
  var pool=(s===-1?CARDS:(s===-2?STORYQ:QS)).filter(function(x){return (s&&s>0)?x.s===s:true;});
  pool=shuffle(pool.slice()).slice(0,(QUIZ_LEN>0?QUIZ_LEN:pool.length));
  if(!pool.length){return;}
  var total=secs||0,left=total,timer=null,i=0,score=0,missed=0,curV=null;
  var label=s===-1?'كروت المراجعة':(s===-2?'أسئلة القصص':(s?QURAN.meta[s-1].n:'أسئلة عشوائية'));
  go(function(v){step(v);},label);
  if(total>0){timer=setInterval(tick,1000);}
  function stop(){if(timer){clearInterval(timer);timer=null;}}
  function tick(){
    left--;
    var c=document.getElementById('qclock');
    if(c){c.textContent=fmtClock(left);if(left<=10)c.classList.add('warn');}
    var b=document.getElementById('qtbar');
    if(b){b.style.width=(Math.max(left,0)/total*100)+'%';if(left<=10)b.parentNode.classList.add('warn');}
    if(left<=0){finish('time');}
  }
  function head(){
    var h='<div class="bar"><span>سؤال '+ar(i+1)+' من '+ar(pool.length)+'</span>';
    h+= total>0 ? '<span class="clock'+(left<=10?' warn':'')+'" id="qclock">'+fmtClock(left)+'</span>'
                : '<span id="qscore">نتيجة: '+ar(score)+'</span>';
    h+='</div>';
    if(total>0)h+='<div class="timerbar'+(left<=10?' warn':'')+'"><i id="qtbar" style="width:'+(Math.max(left,0)/total*100)+'%"></i></div>';
    return h;
  }
  function step(v){
    curV=v;
    if(i>=pool.length){finish('done');return;}
    v.innerHTML=head();
    var q=pool[i];
    var card=el('<div class="q"><div class="qt">'+esc(q.q)+'</div></div>');
    var done=false;
    shuffle([q.answer].concat(q.wrong||[])).forEach(function(o){
      var b=el('<button class="opt">'+esc(o)+'</button>');
      b.onclick=function(){
        if(done)return;done=true;
        var ok=(o===q.answer);
        if(ok){score++;}else{missed++;}
        var _sc=document.getElementById('qscore');if(_sc)_sc.textContent='نتيجة: '+ar(score);
        card.querySelectorAll('.opt').forEach(function(x){
          if(x.textContent===q.answer)x.classList.add('ok');
          else if(x===b)x.classList.add('bad');
          else x.classList.add('dim');
        });
        card.appendChild(el('<div class="fb '+(ok?'ok':'bad')+'"><span class="mark">'+(ok?'\u2713':'\u2715')+'</span><span>'+
          (ok?'إجابة صح':'إجابة غلط \u2014 الصح: '+esc(q.answer))+'</span></div>'));
        var _ih=cardInfoHTML(q);if(_ih)card.appendChild(el('<div class="info">'+_ih+'</div>'));
        var nx=el('<button class="btn">'+(i+1<pool.length?'السؤال التالي':'اعرض النتيجة')+'</button>');
        nx.onclick=function(){i++;if(i>=pool.length){finish('done');}else{step(curV);}};
        card.appendChild(nx);
      };
      card.appendChild(b);
    });
    v.appendChild(card);
  }
  function finish(reason){
    stop();
    var v=curV||view;
    var pct=pool.length?Math.round(score/pool.length*100):0;
    var R=78,C=2*Math.PI*R;
    var sub=pct===100?'ما شاء الله! إجابات كاملة':(pct>=60?'جيد، كمّل مراجعة':'راجع البطاقات وحاول تاني');
    v.innerHTML='<div class="result">'+
      '<div class="pill">'+(reason==='time'?'خلص الوقت':'انتهى الاختبار')+'</div>'+
      '<div class="ring"><svg width="190" height="190" viewBox="0 0 190 190">'+
      '<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#25d08c"/><stop offset="1" stop-color="#4aa8ff"/></linearGradient></defs>'+
      '<circle cx="95" cy="95" r="'+R+'" stroke="rgba(255,255,255,.08)" stroke-width="14" fill="none"/>'+
      '<circle cx="95" cy="95" r="'+R+'" stroke="url(#g1)" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-pct/100))+'"/>'+
      '</svg><div class="val"><b>'+ar(score)+'</b><span>من '+ar(pool.length)+'</span></div></div>'+
      '<div class="stats">'+
      '<div class="stat"><b>'+ar(score)+'</b><span>صح</span></div>'+
      '<div class="stat"><b>'+ar(missed)+'</b><span>غلط</span></div>'+
      '<div class="stat"><b>'+ar(Math.max(pool.length-score-missed,0))+'</b><span>من غير إجابة</span></div>'+
      '</div><div class="hint">'+esc(sub)+'</div></div>';
    var again=el('<button class="btn">أعد المحاولة</button>');
    again.onclick=function(){stack.pop();startQuiz(s,secs);};
    v.appendChild(again);
    var ch=el('<button class="btn ghost">رجوع</button>');
    ch.onclick=function(){stop();back();};
    v.appendChild(ch);
  }
}

function storyList(v){
  var cats={};
  STORIES.forEach(function(s){var c=s.category||'عام';cats[c]=(cats[c]||0)+1;});
  var bar=el('<div class="chips"></div>');
  var all=el('<button class="chip on">الكل</button>');all.onclick=function(){filter('');};bar.appendChild(all);
  Object.keys(cats).forEach(function(c){
    var b=el('<button class="chip">'+esc(c)+'</button>');
    b.onclick=function(){filter(c);};
    bar.appendChild(b);
  });
  v.appendChild(bar);
  var box=el('<div class="list"></div>');v.appendChild(box);
  function filter(c){
    bar.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');});
    box.innerHTML='';
    STORIES.filter(function(s){return !c||(s.category||'عام')===c;}).forEach(function(s){
      var r=el('<button type="button" class="row"><span class="t">'+esc(s.title)+'</span><span class="c">'+esc(s.category||'')+'</span></button>');
      r.onclick=(function(ix){return function(){goR({t:'storyView',i:ix},STORIES[ix].title);};})(STORIES.indexOf(s));
      box.appendChild(r);
    });
  }
  filter('');
}
function storyView(v,s){
  var d=el('<div class="story"></div>');
  d.appendChild(el('<div class="pill">'+esc(s.category||'')+'</div>'));
  (s.body||[]).forEach(function(p){d.appendChild(el('<p>'+esc(p)+'</p>'));});
  if(s.refs&&s.refs.length)d.appendChild(el('<div class="refs">المصدر: '+s.refs.map(esc).join(' — ')+'</div>'));
  v.appendChild(d);
}

function cardsView(v){ensureMCQ(function(){cardsView0(v);});}
function cardsView0(v){
  var i=Math.floor(Math.random()*CARDS.length);
  function show(){
    v.innerHTML='';
    var c=CARDS[i];
    v.appendChild(el('<div class="bar"><span>كارت '+ar(i+1)+' من '+ar(CARDS.length)+'</span><span>'+esc(c.topic||'')+'</span></div>'));
    var card=el('<div class="q"><div class="qt">'+esc(c.q)+'</div></div>');
    var b=el('<button class="btn">اعرض الإجابة</button>');
    b.onclick=function(){
      card.appendChild(el('<div class="answer">'+esc(c.answer)+'</div>'));
      if(c.explain)card.appendChild(el('<div class="exp">'+esc(c.explain)+'</div>'));
      var _ih=cardInfoHTML({details:c.details,meaning:c.meaning,explain:'',src:c.topic});if(_ih)card.appendChild(el('<div class="info">'+_ih+'</div>'));
      b.classList.add('hidden');
      var n=el('<button class="btn">الكارت التالي</button>');
      n.onclick=function(){i=(i+1)%CARDS.length;show();};
      card.appendChild(n);
    };
    card.appendChild(b);
    v.appendChild(card);
  }
  show();
}


var TAFBOOKS=(function(){
  var b=[{k:'muy',n:'الميسر',d:TAFSIR}];
  if(typeof TAFSIR_MORE!=='undefined'){Object.keys(TAFSIR_MORE).forEach(function(k){var x=TAFSIR_MORE[k];b.push({k:k,n:x.n,d:x.t});});}
  return b;
})();
var TAFSEL='muy';
try{var _ts=localStorage.getItem('deeni.tafBook');if(_ts&&TAFBOOKS.some(function(b){return b.k===_ts;}))TAFSEL=_ts;}catch(e){}
function tafBook(){for(var i=0;i<TAFBOOKS.length;i++)if(TAFBOOKS[i].k===TAFSEL)return TAFBOOKS[i];return TAFBOOKS[0];}
function tafText(b,s,a){var rows=(b.d&&b.d[String(s)])||[];for(var i=0;i<rows.length;i++)if(rows[i][0]===a)return rows[i][1];return '';}
function tafSuraList(v){
  var box=el('<div class="list"></div>');
  var search=el('<input class="search" type="search" placeholder="ابحث باسم السورة أو رقمها" />');
  v.appendChild(search);v.appendChild(box);
  function fill(q){
    box.innerHTML='';
    QURAN.meta.forEach(function(m,i){
      var s=i+1;
      if(q&&!(m.n.indexOf(q)>=0||String(s)===q||String(s).indexOf(q)===0))return;
      var r=el('<button type="button" class="row"><span class="n">'+ar(s)+'</span><span class="t">'+esc(m.n)+'</span><span class="c">'+ar(m.c)+' آية</span></button>');
      r.onclick=(function(sv){return function(){goR({t:'tafSuraView',s:sv},QURAN.meta[sv-1].n);};})(s);
      box.appendChild(r);
    });
  }
  search.oninput=function(){fill(search.value.trim());};
  fill('');
}
function tafSuraView(v,s){
  var bar=el('<div class="chips"></div>');
  TAFBOOKS.forEach(function(b){
    var c=el('<button class="chip'+(b.k===TAFSEL?' on':'')+'">'+esc(b.n)+'</button>');
    c.onclick=function(){
      TAFSEL=b.k;
      try{localStorage.setItem('deeni.tafBook',b.k);}catch(e){}
      bar.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');});
      c.classList.add('on');
      var cur=tafBook();
      v.querySelectorAll('.verse .taf').forEach(function(f){
        f.textContent=tafText(cur,s,+f.getAttribute('data-a'))||'لا يوجد تفسير لهذه الآية في هذا الكتاب.';
      });
    };
    bar.appendChild(c);
  });
  v.appendChild(bar);
  var b0=tafBook();
  var frag=document.createDocumentFragment();
  QURAN.v[String(s)].forEach(function(row){
    var idx=row[0],txt=row[1],t=tafText(b0,s,idx)||'لا يوجد تفسير لهذه الآية في هذا الكتاب.';
    var d=el('<div class="verse"><div class="txt">'+esc(txt)+'</div>'+
      '<div class="meta">'+esc(QURAN.meta[s-1].n)+' — الآية '+ar(idx)+'</div>'+
      '<div class="taf" data-a="'+idx+'">'+esc(t)+'</div></div>');
    frag.appendChild(d);
  });
  v.appendChild(frag);
}

var TBMETA=[{k:'ik',n:'ابن كثير'},{k:'qu',n:'القرطبي'},{k:'ba',n:'البغوي'},{k:'ta',n:'الطبري'},{k:'sa',n:'السعدي'}];
var TBSEL='ik';
try{var _tbb=localStorage.getItem('deeni.tbBook');if(_tbb&&TBMETA.some(function(b){return b.k===_tbb;}))TBSEL=_tbb;}catch(e){}
function tbChunk(s){return Math.floor((s-1)/10);}
function tbBookName(){for(var i=0;i<TBMETA.length;i++)if(TBMETA[i].k===TBSEL)return TBMETA[i].n;return TBMETA[0].n;}
function tbRows(key,s){var o=window.TB&&window.TB[key+':'+tbChunk(s)];return (o&&o[String(s)])||null;}
function tbDrop(key,keep){if(!window.TB)return;Object.keys(window.TB).forEach(function(k){if(k.indexOf(key+':')===0&&k!==keep)delete window.TB[k];});}
function tbLoad(key,s,cb){
  var id=key+':'+tbChunk(s);
  if(window.TB&&window.TB[id]){cb(null);return;}
  var sc=document.createElement('script');
  sc.src='data/tb/'+key+'/'+tbChunk(s)+'.js';
  sc.onload=function(){cb(window.TB&&window.TB[id]?null:new Error('empty'));};
  sc.onerror=function(){cb(new Error('load'));};
  document.body.appendChild(sc);
}
function tbSuraList(v){
  var bar=el('<div class="chips"></div>');
  TBMETA.forEach(function(b){
    var c=el('<button class="chip'+(b.k===TBSEL?' on':'')+'">'+esc(b.n)+'</button>');
    c.onclick=function(){TBSEL=b.k;try{localStorage.setItem('deeni.tbBook',b.k);}catch(e){}
      bar.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');});c.classList.add('on');};
    bar.appendChild(c);
  });
  v.appendChild(bar);
  v.appendChild(el('<div class="hint">خمسة كتب تفسير كاملة. نص السورة يُفتح عند الطلب فقط، عشان التطبيق يفضل خفيف وسريع.</div>'));
  var search=el('<input class="search" type="search" placeholder="ابحث باسم السورة أو رقمها" />');
  var box=el('<div class="list"></div>');
  v.appendChild(search);v.appendChild(box);
  function fill(q){
    box.innerHTML='';
    QURAN.meta.forEach(function(m,i){
      var s=i+1;
      if(q&&!(m.n.indexOf(q)>=0||String(s)===q||String(s).indexOf(q)===0))return;
      var r=el('<button type="button" class="row"><span class="n">'+ar(s)+'</span><span class="t">'+esc(m.n)+'</span><span class="c">'+ar(m.c)+' آية</span></button>');
      r.onclick=(function(sv){return function(){goR({t:'tbSuraView',s:sv},QURAN.meta[sv-1].n+' — '+tbBookName());};})(s);
      box.appendChild(r);
    });
  }
  search.oninput=function(){fill(search.value.trim());};
  fill('');
}
function tbSuraView(v,s){
  var bar=el('<div class="chips"></div>');
  TBMETA.forEach(function(b){
    var c=el('<button class="chip'+(b.k===TBSEL?' on':'')+'">'+esc(b.n)+'</button>');
    c.onclick=function(){
      if(b.k===TBSEL)return;
      TBSEL=b.k;try{localStorage.setItem('deeni.tbBook',b.k);}catch(e){}
      goR({t:'tbSuraView',s:s},QURAN.meta[s-1].n+' — '+tbBookName());
    };
    bar.appendChild(c);
  });
  v.appendChild(bar);
  var status=el('<div class="hint">جارٍ فتح '+esc(tbBookName())+'…</div>');
  v.appendChild(status);
  tbLoad(TBSEL,s,function(err){
    if(status.parentNode)status.parentNode.removeChild(status);
    var rows=tbRows(TBSEL,s);
    if(err||!rows){v.appendChild(el('<div class="hint">تعذّر فتح نص هذا الكتاب على الجهاز.</div>'));return;}
    var map={};
    rows.forEach(function(r){map[r[0]]=r[1];});
    var frag=document.createDocumentFragment();
    QURAN.v[String(s)].forEach(function(row){
      var idx=row[0],txt=row[1],t=map[idx]||'';
      var d=el('<div class="verse"><div class="txt">'+esc(txt)+'</div>'+
        '<div class="meta">'+esc(QURAN.meta[s-1].n)+' — الآية '+ar(idx)+'</div>'+
        (t?'<button class="tafbtn">تفسير '+esc(tbBookName())+'</button><div class="taf hidden"></div>'
          :'<div class="taf">لا يوجد نص لهذه الآية في هذا الكتاب.</div>')+'</div>');
      var btn=d.querySelector('.tafbtn');
      if(btn){btn.onclick=function(){var f=d.querySelector('.taf');f.textContent=t;f.classList.remove('hidden');btn.classList.add('hidden');};}
      frag.appendChild(d);
    });
    v.appendChild(frag);
    tbDrop(TBSEL,TBSEL+':'+tbChunk(s));
  });
}


var UPD={info:null,state:'idle',pct:0,msg:'',render:null};
var APKU={info:null,state:'idle',pct:0,msg:'',render:null};
function curAppVer(){try{return (window.Droid&&Droid.versionName)?Droid.versionName():curVer();}catch(e){return curVer();}}
function apkMb(n){return (Number(n||0)/1048576).toFixed(2);}
function _normVer(v){var s=String(v==null?'':v).trim().replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-0x0660);});return /^[0-9]+(\.[0-9]+)+$/.test(s)?s:null;}
function curVer(){var r='';try{r=(window.Droid&&Droid.version)?String(Droid.version()):'';}catch(e){}var n=_normVer(r);if(n)return n;try{var a=(window.Droid&&Droid.versionName)?_normVer(Droid.versionName()):null;if(a)return a;}catch(e){}return '20.13';}
function mb(n){return (Number(n||0)/1048576).toFixed(2);}
function _vgt(a,b){var A=_normVer(a);if(!A)return false;var B=_normVer(b)||curVer();var X=A.split('.'),Y=B.split('.');for(var i=0;i<Math.max(X.length,Y.length);i++){var x=parseInt(X[i]||'0',10)||0,y=parseInt(Y[i]||'0',10)||0;if(x!==y)return x>y;}return false;}
window.__upd=function(o){
  if(!o)return;
  if(o.type==='info'){UPD.info=o;UPD.state=(o.version&&_vgt(o.version,o.current))?'avail':'uptodate';}
  else if(o.type==='start'){UPD.state='downloading';UPD.pct=0;}
  else if(o.type==='progress'){UPD.state='downloading';UPD.pct=o.pct||0;}
  else if(o.type==='done'){UPD.state='done';}
  else if(o.type==='error'){UPD.state='error';UPD.msg=o.msg||'';}
  if(o.type==='apkinfo'){APKU.info=o;APKU.state=(o.version&&_vgt(o.version,o.current))?'avail':'uptodate';}
  else if(o.type==='apkstart'){APKU.state='downloading';APKU.pct=0;}
  else if(o.type==='apkprogress'){APKU.state='downloading';APKU.pct=o.pct||0;}
  else if(o.type==='apkperm'){APKU.state='perm';}
  else if(o.type==='apkdone'){APKU.state='done';}
  else if(o.type==='apkerror'){APKU.state='error';APKU.msg=o.msg||'';}
  else if(o.type==='apknone'){APKU.state='none';}
  if(UPD.render)UPD.render();
  if(APKU.render)APKU.render();
};
function updateView(v){
  var box=el('<div class="upd"></div>');
  v.appendChild(box);
  UPD.render=function(){
    var h='<div class="q"><div class="qt">تحديث الواجهة</div><div class="exp">إصدار المحتوى الحالي: '+esc(arVer(curVer()))+'</div>';
    if(!window.Droid){h+='<div class="exp">التحميل بيشتغل جوه التطبيق بس.</div>';}
    else if(UPD.state==='avail'){h+='<div class="exp">في تحديث جديد: إصدار '+esc(arVer(UPD.info.version))+'</div><div class="exp">حجم التحديث: '+ar(mb(UPD.info.size))+' ميجا</div>';}
    else if(UPD.state==='uptodate'){h+='<div class="exp">إنت على أحدث إصدار.</div>';}
    else if(UPD.state==='downloading'){h+='<div class="exp">جاري التحميل… '+arD(UPD.pct)+'٪</div>';}
    else if(UPD.state==='done'){h+='<div class="exp">تم التحديث. جاري إعادة التشغيل…</div>';}
    else if(UPD.state==='error'){h+='<div class="exp">حصلت مشكلة: '+esc(UPD.msg)+'</div>';}
    h+='</div>';
    box.innerHTML=h;
    if(window.Droid){
      if(UPD.state==='idle'||UPD.state==='error'||UPD.state==='uptodate'){
        var b=el('<button class="btn">تحقق من التحديث</button>');
        b.onclick=function(){UPD.state='idle';UPD.msg='';if(window.FT_checkUpdate)window.FT_checkUpdate();else Droid.check();};
        box.appendChild(b);
      } else if(UPD.state==='avail'){
        var g=el('<button class="btn">تحميل وتحديث ('+ar(mb(UPD.info.size))+' ميجا)</button>');
        g.onclick=function(){Droid.update(UPD.info.version,UPD.info.size,UPD.info.pages,UPD.info.prefix);};
        box.appendChild(g);
        var c=el('<button class="btn ghost">تحقق تاني</button>');
        c.onclick=function(){if(window.FT_checkUpdate)window.FT_checkUpdate();else Droid.check();};
        box.appendChild(c);
      }
    }
  };
  UPD.render();
  try { setTimeout(function(){ if (window.Droid) { UPD.state='idle'; UPD.msg=''; Droid.check(); } else if (window.FT_checkUpdate) { window.FT_checkUpdate(); } }, 30); } catch (e) {}   /* auto FT_checkUpdate */
  var box2=el('<div class="upd"></div>');
  v.appendChild(box2);
  APKU.render=function(){
    var h='<div class="q"><div class="qt">تحديث التطبيق</div><div class="exp">إصدار التطبيق الحالي: '+esc(arVer(curAppVer()))+'</div>';
    if(!window.Droid){h+='<div class="exp">التحميل بيشتغل جوه التطبيق بس.</div>';}
    else if(APKU.state==='avail'){h+='<div class="exp">في نسخة جديدة: '+esc(arVer(APKU.info.version))+'</div><div class="exp">الحجم: '+ar(apkMb(APKU.info.size))+' ميجا</div>';}
    else if(APKU.state==='uptodate'){h+='<div class="exp">إنت على آخر إصدار.</div>';}
    else if(APKU.state==='downloading'){h+='<div class="exp">جاري التحميل… '+arD(APKU.pct)+'٪</div>';}
    else if(APKU.state==='perm'){h+='<div class="exp">محتاج إذن «تثبيت تطبيقات من مصادر غير معروفة». دوس الزرار تحت واسمح، وبعدها دوس «تحميل وتثبيت» تاني.</div>';}
    else if(APKU.state==='done'){h+='<div class="exp">نزل الملف وفتحنا المثبّت. دوس «تثبيت».</div>';}
    else if(APKU.state==='error'){h+='<div class="exp">حصلت مشكلة: '+esc(APKU.msg)+'</div>';}
    else if(APKU.state==='none'){h+='<div class="exp">مفيش نسخة متاحة للتحديث.</div>';}
    h+='</div>';
    box2.innerHTML=h;
    if(!window.Droid)return;
    if(APKU.state==='avail'){
      var g=el('<button class="btn">تحميل وتثبيت ('+ar(apkMb(APKU.info.size))+' ميجا)</button>');
      g.onclick=function(){APKU.state='downloading';APKU.render();Droid.apkUpdate(APKU.info.version,APKU.info.size,APKU.info.pages,APKU.info.prefix,APKU.info.sha256);};
      box2.appendChild(g);
    } else if(APKU.state==='perm'){
      var pb=el('<button class="btn">افتح الإعدادات واسمح</button>');
      pb.onclick=function(){Droid.apkSettings();};
      box2.appendChild(pb);
      var g2=el('<button class="btn ghost">تحميل وتثبيت تاني</button>');
      g2.onclick=function(){Droid.apkUpdate(APKU.info.version,APKU.info.size,APKU.info.pages,APKU.info.prefix,APKU.info.sha256);};
      box2.appendChild(g2);
    } else if(APKU.state!=='downloading'){
      var b=el('<button class="btn">تحقق من إصدار التطبيق</button>');
      b.onclick=function(){APKU.state='idle';APKU.render();Droid.apkCheck();};
      box2.appendChild(b);
    }
  };
  APKU.render();
  if(window.Droid)Droid.apkCheck();
}

var _savedPath=null;
try{_savedPath=JSON.parse(localStorage.getItem('deeni.path')||'null');}catch(e){_savedPath=null;}
window.FT_api={cards:function(){return CARDS;},secName:function(k){return SEC_NAME[k]||'';},norm:jsNorm,ensure:ensureMCQ,goSection:function(k,p,label){goR({t:'sectionQuiz',k:k,p:(p===null||p===undefined?null:[p]),label:label||null},label||SEC_NAME[k]||'أسئلة');},go:function(rt,label){goR(rt,label||'نور الإيمان');},render:function(){render(false);}};
go(home,'نور الإيمان');
function restorePath(arr){
  if(!arr||arr.length<2)return false;
  var build=[];
  for(var i=0;i<arr.length;i++){
    var e=arr[i];
    if(!e)return false;
    if(i>0&&!e.route)return false;
    build.push(e);
  }
  stack=[];
  build.forEach(function(e,ix){
    var rt=(ix===0)?null:e.route;
    stack.push({fn:(rt?R(function(v){resolveRoute(rt)(v);},rt):home),label:e.label||'',route:rt,scroll:e.scroll||0});
  });
  try{for(var j=1;j<stack.length;j++)history.pushState({d:j+1},'');}catch(e){}
  savePath();
  render(true);
  var sy=stack[stack.length-1].scroll||0;
  if(sy>0){setTimeout(function(){window.scrollTo(0,sy);},500);setTimeout(function(){window.scrollTo(0,sy);},1500);}
  return true;
}
var h=(location.hash||'').replace('#','');
if(restorePath(_savedPath)){}
else if(h==='quran'&&!window.CARDS_ONLY)goR({t:'surahList'},'القرآن');
else if(h==='quiz'&&!window.CARDS_ONLY)goR({t:'quizMenu'},'الأسئلة');
else if(h==='stories'&&!window.CARDS_ONLY)goR({t:'storyList'},'القصص');
else if(h==='cards')goR({t:'cardsView'},'المراجعة');
else if(h==='cardsq')startQuiz(-1,QUIZ_TIME);
else if(h==='tafsir'&&hasTafsir())goR({t:'tafSuraList'},'التفسير');
else if(h==='tb'&&hasTafsir())goR({t:'tbSuraList'},'كتب التفسير');
})();
/*pk3*/

/*pk4 — طبقة العرض: تحويل الأرقام اللاتيني لعربي في أي نص بيتعرض (المحتوى المحفوظ ما بيتغيّرش) */
(function () {
  if (window.__ARDOFF__) return;
  var RE = /[0-9]/;
  function conv(t) { return t.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
  function skip(tag) { return tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'CODE'; }
  function inField(n) {
    var p = n, k = 0;
    while (p && k < 6) {
      if (p.nodeType === 1) {
        if (skip(p.nodeName)) return true;
        if (p.isContentEditable) return true;
        if (p.closest && p.closest('input,textarea,select,[contenteditable]')) return true;
      }
      p = p.parentNode; k++;
    }
    return false;
  }
  function fixNode(n) {
    if (!n || n.nodeType !== 3) return;
    var p = n.parentNode; if (!p) return;
    if (skip(p.nodeName)) return;
    if (inField(n)) return;
    var v = n.nodeValue;
    if (v && RE.test(v)) n.nodeValue = conv(v);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixNode(root); return; }
    if (root.nodeType !== 1) return;
    if (skip(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) fixNode(n);
  }
  window.arDigitsText = conv;
  var mo = new MutationObserver(function (recs) {
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      if (r.type === 'characterData') fixNode(r.target);
      else { for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]); }
    }
  });
  function start() { walk(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
