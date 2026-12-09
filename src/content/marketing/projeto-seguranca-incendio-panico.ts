import type { MarketingContent } from '../types';

export const projetoSegurancaIncendioPanico = {
	slug: 'projeto-seguranca-incendio-panico',
	path: '/projeto-seguranca-incendio-panico',
	title: 'Projeto de Segurança Contra Incêndio e Pânico | AJN',
	description: 'Elaboração de projeto de segurança contra incêndio e pânico com dimensionamento de saídas de emergência, compartimentação e equipamentos.',
	heading: 'Projeto de Segurança Contra Incêndio e Pânico',
	images: [
		{ src: '/images/content/marketing/projeto-seguranca-incendio-panico/projeto-seguranca-incendio-panico-01.webp', alt: 'Projeto de segurança contra incêndio e pânico' },
		{ src: '/images/content/marketing/projeto-seguranca-incendio-panico/projeto-seguranca-incendio-panico-02.webp', alt: 'Vistoria técnica de rotas de fuga e hidrantes' },
		{ src: '/images/content/marketing/projeto-seguranca-incendio-panico/projeto-seguranca-incendio-panico-03.webp', alt: 'Dimensionamento de medidas preventivas conforme CBMMG' },
		{ src: '/images/content/marketing/projeto-seguranca-incendio-panico/projeto-seguranca-incendio-panico-04.webp', alt: 'Inspeção de sistemas de alarme e iluminação de emergência' },
		{ src: '/images/content/marketing/projeto-seguranca-incendio-panico/projeto-seguranca-incendio-panico-05.webp', alt: 'Plantas técnicas de segurança contra incêndio e pânico' },
		{ src: '/images/content/marketing/projeto-seguranca-incendio-panico/projeto-seguranca-incendio-panico-06.webp', alt: 'Acompanhamento de aprovação para emissão de AVCB' },
	],
	sections: [
		{
			heading: 'O que é o PSCIP exigido pelo Corpo de Bombeiros em MG',
			paragraphs: [
				'Em Minas Gerais, PSCIP significa Processo de Segurança Contra Incêndio e Pânico. O projeto técnico não é o processo: plantas, memoriais e documentos de responsabilidade técnica podem compor o PSCIP, conforme o enquadramento e as exigências aplicáveis ao imóvel.',
				'A AJN Consultoria e Engenharia elabora projetos e presta apoio técnico na tramitação para indústrias, galpões, comércios, condomínios, escolas, clínicas e prédios corporativos em Belo Horizonte e Minas Gerais.',
			],
		},
		{
			heading: 'Enquadramento do PSCIP conforme as características do imóvel',
			paragraphs: [
				{
					segments: [
						'A ocupação, a área, a altura e o risco de incêndio influenciam o enquadramento. Consulte as ',
						{ text: 'Instruções Técnicas 01 e 03 do CBMMG', href: 'https://www.bombeiros.mg.gov.br/normastecnicas' },
						' para identificar a modalidade, os documentos e as etapas exigidas.',
					],
				},
			],
			lists: [
				{
					items: [
						'Projeto Técnico Simplificado (PTS): modalidade aplicável quando o imóvel se enquadra nos critérios da Instrução Técnica 01; só a metragem não define o procedimento.',
						'Projeto Técnico (PT): modalidade que envolve a análise da documentação de projeto pelo CBMMG, de acordo com as exigências aplicáveis.',
						'Imóvel com processo anterior: mudanças de área, layout ou ocupação devem ser avaliadas para identificar se exigem alteração do processo ou das medidas de segurança.',
					],
				},
			],
		},
		{
			heading: 'Apoio técnico para análise e vistoria',
			paragraphs: [
				'Conforme o escopo contratado, a AJN pode realizar o levantamento, elaborar o projeto, apoiar o protocolo e orientar a preparação para a vistoria. A análise do processo e a emissão do AVCB cabem ao CBMMG e dependem do atendimento aos requisitos aplicáveis.',
				{
					segments: [
						'Saiba mais em nossa página do serviço de ',
						{ text: 'Projetos de Combate a Incêndio e Pânico (PPCIP)', href: '/servicos/projetos-de-combate-a-incendio-e-panico-ppcip/' },
						' e ',
						{ text: 'Regularização de Imóveis junto ao Corpo de Bombeiros', href: '/servicos/regularizacao-de-imoveis-junto-ao-corpo-de-bombeiros/' },
						'.',
					],
				},
			],
		},
		{
			heading: 'Inicie seu PSCIP com a AJN Consultoria e Engenharia',
			paragraphs: [
				'Envie a metragem da edificação, o endereço e a atividade desenvolvida para receber nosso orçamento detalhado.',
				{
					segments: [
						'Ligue para ',
						{ bold: true, text: '31 98473-4644' },
						' ou ',
						{ text: 'solicite contato pelo site', href: '/contato/' },
						'.',
					],
				},
			],
		},
	],
} as const satisfies MarketingContent;
