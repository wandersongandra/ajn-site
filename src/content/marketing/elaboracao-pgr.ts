import type { MarketingContent } from '../types';

export const elaboracaoPgr = {
  slug: 'elaboracao-pgr',
  path: '/elaboracao-pgr',
  title: 'Elaboração de PGR e Gestão de Riscos | AJN',
  description: 'Elaboração de PGR com inventário de riscos ocupacionais e plano de ação conforme a NR-1. Entenda o escopo e solicite uma avaliação da AJN.',
  heading: 'Elaboração de PGR',
  images: [
    { src: '/images/content/marketing/elaboracao-pgr/elaboracao-pgr-01.webp', alt: 'Elaboração de PGR' },
    { src: '/images/content/marketing/elaboracao-pgr/elaboracao-pgr-02.webp', alt: 'Documentação de gerenciamento de riscos ocupacionais' },
    { src: '/images/content/marketing/elaboracao-pgr/elaboracao-pgr-03.webp', alt: 'Avaliação de riscos no ambiente de trabalho' },
  ],
  sections: [
    {
      heading: 'Elaboração ou revisão do PGR em Belo Horizonte',
      paragraphs: [
        'A AJN atende empresas que precisam estruturar o primeiro PGR ou revisar um programa existente. A proposta delimita quais unidades e atividades serão avaliadas e em que situações será necessário ir a campo.',
        { segments: ['Já tem informações sobre a unidade? ', { text: 'Solicite uma proposta de PGR pelo formulário', href: '/contato/' }, '.'] },
      ],
    },
    {
      heading: 'O que deve constar no PGR?',
      paragraphs: [
        'O Programa de Gerenciamento de Riscos (PGR) faz parte do gerenciamento de riscos ocupacionais previsto na NR-1. Ele organiza os perigos identificados nas atividades, a avaliação dos riscos e as medidas de prevenção necessárias.',
        'O PGR contém, no mínimo, o inventário de riscos ocupacionais e o plano de ação. Seu conteúdo deve refletir as atividades e as condições reais de trabalho, e não apenas um modelo genérico de documento.',
      ],
      lists: [{ items: [
        'Inventário: caracterização das atividades, identificação dos perigos e avaliação dos riscos ocupacionais.',
        'Plano de ação: medidas de prevenção, prioridades, responsáveis, prazos e acompanhamento.',
        'Revisão: atualização do inventário e do plano sempre que as condições da atividade exigirem.',
      ] }],
    },
    {
      heading: 'Como definimos o escopo do serviço',
      paragraphs: [
        'Para avaliar a demanda, é importante conhecer o estabelecimento, as atividades executadas, os ambientes, as funções envolvidas e os documentos de SST já disponíveis.',
        'O escopo define o levantamento, a documentação a revisar e os entregáveis. Quando a análise indicar necessidade de avaliação em campo ou medições, essas etapas devem constar da proposta.',
        { segments: ['Veja as ', { text: 'medições ocupacionais de ruído, calor e iluminamento', href: '/medicoes-ambientais-ocupacionais/' }, ' e como o inventário de riscos se relaciona com a ', { text: 'gestão de PCMSO e ASOs', href: '/servicos/pcmso-e-asos/' }, '.'] },
      ],
    },
    {
      heading: 'Quando o PGR precisa ser revisto?',
      paragraphs: [
        'Mudanças em processos, equipamentos, ambientes ou organização do trabalho podem exigir revisão da avaliação de riscos e das medidas de prevenção. O acompanhamento das ações também faz parte da gestão contínua.',
        'A NR-1 prevê situações de dispensa da elaboração do PGR para determinados empregadores, conforme condições específicas. A aplicabilidade deve ser avaliada caso a caso.',
        { segments: [
          'Consulte também as ',
          { text: 'orientações oficiais do Ministério do Trabalho e Emprego sobre PGR', href: 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/pgr/' },
          '.',
        ] },
      ],
    },
    {
      heading: 'Converse com a AJN sobre o seu PGR',
      paragraphs: [
        'Informe a cidade e o número de unidades, o ramo da empresa, as funções, os turnos, o número aproximado de trabalhadores e o prazo desejado. Se já houver PGR, diga quando foi revisto e o que mudou na operação.',
        { segments: [
          'Veja quais informações ajudam a ',
          { text: 'pedir orçamento para elaborar ou revisar o PGR', href: '/orcamento-pgr/' },
          '. Para esclarecer outra dúvida, ',
          { text: 'entre em contato com a AJN', href: '/contato/' },
          '.',
        ] },
      ],
    },
  ],
} as const satisfies MarketingContent;
