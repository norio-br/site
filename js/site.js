// Nório v3 (proposta) · menu do celular, filtro de soluções e formulário (abre o e-mail com a mensagem pronta)
(function(){
  var b=document.querySelector('.menu-btn'), m=document.getElementById('menu');
  if(b&&m){
    var fechar=function(){m.classList.remove('aberto');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Abrir menu');};
    b.addEventListener('click',function(){
      var aberto=m.classList.toggle('aberto');
      b.setAttribute('aria-expanded',aberto?'true':'false');
      b.setAttribute('aria-label',aberto?'Fechar menu':'Abrir menu');
    });
    m.addEventListener('click',function(e){if(e.target.closest('a'))fechar();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('aberto')){fechar();b.focus();}});
  }

  // filtro de soluções
  var lista=document.getElementById('lista');
  if(lista){
    var cartoes=[].slice.call(lista.querySelectorAll('.cartao')), chips=[].slice.call(document.querySelectorAll('.chips button'));
    var busca=document.getElementById('busca'), vazio=document.getElementById('vazio'), cont=document.getElementById('contagem');
    var area='todas';
    var norm=function(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');};
    var aplicar=function(){
      var q=norm(busca.value.trim()), n=0;
      cartoes.forEach(function(c){
        var ok=(area==='todas'||c.dataset.area===area)&&(!q||norm(c.textContent).indexOf(q)>-1);
        c.hidden=!ok; if(ok){n++; if(q){var d=c.querySelector('details'); if(d) d.open=true;}}
      });
      vazio.hidden=n>0;
      cont.textContent=n+(n===1?' área encontrada':' áreas encontradas');
    };
    var escolher=function(a){area=a;chips.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.area===a?'true':'false');});aplicar();};
    chips.forEach(function(x){x.addEventListener('click',function(){escolher(x.dataset.area);});});
    busca.addEventListener('input',aplicar);
    var p=new URLSearchParams(location.search).get('area');
    if(p&&chips.some(function(x){return x.dataset.area===p;})) escolher(p);
  }

  // formulário
  var f=document.getElementById('form-contato');
  if(!f) return;
  var sel=f.elements.assunto, q=new URLSearchParams(location.search).get('assunto');
  if(sel&&q){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===q){sel.selectedIndex=i;}}}
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var err=document.getElementById('f-erro'), falta=[];
    if(!f.elements.nome.value.trim()) falta.push('nome');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.elements.email.value.trim())) falta.push('e-mail válido');
    if(!f.elements.mensagem.value.trim()) falta.push('mensagem');
    if(!f.elements.consentimento.checked) falta.push('concordância com a política de privacidade');
    if(falta.length){err.textContent='Falta preencher: '+falta.join(', ')+'.';err.hidden=false;err.setAttribute('tabindex','-1');err.focus();return;}
    err.hidden=true;
    var seg=f.elements.segmento.value;
    var cargo=f.elements.cargo&&f.elements.cargo.value.trim();
    var corpo='Nome: '+f.elements.nome.value+'\nEmpresa/instituição: '+f.elements.organizacao.value+(seg?'\nSegmento: '+seg:'')+(cargo?'\nCargo/área: '+cargo:'')+'\nE-mail: '+f.elements.email.value+'\n\n'+f.elements.mensagem.value;
    var assunto=sel?sel.value:'Desafio de P&D';
    location.href='mailto:'+f.getAttribute('data-para')+'?subject='+encodeURIComponent('[Site] '+assunto)+'&body='+encodeURIComponent(corpo);
  });
})();
