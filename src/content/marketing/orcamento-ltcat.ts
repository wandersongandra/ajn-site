import type { MarketingContent } from '../types';

export const orcamentoLtcat = {
	slug: 'orcamento-ltcat',
	path: '/orcamento-ltcat',
	title: 'Orçamento de LTCAT para empresas | AJN Consultoria e Engenharia',
	description: 'Solicite orçamento de LTCAT para sua empresa. Conheça as etapas de levantamento, avaliação de exposição, responsabilidade técnica e entrega do laudo.',
	heading: 'Orçamento de LTCAT para empresas',
	images: [
		{ src: '/images/content/marketing/empresa-que-faz-ltcat/empresa-que-faz-ltcat-01.webp', alt: 'Orçamento ltcat' },
		{ src: '/images/content/marketing/empresa-ltcat/empresa-ltcat-02.webp', alt: 'Orçamento ltcat' },
		{ src: '/images/content/marketing/empresa-que-faz-ltcat/empresa-que-faz-ltcat-02.webp', alt: 'Orçamento ltcat' },
	],
	sections: [
		{
			heading: 'O que define o orçamento do LTCAT',
			paragraphs: [
				'O orçamento leva em conta quantas unidades, setores, funções e turnos precisam ser avaliados, quais registros técnicos já existem e se será necessário realizar visitas ou medições.',
				'Para comparar propostas, confirme se elas cobrem as mesmas unidades, funções, visitas e medições, quem assina o laudo e em que situações haverá uma etapa complementar.',
			],
		},
		{
			heading: 'Etapas que podem compor a contratação',
			paragraphs: [
				'Os procedimentos necessários variam conforme a natureza das atividades e os agentes a serem investigados. Por isso, a proposta deve identificar o que está incluído e eventuais condições para levantamentos complementares.',
			],
			lists: [{ items: [
				'Alinhamento do escopo com os responsáveis pela empresa;',
				'Planejamento de visitas e acesso aos ambientes de trabalho;',
				'Levantamento das atividades, funções e condições de exposição;',
				'Avaliações e medições tecnicamente indicadas, quando necessárias;',
				'Análise e emissão do LTCAT por profissional legalmente habilitado;',
				'Entrega do laudo e orientação sobre os limites do documento contratado.',
			] }],
		},
		{
			heading: 'Informações que agilizam sua proposta',
			paragraphs: [
				'Informe a cidade, a quantidade de unidades, o ramo de atividade, as funções a serem avaliadas e o prazo desejado. Se a empresa já dispõe de PGR, inventário de riscos ou avaliações anteriores, esses materiais podem auxiliar a análise inicial.',
				{ segments: ['Tem dúvida sobre a finalidade do documento? Veja ', { text: 'o que a emissão do LTCAT envolve', href: '/emissao-ltcat/' }, '. Não envie prontuários ou dados de trabalhadores no primeiro contato.'] },
			],
		},
		{
			heading: 'Converse com a AJN para receber uma proposta',
			paragraphs: [
				'Compartilhe o cenário da sua empresa para que possamos orientar o levantamento de informações e avaliar a viabilidade do atendimento ao escopo solicitado.',
				{ segments: ['Ligue para ', { bold: true, text: '31 98473-4644' }, ' ou ', { text: 'solicite um orçamento de LTCAT', href: '/contato/' }, '.'] },
			],
		},
	],
} as const satisfies MarketingContent;
