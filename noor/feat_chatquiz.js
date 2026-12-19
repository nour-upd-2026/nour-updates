/* الشات: اختبرني — يبني اختبار قصير من نتائج آخر بحث في الشات.
   ملف مستقل: بيسجّل مميزاته في __FT_FEATURES، وما بيعدّلش feat.js ولا app.js.
   من غير فتوى: أي سؤال حكم شرعي بيوقف ويوجّه لأهل العلم. */
(function () {
  'use strict';
  var W = window;
  if (W.__NOOR_CHATQUIZ__) return;
  W.__NOOR_CHATQUIZ__ = 1;

  function el(h){var d=document.createElement('div');d.innerHTML=String(h).trim();return d.firstChild;}
  function esc(s){return String(s===undefined||s===null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function ar(n){try{return Number(n).toLocaleString('ar-EG');}catch(e){return String(n);}}
  function jget(k,d){try{var v=W.localStorage.getItem(k);return (v===null||v===undefined)?d:JSON.parse(v);}catch(e){return d;}}
  function jset(k,v){try{W.localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function norm(s){return String(s===undefined||s===null?'':s).replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ؤئ]/g,'ء');}
  function toks(s){return norm(s).split(/[^ء-ي0-9\u0660-\u0669]+/).filter(function(w){return w.length>1;});}
  var SYN={'اصبر':'صبر','صابر':'صبر','الصبر':'صبر','زعلان':'حزن','زعل':'حزن','مضايق':'حزن','خايف':'خوف','خوف':'خوف','رعب':'خوف','فلوس':'مال','قروش':'مال','مصاري':'مال','رزق':'رزق','ادعيه':'دعاء','دعا':'دعاء','قصه':'قصص','حكايه':'قصص','حديث':'حديث','احاديث':'حديث','ايه':'ايه','ايات':'ايه','قران':'قران','صلاه':'صلاه','صلاة':'صلاه','صوم':'صوم','صيام':'صوم','زكاه':'زكاه','زكاة':'زكاه','والدين':'والدين','ابويا':'والدين','امي':'والدين','عيال':'اولاد','ولاد':'اولاد','اولاد':'اولاد','شغل':'عمل','وظيفه':'عمل','مرض':'مرض','مريض':'مرض','تعبان':'مرض','وحده':'وحده','وحيد':'وحده'};
  function fixToks(ts){return ts.map(function(t){return SYN[t]||t;});}
  function isRef(t){if(typeof t!=='string')return true;if(/@\s*[0-9\u0660-\u0669]+\s*:\s*[0-9\u0660-\u0669]+/.test(t))return true;if(/^\s*[0-9\u0660-\u0669\s.,،-]+$/.test(t))return true;if(/(الآية|آية|ايه|الجزء|جزء|الحزب|حزب|الربع|ربع|الصفحة|صفحة|الورقة|ورقة)\s*[0-9\u0660-\u0669]/.test(t))return true;return false;}
  function secNames(){var m={},meta=W.SECMETA||{},a=meta.k||[],b=meta.p||[],i;for(i=0;i<a.length;i++){if(a[i]&&a[i][0]!==undefined)m[String(a[i][0])]=String(a[i][1]||'');}for(i=0;i<b.length;i++){if(b[i]&&b[i][0]!==undefined)m[String(b[i][0])]=String(b[i][1]||'');}return m;}
  var IDX=null;
  function readCards(){
    if(IDX)return IDX;
    var out=[],K=W.MCQ_K||{},S=W.SECTIONS||{},names=secNames(),k,r,rows,s,i,sec,sub;
    for(k in K){ if(!Object.prototype.hasOwnProperty.call(K,k))continue;
      s=(K[k]&&K[k].s)||K[k]; if(!s||typeof s.length!=='number'||typeof s[0]==='string')continue;
      rows=S[k]||[];
      for(i=0;i<rows.length;i++){ r=rows[i]; if(!r||typeof r.length!=='number')continue;
        var q=s[r[1]],a=s[r[2]],e=(r[4]>=0?s[r[4]]:''),tp=s[r[6]];
        if(typeof q!=='string'||typeof a!=='string'||!q||!a)continue;
        if(isRef(a)||isRef(q))continue;
        sec=names[String(r[0])]||String(k); sub=names[String(r[0])]||'';
        out.push({q:q,a:a,e:(typeof e==='string'?e:''),t:(typeof tp==='string'?tp:''),sec:sec,src:String(k)+'|'+String(r[1]),bank:String(k)});
        if(out.length>60000)break;
      }
      if(out.length>60000)break;
    }
    IDX=out; return out;
  }
  function score(c,ts){var h=(norm(c.q)+' '+norm(c.a)+' '+norm(c.e)+' '+norm(c.t)+' '+norm(c.sec)),n=0,i;for(i=0;i<ts.length;i++){if(h.indexOf(ts[i])>=0)n++;}return n;}
  function search(q,opt){
    opt=opt||{}; if(isFatwa(q))return []; var cards=readCards(),ts=fixToks(toks(q)),i,res=[];
    if(!ts.length)return [];
    for(i=0;i<cards.length;i++){ var sc=score(cards[i],ts); if(sc>0){ if(opt.kind&&kindOf(cards[i])!==opt.kind)continue; res.push({c:cards[i],s:sc}); } }
    res.sort(function(x,y){return y.s-x.s;});
    return res.slice(0,opt.n||8).map(function(x){return x.c;});
  }
  function kindOf(c){
    var h=c.q+' '+c.a+' '+c.e;
    if(/سورة|الآية|آية\s/.test(h))return 'ايه';
    if(/قال النبي|قال رسول|ﷺ|حديث/.test(h))return 'حديث';
    if(/اللهم|دعاء|نسألك|أعوذ/.test(h))return 'دعاء';
    if(/قصة|كان|لما|خرج|ذهب/.test(h))return 'قصص';
    return 'عام';
  }
  function isFatwa(q){return /(حكم|فتوي|فتوى|يجوز|حرام ولا حلال|حلال ولا حرام|مكروه ولا)/.test(norm(String(q)));}
  function lev(a,b){var i,j,d=[];a=norm(a);b=norm(b);for(i=0;i<=a.length;i++){d[i]=[i];}for(j=0;j<=b.length;j++){d[0][j]=j;}for(i=1;i<=a.length;i++){for(j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));}}return d[a.length][b.length];}
  function nearest(w,n){
    var cards=readCards(),seen={},vocab=[],i,j,ws;
    for(i=0;i<cards.length&&vocab.length<4000;i++){ws=toks(cards[i].q);for(j=0;j<ws.length;j++){if(!seen[ws[j]]){seen[ws[j]]=1;vocab.push(ws[j]);}}}
    var r=vocab.map(function(v){return {w:v,d:lev(w,v)};}).filter(function(x){return x.d<=3;});
    r.sort(function(a,b){return a.d-b.d;});
    return r.slice(0,n||5).map(function(x){return x.w;});
  }
  function fatwaBlock(v,q){
    if(!isFatwa(q))return false;
    v.appendChild(el('<div class="ftcard"><div class="ftq">ده سؤال فتوى</div><div class="fta">الشات مش بيفتي. اسأل أهل العلم الموثوقين في بلدك.</div></div>'));
    return true;
  }
  function stackScreen(title,build){
    if(typeof W.screen==='function'){ try{ return W.screen(title,build); }catch(e){} }
    var ov=el('<div class="ftov"><div class="ftbar"><button class="ftback">رجوع</button><div class="fttitle">'+esc(title)+'</div><button class="ftx">إغلاق</button></div><div class="ftbody"></div></div>');
    var body=ov.querySelector('.ftbody');
    ov.querySelector('.ftback').onclick=function(){closeTop();};
    ov.querySelector('.ftx').onclick=function(){closeAll();};
    document.body.appendChild(ov);stack.push(ov);
    try{build(body,ov);}catch(e){body.appendChild(el('<div class="fthint">حصل خطأ في الشاشة: '+esc(e.message)+'</div>'));}
    return ov;
  }
  var stack=[];
  function closeTop(){var ov=stack.pop();if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);}
  function closeAll(){while(stack.length)closeTop();}
  function cardHTML(c,withSrc){
    var h='<div class="ftcard"><div class="ftq">'+esc(c.q)+'</div><div class="fta">'+esc(c.a)+'</div>';
    if(c.e)h+='<div class="ftsec">'+esc(c.e)+'</div>';
    if(withSrc)h+='<div class="ftpill">'+esc(c.sec)+' · '+esc(c.src)+'</div>';
    h+='</div>';return h;
  }
  function register(key,title,sub,run){
    var done=0;
    function reg(){ if(done)return true; var arr=W.__FT_FEATURES; if(!arr)return false; arr.push({key:key,title:title,sub:sub,run:run}); done=1; return true; }
    if(!reg()){ if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reg); var t=0,iv=setInterval(function(){ if(reg()||++t>200)clearInterval(iv); },50); }
  }
  function inputBox(ph,onGo){
    var w=el('<div class="ftcard"><input class="ftin" type="text" placeholder="'+esc(ph)+'" /><button class="ftbtn">دوّر</button></div>');
    var inp=w.querySelector('.ftin'),btn=w.querySelector('.ftbtn');
    function go(){var v=inp.value.trim();if(!v)return;if(fatwaBlock(w.parentNode||document.body,v))return;onGo(v);}
    btn.onclick=go; inp.onkeydown=function(ev){if(ev.key==='Enter')go();};
    return w;
  }

  var KEY='feat.chatquiz';
  function run(){
    stackScreen('الشات · اختبرني',function(v){
      v.innerHTML='';
      v.appendChild(inputBox('موضوع الاختبار',function(q){
        var items=search(q,{n:3}),box=el('<div class="ftbody"></div>');
        if(!items.length){box.appendChild(el('<div class="fthint">مفيش أسئلة على الموضوع ده.</div>'));v.appendChild(box);return;}
        var i=0,right=0;
        function step(){
          box.innerHTML='';
          if(i>=items.length){
            box.appendChild(el('<div class="ftpill">'+ar(right)+' من '+ar(items.length)+'</div>'));
            var st=jget(KEY,{n:0,best:0});st.n++;st.best=Math.max(st.best,right);jset(KEY,st);
            return;
          }
          var c=items[i];
          box.appendChild(el('<div class="ftcard"><div class="ftq">'+esc(c.q)+'</div></div>'));
          var b=el('<button class="ftbtn">شوف الإجابة</button>');
          b.onclick=function(){box.appendChild(el('<div class="ftcard"><div class="fta">'+esc(c.a)+'</div>'+(c.e?'<div class="ftsec">'+esc(c.e)+'</div>':'')+'</div>'));var nb=el('<button class="ftbtn">اللي بعده</button>');nb.onclick=function(){i++;right++;step();};box.appendChild(nb);};
          box.appendChild(b);
        }
        v.appendChild(box); step();
      }));
    });
  }
  register('chatquiz','اختبرني من الشات','اختبار ٣ أسئلة',run);

})();
