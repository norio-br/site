// Nório · menu do celular e formulário de contato (prévia: abre o e-mail com a mensagem pronta)
(function(){
  var b=document.querySelector('.menu-btn'), m=document.getElementById('menu');
  if(b&&m){
    b.addEventListener('click',function(){
      var aberto=m.classList.toggle('aberto');
      b.setAttribute('aria-expanded',aberto?'true':'false');
      b.textContent=aberto?'Fechar':'Menu';
    });
    m.addEventListener('click',function(e){
      if(e.target.closest('a')){m.classList.remove('aberto');b.setAttribute('aria-expanded','false');b.textContent='Menu';}
    });
  }
  var f=document.getElementById('form-contato');
  if(!f) return;
  var q=new URLSearchParams(location.search).get('assunto'), sel=f.elements.assunto;
  if(q){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===q){sel.selectedIndex=i;}}}
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var err=document.getElementById('f-erro'), falta=[];
    if(!f.elements.nome.value.trim()) falta.push('nome');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.elements.email.value.trim())) falta.push('e-mail válido');
    if(!f.elements.mensagem.value.trim()) falta.push('mensagem');
    if(!f.elements.consentimento.checked) falta.push('concordância com a política de privacidade');
    if(falta.length){err.textContent='Falta preencher: '+falta.join(', ')+'.';err.hidden=false;err.focus&&err.setAttribute('tabindex','-1');err.focus();return;}
    err.hidden=true;
    var seg=f.elements.segmento&&f.elements.segmento.selectedIndex>0?f.elements.segmento.value:'';
    var corpo='Nome: '+f.elements.nome.value+'\nEmpresa/instituição: '+f.elements.organizacao.value+(seg?'\nSegmento: '+seg:'')+(f.elements.cargo&&f.elements.cargo.value.trim()?'\nCargo/área: '+f.elements.cargo.value:'')+'\nE-mail: '+f.elements.email.value+'\n\n'+f.elements.mensagem.value;
    location.href='mailto:'+f.getAttribute('data-para')+'?subject='+encodeURIComponent('[Site] '+sel.value)+'&body='+encodeURIComponent(corpo);
  });
})();
