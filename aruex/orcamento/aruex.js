/* Aruex · landing de venda · v0.3
   1) animações que acontecem uma vez (surgir ao rolar, contadores), topo e botão fixo no celular
   2) formulário em 3 etapas com validação
   3) geração do PDF da solicitação no navegador (sem biblioteca externa)
   4) envio: endpoint configurado em config.js, ou modo prévia (baixar PDF + e-mail pronto) */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var CFG = window.ARUEX_CONFIG || { endpoint: "", destino: "contato@norionano.com.br" };
  var semMovimento = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  /* ---------- 1. ANIMAÇÕES ---------- */
  // entrada ao rolar (com rede de segurança: tudo aparece em 2,5 s mesmo sem observador)
  var reveals = [].slice.call(doc.querySelectorAll(".reveal,.reveal-esq,.reveal-dir,.reveal-zoom"));
  function mostra(el) { el.classList.add("vis"); }
  if (semMovimento || !("IntersectionObserver" in window)) { reveals.forEach(mostra); }
  else {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) {
          var irmaos = [].slice.call(e.target.parentNode.children).filter(function (c) { return /reveal/.test(c.className); });
          e.target.style.transitionDelay = Math.min(irmaos.indexOf(e.target), 6) * 70 + "ms";
          mostra(e.target); io.unobserve(e.target);
          if (e.target.querySelector("[data-conta]")) conta(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
    setTimeout(function () { reveals.forEach(function (el) { if (!el.classList.contains("vis")) { mostra(el); conta(el); } }); }, 2500);
  }
  // contadores
  function conta(bloco) {
    [].slice.call(bloco.querySelectorAll("[data-conta]")).forEach(function (el) {
      if (el.dataset.feito) return; el.dataset.feito = 1;
      var alvo = parseFloat(el.dataset.conta), dec = +(el.dataset.dec || 0), t0 = null, dur = 1100;
      if (semMovimento) return;
      function passo(t) {
        if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), v = alvo * (1 - Math.pow(1 - p, 3));
        el.textContent = v.toFixed(dec).replace(".", ","); if (p < 1) requestAnimationFrame(passo);
      }
      requestAnimationFrame(passo);
    });
  }
  // topo com sombra, menu ativo e botão fixo no celular
  var topo = doc.getElementById("topo"), cta = doc.querySelector(".cta-movel"), orc = doc.getElementById("orcamento");
  var links = [].slice.call(doc.querySelectorAll(".menu a"));
  function aoRolar() {
    var y = window.scrollY;
    topo.classList.toggle("rolou", y > 10);
    var r = orc.getBoundingClientRect();
    cta.classList.toggle("mostra", y > 500 && !(r.top < innerHeight && r.bottom > 0));
    var atual = null;
    links.forEach(function (a) { var s = doc.querySelector(a.getAttribute("href")); if (s && s.getBoundingClientRect().top < 140) atual = a; });
    links.forEach(function (a) { a.classList.toggle("atual", a === atual); });
  }
  addEventListener("scroll", aoRolar, { passive: true }); aoRolar();

  /* ---------- 2. FORMULÁRIO EM ETAPAS ---------- */
  var form = doc.getElementById("form-orc"), etapas = [].slice.call(form.querySelectorAll(".etapa")),
    trilha = [].slice.call(form.querySelectorAll(".trilha li")), barra = doc.getElementById("barra"),
    bVoltar = doc.getElementById("b-voltar"), bAvancar = doc.getElementById("b-avancar"), bEnviar = doc.getElementById("b-enviar"),
    erro = doc.getElementById("f-erro"), ok = doc.getElementById("f-ok"), atual = 1;

  function vaiPara(n) {
    atual = n;
    etapas.forEach(function (f, i) { var on = i + 1 === n; f.hidden = !on; f.classList.toggle("ativa", on); });
    trilha.forEach(function (li, i) { li.classList.toggle("ativa", i + 1 === n); li.classList.toggle("feita", i + 1 < n); });
    barra.style.width = (n / 2 * 100) + "%";
    bVoltar.hidden = n === 1; bAvancar.hidden = n === 2; bEnviar.hidden = n !== 2;
    erro.hidden = true;
  }
  function validaEtapa(n) {
    var campos = [].slice.call(etapas[n - 1].querySelectorAll("input,select,textarea")), primeiro = null, msgs = [];
    campos.forEach(function (c) {
      var lbl = form.querySelector('label[for="' + c.id + '"]'), nome = lbl ? lbl.textContent.replace("*", "").trim() : c.name;
      var bad = false;
      if (c.type === "checkbox") bad = c.required && !c.checked;
      else if (c.required && !c.value.trim()) bad = true;
      else if (c.type === "email" && c.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value.trim())) { bad = true; nome = "E-mail válido"; }
      else if (c.type === "tel" && c.value && c.value.replace(/\D/g, "").length < 10) { bad = true; nome = "Telefone com DDD"; }
      else if (c.id === "f-doc" && c.value) { var _nd = c.value.replace(/\D/g, "").length; if (_nd !== 11 && _nd !== 14) { bad = true; nome = "CNPJ (14 dígitos) ou CPF (11 dígitos)"; } }
      c.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) { msgs.push(c.type === "checkbox" ? "o consentimento" : nome); if (!primeiro) primeiro = c; }
    });
    if (primeiro) { erro.textContent = "Confira: " + msgs.join(", ") + "."; erro.hidden = false; primeiro.focus(); return false; }
    erro.hidden = true; return true;
  }
  bAvancar.addEventListener("click", function () { if (validaEtapa(atual)) { vaiPara(atual + 1); focaEtapa(); } });
  bVoltar.addEventListener("click", function () { vaiPara(atual - 1); focaEtapa(); });
  function focaEtapa() { var c = etapas[atual - 1].querySelector("input,select"); if (c) c.focus({ preventScroll: true }); form.scrollIntoView({ behavior: semMovimento ? "auto" : "smooth", block: "start" }); }
  form.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") === "true") e.target.setAttribute("aria-invalid", "false"); });
  // Enter avança em vez de enviar antes da hora
  form.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName !== "TEXTAREA" && atual < 2) { e.preventDefault(); bAvancar.click(); } });

  // máscaras leves
  var tel = doc.getElementById("f-tel");
  tel.addEventListener("input", function () {
    var d = tel.value.replace(/\D/g, "").slice(0, 11);
    tel.value = d.length > 10 ? "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7) : d.length > 6 ? "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6) : d.length > 2 ? "(" + d.slice(0, 2) + ") " + d.slice(2) : d;
  });
  // documento: CNPJ (14 díg.) ou CPF (11 díg.), máscara pelo tamanho
  var fdoc = doc.getElementById("f-doc");
  fdoc.addEventListener("input", function () {
    var d = fdoc.value.replace(/\D/g, "").slice(0, 14), r = d;
    if (d.length <= 11) {
      if (d.length > 9) r = d.replace(/^(\d{3})(\d{3})(\d{3})(\d+)/, "$1.$2.$3-$4");
      else if (d.length > 6) r = d.replace(/^(\d{3})(\d{3})(\d+)/, "$1.$2.$3");
      else if (d.length > 3) r = d.replace(/^(\d{3})(\d+)/, "$1.$2");
    } else {
      if (d.length > 12) r = d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d+)/, "$1.$2.$3/$4-$5");
      else r = d.replace(/^(\d{2})(\d{3})(\d{3})(\d+)/, "$1.$2.$3/$4");
    }
    fdoc.value = r;
  });

  /* ---------- 3. PDF (gerador próprio, PDF 1.4, Helvetica WinAnsi + logo JPEG) ---------- */
  var WIN = { "\u2013": 150, "\u2014": 151, "\u2018": 145, "\u2019": 146, "\u201C": 147, "\u201D": 148, "\u2022": 149, "\u2026": 133, "\u20AC": 128, "\u2212": 45 };
  function enc(s) { var o = ""; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i), ch = s[i]; if (WIN[ch]) c = WIN[ch]; else if (c > 255) c = 63; o += String.fromCharCode(c); } return o; }
  function esc(s) { return enc(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/[\r\n\t]/g, " "); }
  // larguras aproximadas da Helvetica (por 1000 unidades) para quebrar linhas
  function larg(s, tam, negrito) {
    var w = 0; for (var i = 0; i < s.length; i++) { var c = s[i];
      w += /[il.,:;'|!]/.test(c) ? 260 : /[fjtrI ]/.test(c) ? 300 : /[mwMW]/.test(c) ? 860 : /[A-Z]/.test(c) ? 680 : /[0-9]/.test(c) ? 556 : 540; }
    return w * tam / 1000 * (negrito ? 1.06 : 1);
  }
  function quebra(txt, tam, max, negrito) {
    var linhas = []; String(txt).split(/\n/).forEach(function (par) {
      var pal = par.split(/\s+/), l = "";
      pal.forEach(function (p) { var t = l ? l + " " + p : p; if (larg(t, tam, negrito) > max && l) { linhas.push(l); l = p; } else l = t; });
      linhas.push(l);
    }); return linhas;
  }
  var logoBytes = null;
  fetch("img/logo-pdf.jpg").then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) { if (b) logoBytes = new Uint8Array(b); }).catch(function () {});

  function gerarPDF(dados, prot, quando) {
    var A4W = 595.28, A4H = 841.89, M = 48, paginas = [], s = "", y;
    var MAR = "0 0.153 0.337", CIA = "0.165 0.686 0.894", VER = "0.18 0.545 0.204", CIN = "0.31 0.35 0.41", PRE = "0.157 0.157 0.157";
    function txt(x, yy, tam, cor, t, negrito) { s += "BT /" + (negrito ? "F2" : "F1") + " " + tam + " Tf " + cor + " rg " + x.toFixed(2) + " " + yy.toFixed(2) + " Td (" + esc(t) + ") Tj ET\n"; }
    function rect(x, yy, w, h, cor) { s += cor + " rg " + x + " " + yy + " " + w + " " + h + " re f\n"; }
    function linha(yy) { s += "0.89 0.875 0.81 RG 0.8 w " + M + " " + yy + " m " + (A4W - M) + " " + yy + " l S\n"; }
    function cabecalho(primeira) {
      rect(0, A4H - 92, A4W, 92, MAR); rect(0, A4H - 96, A4W, 4, CIA);
      if (logoBytes) s += "q 124 0 0 40.1 " + M + " " + (A4H - 66) + " cm /Im1 Do Q\n";
      else txt(M, A4H - 52, 22, "1 1 1", "NÓRIO", true);
      txt(A4W - M - 240, A4H - 42, 15, "1 1 1", "Solicitação de orçamento · Aruex", true);
      txt(A4W - M - 240, A4H - 62, 10, "0.84 0.89 0.95", "Protocolo " + prot + " · " + quando, false);
      y = A4H - 128;
      if (primeira) {
        txt(M, y, 20, MAR, dados["Nome"] || dados["Tipo"] || "Solicitação", true); y -= 18;
        txt(M, y, 11, CIN, (dados["Tipo"] || "") + "  ·  " + (dados["Cidade"] || "") + " / " + (dados["UF"] || ""), false); y -= 26;
      }
    }
    function novaPagina() { if (s) paginas.push(s); s = ""; cabecalho(false); }
    function garante(h) { if (y - h < 70) novaPagina(); }
    function secao(titulo) { garante(40); y -= 6; txt(M, y, 10, "0.039 0.431 0.612", titulo.toUpperCase(), true); y -= 8; linha(y); y -= 18; }
    function campo(rot, val) {
      if (val === undefined || val === null || String(val).trim() === "") val = "—";
      var ls = quebra(String(val), 11.5, A4W - M * 2 - 170, false); garante(ls.length * 15 + 6);
      txt(M, y, 10, CIN, rot, true);
      ls.forEach(function (l, i) { txt(M + 170, y - i * 15, 11.5, PRE, l, false); });
      y -= ls.length * 15 + 8;
    }
    cabecalho(true);
    // destaque do pedido
    garante(64); rect(M, y - 44, A4W - M * 2, 52, "0.91 0.96 0.91"); rect(M, y - 44, 4, 52, VER);
    txt(M + 16, y - 10, 10, "0.122 0.42 0.149", "PEDIDO", true);
    var q = parseInt(dados["Quantidade (galões de 5 L)"], 10) || 0;
    txt(M + 16, y - 30, 15, MAR, (dados["Interesse"] || "Orçamento") + (q ? "  ·  " + q + (q === 1 ? " galão" : " galões") + " de 5 L (" + q * 20 + " L de calda)" : ""), true);
    y -= 72;
    secao("Contato");
    campo("Nome", dados["Nome"]); campo("Cargo ou função", dados["Cargo"]); campo("E-mail", dados["E-mail"]); campo("Telefone / WhatsApp", dados["Telefone"]);
    secao("Instituição");
    campo("CNPJ / CPF", dados["CNPJ/CPF"]);
    campo("Tipo", dados["Tipo"]);
    campo("Cidade / UF", (dados["Cidade"] || "") + " / " + (dados["UF"] || ""));
    secao("Solicitação");
    campo("Tamanho da área", dados["Tamanho da área para aplicação"] ? dados["Tamanho da área para aplicação"] + " " + (dados["Unidade da área"] || "") : "");
    secao("Registro");
    campo("Consentimento LGPD", dados["Consentimento LGPD"] === "Sim" ? "Sim, autorizou o uso dos dados para resposta" : "Não");
    campo("Origem", "Página Aruex (QR Code do flyer) · " + location.href.split("#")[0].split("?")[0]);
    paginas.push(s);

    // montagem dos objetos
    var objs = [], nPag = paginas.length, temLogo = !!logoBytes;
    // 1 catálogo, 2 páginas, 3 F1, 4 F2, 5 logo?, depois pares (página, conteúdo)
    var base = temLogo ? 6 : 5, kids = [];
    for (var i = 0; i < nPag; i++) kids.push((base + i * 2) + " 0 R");
    objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objs[2] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + nPag + " >>";
    objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
    objs[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
    var res = "<< /Font << /F1 3 0 R /F2 4 0 R >>" + (temLogo ? " /XObject << /Im1 5 0 R >>" : "") + " >>";
    paginas.forEach(function (conteudo, i) {
      var rodape = "BT /F1 8.5 Tf 0.31 0.35 0.41 rg " + M + " 34 Td (" + esc("Gerado pela página Aruex · Nório Nanotecnologia · contato@norionano.com.br · (47) 99768-7506") + ") Tj ET\n" +
        "BT /F1 8.5 Tf 0.31 0.35 0.41 rg " + (A4W - M - 40) + " 34 Td (" + esc("Pág. " + (i + 1) + "/" + nPag) + ") Tj ET\n";
      var c = conteudo + rodape;
      objs[base + i * 2] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + A4W + " " + A4H + "] /Resources " + res + " /Contents " + (base + i * 2 + 1) + " 0 R >>";
      objs[base + i * 2 + 1] = { stream: enc(c) };
    });
    var partes = [], tam = 0, offs = [];
    function add(x) { partes.push(x); tam += x.length; }
    add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    var total = base + nPag * 2;
    for (var k = 1; k < total; k++) {
      offs[k] = tam;
      if (k === 5 && temLogo) {
        add("5 0 obj\n<< /Type /XObject /Subtype /Image /Width 770 /Height 249 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + logoBytes.length + " >>\nstream\n");
        partes.push(logoBytes); tam += logoBytes.length; add("\nendstream\nendobj\n");
      } else if (objs[k] && objs[k].stream !== undefined) {
        add(k + " 0 obj\n<< /Length " + objs[k].stream.length + " >>\nstream\n" + objs[k].stream + "\nendstream\nendobj\n");
      } else add(k + " 0 obj\n" + objs[k] + "\nendobj\n");
    }
    var xref = tam, x = "xref\n0 " + total + "\n0000000000 65535 f \n";
    for (k = 1; k < total; k++) x += ("0000000000" + offs[k]).slice(-10) + " 00000 n \n";
    add(x + "trailer\n<< /Size " + total + " /Root 1 0 R /Info << /Title (" + esc("Solicitação de orçamento Aruex " + prot) + ") /Producer (Nório · página Aruex) >> >>\nstartxref\n" + xref + "\n%%EOF\n");
    var blobs = partes.map(function (p) {
      if (typeof p !== "string") return p;
      var u = new Uint8Array(p.length); for (var i = 0; i < p.length; i++) u[i] = p.charCodeAt(i) & 255; return u;
    });
    return new Blob(blobs, { type: "application/pdf" });
  }

  /* ---------- 4. ENVIO ---------- */
  function coleta() {
    var d = {}; [].slice.call(form.elements).forEach(function (c) {
      if (!c.name || c.name === "_site") return;
      if ((c.type === "radio" || c.type === "checkbox") && !c.checked) { if (c.type === "checkbox") d[c.name] = "Não"; return; }
      d[c.name] = c.value.trim();
    }); return d;
  }
  function protocolo() {
    var t = new Date(), p = function (n) { return ("0" + n).slice(-2); };
    return "ARX-" + t.getFullYear() + p(t.getMonth() + 1) + p(t.getDate()) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (atual < 2) { bAvancar.click(); return; }
    if (!validaEtapa(2)) return;
    if (form.elements["_site"].value) return; // robô
    var dados = coleta(), prot = protocolo(), quando = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    var pdf = gerarPDF(dados, prot, quando), nomeArq = "Orcamento-Aruex_" + prot + ".pdf", url = URL.createObjectURL(pdf);
    window.__ultimoPDF = pdf;
    bEnviar.disabled = true; bEnviar.classList.add("enviando"); bEnviar.lastChild.textContent = " Enviando…";
    if (!CFG.endpoint) { mostraOk(false, prot, url, nomeArq, dados); return; }
    var fd = new FormData(); fd.append("protocolo", prot); fd.append("dados", JSON.stringify(dados)); fd.append("pdf", pdf, nomeArq);
    var ctrl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
    fetch(CFG.endpoint, { method: "POST", body: fd, signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error("HTTP " + r.status); mostraOk(true, prot, url, nomeArq, dados); })
      .catch(function () {
        clearTimeout(to); bEnviar.disabled = false; bEnviar.classList.remove("enviando"); bEnviar.lastChild.textContent = "Enviar solicitação";
        erro.innerHTML = "Não foi possível enviar agora. Tente de novo ou <a href=\"" + url + "\" download=\"" + nomeArq + "\">baixe o PDF</a> e envie para " + CFG.destino + ".";
        erro.hidden = false;
      });
  });
  function mostraOk(enviado, prot, url, nomeArq, dados) {
    form.hidden = true; ok.hidden = false;
    doc.getElementById("ok-prot").textContent = prot;
    var a = doc.getElementById("ok-pdf"); a.href = url; a.download = nomeArq;
    var mail = doc.getElementById("ok-mail");
    if (enviado) {
      doc.getElementById("ok-titulo").textContent = "Solicitação enviada";
      doc.getElementById("ok-texto").textContent = "Obrigado, " + (dados["Nome"] || "").split(" ")[0] + ". A equipe da Nório recebeu a sua solicitação em PDF e vai responder pelo e-mail ou telefone informado.";
      mail.hidden = true; a.className = "btn btn-verde";
    } else {
      doc.getElementById("ok-titulo").textContent = "Falta só um passo";
      doc.getElementById("ok-texto").textContent = "Sua solicitação está pronta. Toque em “Enviar por e-mail” para mandá-la à equipe da Nório (" + CFG.destino + "). Os dados já vão no texto da mensagem; se quiser, anexe também o PDF.";
      a.className = "btn btn-contorno"; mail.className = "btn btn-verde";
      var assunto = "Orçamento Aruex · " + prot + " · " + (dados["Instituição"] || "");
      var corpo = "Solicitação de orçamento Aruex\nProtocolo: " + prot + "\n\n" + Object.keys(dados).map(function (k) { return k + ": " + dados[k]; }).join("\n") + "\n\n(Opcional: anexe o PDF " + nomeArq + " baixado na página.)";
      mail.href = "mailto:" + CFG.destino + "?subject=" + encodeURIComponent(assunto) + "&body=" + encodeURIComponent(corpo);
      mail.hidden = false;
    }
    ok.focus();
    ok.scrollIntoView({ behavior: semMovimento ? "auto" : "smooth", block: "center" });
  }
  doc.getElementById("ok-nova").addEventListener("click", function () {
    form.reset(); ok.hidden = true; form.hidden = false; vaiPara(1);
    bEnviar.disabled = false; bEnviar.classList.remove("enviando"); bEnviar.lastChild.textContent = "Enviar solicitação";
    form.querySelector("input").focus();
  });
  vaiPara(1);
  // no visualizador do Artifact, baixa o PDF pela API de downloads (no site normal, window.claude não existe e o link baixa direto)
  (function () {
    var btn = doc.getElementById("ok-pdf");
    if (!btn) return;
    btn.addEventListener("click", function (ev) {
      if (!(window.claude && window.claude.use) || !window.__ultimoPDF) return;
      ev.preventDefault();
      Promise.resolve(window.claude.use("downloads")).then(function (dl) {
        if (dl) return dl.save({ filename: btn.download || "Orcamento-Aruex.pdf", data: window.__ultimoPDF });
      }).catch(function () {});
    });
  })();
  // expõe para testes automatizados
  window.__aruex = { gerarPDF: gerarPDF, coleta: coleta };
})();
