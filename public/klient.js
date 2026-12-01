// „Tajemniczy klient”: strona oczekiwania – co 4 s pyta o postęp, pokazuje bieżący krok i zrzut, po zakończeniu przeładowuje stronę. Bez cookies.
(function(){
var w=document.getElementById('kw');if(!w)return;
var id=w.getAttribute('data-id'),img=document.getElementById('kshot'),ph=document.getElementById('kph'),st=document.getElementById('kstep'),last='',fails=0;
function stage(n){for(var i=1;i<=3;i++){var e=document.getElementById('s'+i);e.className=i<n?'ok':i===n?'on':'';}}
function tick(){
  fetch('/api/walk/status?id='+id,{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
    fails=0;
    if(d.status==='done'||d.status==='error'||d.status==='none'){location.reload();return;}
    var p=d.progress;
    if(d.status==='running'&&!p){st.textContent='Otwieramy stronę…';}
    if(p){
      if(p.shot&&p.shot!==last){last=p.shot;var n=new Image();n.onload=function(){img.src=n.src;img.hidden=false;ph.hidden=true;ph.style.display='none';};n.src='/klient/'+id+'/'+p.shot;}
      if(p.phase==='check'){stage(2);st.textContent='Przejście zakończone: '+p.step+' kroków.';}
      else if(p.phase==='report'){stage(3);st.textContent='Przejście zakończone: '+p.step+' kroków.';}
      else{stage(1);st.textContent='Krok '+p.step+(p.max?' z najwyżej '+p.max:'')+' · ogląda '+(p.page||'/');}
    }
    setTimeout(tick,4000);
  }).catch(function(){fails++;setTimeout(tick,fails>5?15000:5000);});
}
tick();
})();
