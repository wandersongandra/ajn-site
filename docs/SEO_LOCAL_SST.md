# Validação do SEO local e dos orçamentos de SST

## URLs existentes e função de cada página

| Página | Papel |
| --- | --- |
| `/elaboracao-pgr/` | Proposta para elaborar ou revisar o PGR, com inventário e plano de ação. |
| `/elaboracao-do-pgr-pcmso/` | Guia de alinhamento para RH e SST, sem substituir o trabalho técnico ou médico. |
| `/elaboracao-pgr-pcmso/` | Cotação dos dois programas em conjunto. |
| `/emissao-ltcat/` | Escopo de emissão, responsabilidade e finalidade previdenciária. |
| `/orcamento-ltcat/` | Fatores de preço e checklist para comparar propostas. |
| `/ltcat-orcamento/` | Checklist informativo para reunir dados antes de pedir orçamento. |
| `/orcamento-pgr/` | Proposta para PGR; recebe links do serviço de elaboração e do guia sobre a transição do PPRA. |
| `/servicos/pcmso-e-asos/` | Gestão para empresas e limites entre atribuições médicas e apoio administrativo. |
| `/orcamento-pcmso/` | Cotação de PCMSO para empresas. |
| `/medicoes-ambientais-ocupacionais/` | Escopo por agente, etapas de campo e orçamento de medições. |

Não consolidar URLs do legado apenas pelo título ou pela semelhança do tema. Se duas URLs receberem impressões para a mesma consulta, revisar se atendem a mesma necessidade e avaliar a estabilidade do padrão antes de propor consolidação.

## Prioridade e evidência desta rodada

- No build de produção de referência, apenas 4 páginas no sitemap tinham link no conteúdo para orçamento de PGR, e 5 para orçamento de LTCAT. Esses números são contagens de links internos por página de origem, não dados de impressões nem de posição.
- Guias que já explicam necessidade, escopo ou preço agora encaminham o leitor à página correspondente de contratação. A oferta de PPCIP e regularização mantém URL e intenção distintas; ambos continuam no sitemap.
- Nenhuma URL foi removida, consolidada ou desindexada. O título novo diferencia elaboração/revisão de PGR da consulta de preço. Não foi possível extrair consultas, cliques ou posições recentes: OpenGSC exige sessão autenticada e o conector alternativo não tem assinatura ativa.

## Como medir

1. No Search Console ou OpenGSC, extraia 90 dias de pesquisa Web para a propriedade da AJN com consulta, página, impressões, cliques, CTR e posição média. Separe consultas com a marca, de compra (orçamento, elaboração, emissão, dosimetria) e informativas. Use linhas consulta × página se a integração permitir; limitações de amostragem e consultas anônimas devem ser anotadas. País e dispositivo podem ser comparados, mas o Search Console não confirma a cidade de origem de cada consulta.
2. Registre a data de publicação, quando houver. Compare janelas equivalentes de 28 dias, com a mesma composição de dias da semana, antes e depois. Priorize cliques de consultas comerciais e CTR de páginas com volume suficiente. Verifique indexação antes de interpretar variações. Não tome posição média como classificação fixa em Belo Horizonte.
3. Reutilize o GA4 com consentimento. `contact_channel_click` por `page_path` e `channel=whatsapp` é intenção de contato. `contact_form_submit` é resposta HTTP aceita pelo receptor, não confirmação de entrega. O indicador comercial é o número de pedidos recebidos e qualificados internamente por serviço e canal, separado da contagem de cliques. Não envie dados pessoais de leads, mensagens, ASOs ou documentos de clientes para o GA4 nem coloque esses dados em URLs.
4. Para comparar visibilidade local, documente ponto de observação, horário, dispositivo e termos. Registre separadamente anúncios, mapa e links orgânicos. Não use uma única observação como prova de causalidade.

## O que depende de confirmação da AJN

- Endereço público correto e se existe atendimento presencial nesse local. Alinhar site, Perfil da Empresa, LinkedIn e diretórios só depois da confirmação. Não declarar sede em outras cidades nem criar páginas repetidas por município.
- Nome, função e registro do responsável técnico, se a empresa os confirmar para uso público; arranjo e local dos exames quando confirmado pela operação. Não publicar informações clínicas.
- Casos reais autorizados para PGR, LTCAT ou medições: setor, problema, escopo executado, evidência e resultado demonstrável. Confirmar permissão antes de publicar nomes, fotos, depoimentos ou logos. Um exemplo didático não é case da AJN.
- Pedir avaliações genuínas a clientes atendidos, sem incentivos, por um canal aprovado. Nenhuma avaliação, perfil ou mensagem é alterada por este PR.
