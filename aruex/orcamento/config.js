/* Configuração do envio da solicitação de orçamento (Aruex).
   endpoint vazio  = MODO PRÉVIA: o PDF é gerado no navegador e oferecido para baixar e enviar por e-mail
                     (nada sai do computador do visitante).
   endpoint preenchido = MODO ATIVO: o PDF e os dados vão por POST para o serviço de envio
                     (ver ../servidor/LEIA-ME.md), que manda o e-mail com o PDF anexo para o destino. */
window.ARUEX_CONFIG = {
  endpoint: "",                       // ex.: "https://aruex-orcamento.<conta>.workers.dev"
  destino: "contato@norionano.com.br",
  whatsapp: "5547997687506"
};
