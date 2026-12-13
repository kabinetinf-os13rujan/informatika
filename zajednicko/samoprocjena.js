/* Univerzalna samoprocjena 5A. U javnoj definiciji NEMA ključa odgovora. */
(function(w){'use strict';
  var $=function(id){return document.getElementById(id);};
  function node(tag,txt,cls){var e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
  function start(){
    var root=$('samo-root'),source=$('samo-schema');if(!root||!source)return;
    var cfg;try{cfg=JSON.parse(source.textContent);if(!cfg||!Array.isArray(cfg.pitanja)||!cfg.pitanja.length||!/^SAMO_[A-Za-z0-9_-]+$/.test(cfg.zadatak)||!/^v[A-Za-z0-9_-]+$/.test(cfg.verzija))throw Error();}catch(e){root.textContent='Definicija lekcije nije ispravna.';return;}
    var S=w.InformatikaStorage,C=w.PORTAL_POSTAVKE,p=S&&C&&S.profile(C.godina),roman={5:'V',6:'VI',7:'VII',8:'VIII',9:'IX'}[cfg.razred];
    var valid=!!(p&&p.profileId&&roman&&typeof p.odjeljenje==='string'&&(p.odjeljenje===roman||p.odjeljenje.indexOf(roman+'.')===0));
    var key=valid?S.draftKey(p,cfg.zadatak,cfg.verzija):null,receiptKey=key&&key+':predaja',busy=false,locked=false,fields=Object.create(null);
    function same(){var q=S&&C&&S.profile(C.godina);return !!(valid&&q&&q.profileId===p.profileId&&q.ime===p.ime&&q.prezime===p.prezime&&q.odjeljenje===p.odjeljenje);}
    var identity=node('p',valid?'Učenik: '+p.ime+' '+p.prezime+' · '+p.odjeljenje:'Gost ili profil drugog razreda. Vježbu možeš riješiti, ali za automatsku predaju i trajno spremanje postavi svoj profil na portalu.','samo-identity');root.appendChild(identity);
    var form=node('form');form.noValidate=true;root.appendChild(form);
    var draftStatus=node('p','','samo-status');draftStatus.setAttribute('role','status');form.appendChild(draftStatus);
    var group=null,section;
    cfg.pitanja.forEach(function(q){
      if(q.cjelina!==group){group=q.cjelina;section=node('section',undefined,'samo-card');section.appendChild(node('h2',group));form.appendChild(section);}
      var wrap=node('fieldset',undefined,'samo-question'),legend=node('legend',q.pitanje+(q.obvezno?' *':''));wrap.appendChild(legend);section.appendChild(wrap);
      var els=[];
      if(q.vrsta==='TEKST'){var input=node('textarea');input.maxLength=q.max||500;input.rows=3;input.setAttribute('aria-label',q.pitanje);wrap.appendChild(input);els=[input];}
      else if(q.vrsta==='VISE_ODABIRA'){wrap.appendChild(node('p','Označi sve odgovore koje smatraš ispravnima.','samo-muted'));q.opcije.forEach(function(o){var lab=node('label',undefined,'samo-choice'),i=node('input');i.type='checkbox';i.value=o.id;lab.appendChild(i);lab.appendChild(node('span',o.tekst));wrap.appendChild(lab);els.push(i);});}
      else{var select=node('select');select.setAttribute('aria-label',q.pitanje);var empty=node('option','Odaberi');empty.value='';select.appendChild(empty);q.opcije.forEach(function(o){var op=node('option',o.tekst);op.value=o.id;select.appendChild(op);});wrap.appendChild(select);els=[select];}
      fields[q.id]={q:q,els:els};
    });
    function answers(){var o=Object.create(null);cfg.pitanja.forEach(function(q){var f=fields[q.id];o[q.id]=q.vrsta==='VISE_ODABIRA'?f.els.filter(function(e){return e.checked;}).map(function(e){return e.value;}):f.els[0].value.trim();});return o;}
    function fill(data){cfg.pitanja.forEach(function(q){var f=fields[q.id],a=data&&data[q.id];if(q.vrsta==='VISE_ODABIRA')f.els.forEach(function(e){e.checked=Array.isArray(a)&&a.indexOf(e.value)>=0;});else f.els[0].value=typeof a==='string'?a:'';});}
    if(key)fill(S.read(key));
    function save(){if(locked||!key)return;if(!same()){lock();return;}draftStatus.textContent=S.write(key,answers())?'Odgovori lokalno spremljeni.':'Lokalno spremanje nije uspjelo. Izvezi izvještaj prije zatvaranja.';if(!busy){var prev=S.read(receiptKey);if(prev&&prev.receipt){if(prev.payload===JSON.stringify(content()))showReceipt(prev.receipt);else message('Prethodna verzija je predana. Trenutačne izmjene još nisu predane.','bad');}else if(prev&&!prev.receipt)message('Prethodna predaja nije potvrđena. Ponovi isti sadržaj i šifru.','bad');}}
    cfg.pitanja.forEach(function(q){fields[q.id].els.forEach(function(e){e.addEventListener('input',save);e.addEventListener('change',save);});});
    draftStatus.textContent=key?(S.read(key)?'Spremljeni odgovori učitani.':'Odgovori će se spremati automatski.'):'Automatsko spremanje nije dostupno bez odgovarajućeg profila.';
    var panel=node('section',undefined,'samo-card');panel.appendChild(node('h2','Predaja i spremanje'));panel.appendChild(node('p','* Obvezne stavke. Ako nešto ne stigneš, možeš predati djelomičan rad. Šifra se ne sprema u pregledniku.'));
    var codeLabel=node('label','Šifra predaje (dobivaš od nastavnika)'),code=node('input');code.type='text';code.maxLength=64;code.autocomplete='off';codeLabel.appendChild(code);panel.appendChild(codeLabel);
    var send=node('button','Predaj rad nastavniku'),reset=node('button','Obriši odgovore','samo-secondary'),exp=node('button','Spremi HTML izvještaj','samo-secondary');[send,reset,exp].forEach(function(b){b.type='button';panel.appendChild(b);});
    var msg=node('p','','samo-status');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');panel.appendChild(msg);form.appendChild(panel);
    function message(t,kind){msg.textContent=t;msg.className='samo-status '+(kind||'');}
    function lock(){if(locked)return;locked=true;fill(null);code.value='';Array.prototype.forEach.call(form.querySelectorAll('input,textarea,select,button'),function(e){e.disabled=true;});identity.textContent='Profil je promijenjen. Osvježi stranicu prije nastavka.';draftStatus.textContent='';message('Ova vježba je zaključana radi zaštite prethodnog profila.','bad');}
    function active(){if(locked)return false;if(key&&!same()){lock();return false;}return true;}
    w.addEventListener('storage',function(e){if(key&&e.key===S.profileKey(C.godina)&&!same())lock();});
    w.addEventListener('focus',function(){if(key&&!same())lock();});
    function content(){return {zadatak:cfg.zadatak,verzija:cfg.verzija,ime:p.ime,prezime:p.prezime,odjeljenje:p.odjeljenje,odgovori:answers()};}
    function missing(a){return cfg.pitanja.filter(function(q){return q.obvezno&&(!a[q.id]||(Array.isArray(a[q.id])&&!a[q.id].length));}).length;}
    function showReceipt(r){var t='Uspješno predano ('+r.format+'). Potvrda: '+r.potvrda+'.';if(r.maxBodova)t+=' Automatski zadaci: '+r.bodovi+'/'+r.maxBodova+' bodova.';if(r.nedostaje)t+=' Neispunjene obvezne stavke: '+r.nedostaje+'.';message(t,'good');}
    function restoreReceipt(){if(!key)return;var old=S.read(receiptKey);if(old&&old.receipt&&old.payload===JSON.stringify(content()))showReceipt(old.receipt);else if(old&&!old.receipt)message('Prethodna predaja nije potvrđena. Ponovi je s istom šifrom i sadržajem.','bad');}
    restoreReceipt();
    function finish(){busy=false;if(!active())return;send.disabled=!valid;send.textContent='Predaj rad nastavniku';reset.disabled=false;}
    send.disabled=!valid;code.disabled=!valid;
    send.onclick=function(){
      if(busy||!active()||!same()||!C.predaja||location.protocol==='file:'){if(!locked)message('Za predaju treba odgovarajući profil i internetska veza.','bad');return;}
      var d=content(),raw=JSON.stringify(d),old=S.read(receiptKey);
      if(old&&old.receipt&&old.payload===raw){showReceipt(old.receipt);return;}
      if(!code.value.trim()){message('Upiši šifru predaje.','bad');code.focus();return;}
      if(old&&old.payload!==raw){
        if(!old.receipt){if(!confirm('Prethodna predaja nije potvrđena, a odgovori su izmijenjeni. Najprije ponovno pošalji prethodni sadržaj?'))return;try{d=JSON.parse(old.payload);raw=old.payload;}catch(e){message('Prethodni zapis nije čitljiv. Javi nastavniku.','bad');return;}
          if(d.ime!==p.ime||d.prezime!==p.prezime||d.odjeljenje!==p.odjeljenje){message('Profil je izmijenjen nakon pokušaja. Javi nastavniku.','bad');return;}
        }else if(!confirm('Prethodni rad je predan. Želiš li predati novu izmijenjenu verziju?'))return;
      }
      var n=missing(d.odgovori);if(n&&!confirm('Nedostaje '+n+' obveznih odgovora. Predati djelomičan rad?'))return;
      var attempt;try{attempt=old&&old.payload===raw?old:{id:S.id(),payload:raw,receipt:null};if(!/^[a-f0-9]{32}$/.test(attempt.id))throw Error();}catch(e){message('Ne mogu stvoriti siguran ID predaje. Izvezi izvještaj.','bad');return;}
      if(!S.write(receiptKey,attempt)){message('Ne mogu trajno spremiti ID predaje. Izvezi izvještaj.','bad');return;}
      var req=Object.assign({},d,{akcija:'samoprocjena_v2',submissionId:attempt.id,sifra:code.value.trim()});
      busy=true;send.disabled=true;reset.disabled=true;send.textContent='Slanje…';message('Predaja u tijeku. Ne zatvaraj stranicu.');
      var controller=typeof AbortController==='function'?new AbortController():null,timer=controller?setTimeout(function(){controller.abort();},60000):null;
      var opts={method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},credentials:'omit',redirect:'follow',body:JSON.stringify(req)};if(controller)opts.signal=controller.signal;
      fetch(C.predaja,opts).then(function(r){if(!r.ok)throw Error();return r.json();}).then(function(r){
        if(!r||r.ok!==true){if(active())message(r&&r.poruka||'Predaja nije potvrđena. Pokušaj ponovno.','bad');return;}
        if(r.submissionId!==attempt.id||typeof r.potvrda!=='string'||!r.potvrda||['PDF','HTML'].indexOf(r.format)<0)throw Error();
        attempt.receipt={potvrda:r.potvrda,format:r.format,bodovi:r.bodovi,maxBodova:r.maxBodova,nedostaje:r.nedostaje};var saved=S.write(receiptKey,attempt);
        if(active()){showReceipt(attempt.receipt);if(raw!==JSON.stringify(content()))msg.textContent+=' Trenutačne izmjene još nisu predane.';if(!saved)msg.textContent+=' Zapiši potvrdu; nije lokalno spremljena.';code.value='';}
      }).catch(function(){if(active())message('Nije primljena potvrda. Rad je možda spremljen. Ponovi isti sadržaj i šifru; nemoj brisati nacrt.','bad');}).then(function(){if(timer)clearTimeout(timer);finish();});
    };
    reset.onclick=function(){if(busy||!active())return;if(!confirm('Obrisati sve odgovore? Potvrde prethodnih predaja ostaju.'))return;if(key&&!S.remove(key)){message('Brisanje nacrta nije uspjelo.','bad');return;}fill(null);code.value='';draftStatus.textContent='Odgovori obrisani.';message('');restoreReceipt();};
    function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
    exp.onclick=function(){if(!active())return;var a=answers(),h='<!doctype html><html lang="hr"><meta charset="utf-8"><title>Izvještaj</title><style>body{font:16px Arial;max-width:800px;margin:24px auto}p{white-space:pre-wrap;overflow-wrap:break-word}</style><h1>'+esc(cfg.naslov)+'</h1><p>'+esc(valid?p.ime+' '+p.prezime+' – '+p.odjeljenje:'Gost')+'</p><p>Rezervna kopija; nije potvrda predaje.</p>',g=null;cfg.pitanja.forEach(function(q){if(q.cjelina!==g){g=q.cjelina;h+='<h2>'+esc(g)+'</h2>';}var v=a[q.id];if(q.vrsta!=='TEKST'){var vals=Array.isArray(v)?v:[v];v=q.opcije.filter(function(o){return vals.indexOf(o.id)>=0;}).map(function(o){return o.tekst;}).join('; ');}h+='<p><b>'+esc(q.pitanje)+'</b><br>'+esc(v||'Nije odgovoreno')+'</p>';});var url=URL.createObjectURL(new Blob([h],{type:'text/html;charset=utf-8'})),aTag=node('a');aTag.href=url;aTag.download='Samoprocjena_'+cfg.zadatak+'.html';document.body.appendChild(aTag);aTag.click();aTag.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);};
    form.addEventListener('submit',function(e){e.preventDefault();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})(window);
