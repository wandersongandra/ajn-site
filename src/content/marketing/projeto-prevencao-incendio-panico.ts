import type { MarketingContent } from '../types';

export const projetoPrevencaoIncendioPanico = {
	slug: 'projeto-prevencao-incendio-panico',
	path: '/projeto-prevencao-incendio-panico',
	title: 'Projeto de Prevenção Contra Incêndio e Pânico | AJN',
	description: 'Planejamento de medidas de prevenção contra incêndio e pânico: rotas de fuga, controle de fumaça, sinalização e equipamentos de proteção.',
	heading: 'Projeto de Prevenção Contra Incêndio e Pânico',
	images: [
		{ src: '/images/content/marketing/projeto-prevencao-incendio-panico/projeto-prevencao-incendio-panico-01.webp', alt: 'Projeto de prevenção contra incêndio e pânico' },
		{ src: '/images/content/marketing/projeto-prevencao-incendio-panico/projeto-prevencao-incendio-panico-02.webp', alt: 'Plantas técnicas de rotas de fuga e combate a incêndio' },
		{ src: '/images/content/marketing/projeto-prevencao-incendio-panico/projeto-prevencao-incendio-panico-03.webp', alt: 'Equipamentos preventivos dimensionados conforme CBMMG' },
	],
	sections: [
		{
			heading: 'Foco na evacuação segura e na prevenção de sinistros',
			paragraphs: [
				'O projeto de prevenção contra incêndio e pânico dimensiona medidas como saídas de emergência, iluminação e sinalização para reduzir os riscos e facilitar a evacuação em uma emergência. A proteção também depende da implantação, manutenção e operação dessas medidas.',
				'A AJN Consultoria e Engenharia elabora o projeto completo em Belo Horizonte e Minas Gerais observando rigorosamente os parâmetros da legislação estadual e das Instruções Técnicas do CBMMG.',
			],
		},
		{
			heading: 'Elementos técnicos detalhados nas pranchas do projeto',
			paragraphs: [
				'De acordo com o uso e as condições da edificação, as pranchas orientam a execução das medidas aplicáveis. O projeto pode especificar:',
			],
			lists: [
				{
					items: [
						'Cálculo da população por pavimento com base nos coeficientes de ocupação da IT 08 do CBMMG;',
						'Dimensionamento de acessos, descargas, escadas comuns ou enclausuradas, guarda-corpos e corrimãos;',
						'Posicionamento e autonomia do sistema de iluminação de emergência (aclaramento e balizamento) e placas fotoluminescentes com sentido de rota de fuga;',
						'Localização de acionadores manuais, sirenes audiovisuais, detectores de fumaça, extintores e pontos de hidrantes;',
						'Acesso de viaturas do Corpo de Bombeiros na fachada e localização do registro de recalque no passeio.',
					],
				},
			],
		},
		{
			heading: 'Regularização completa junto ao Corpo de Bombeiros',
			paragraphs: [
				'Se o imóvel recebeu uma notificação ou precisa de regularização, a AJN pode avaliar as pendências, elaborar o projeto e orientar a preparação para as etapas aplicáveis. A análise, a vistoria quando exigida e a emissão do AVCB são de competência do CBMMG.',
				{
					segments: [
						'Em Minas Gerais, o projeto pode integrar o Processo de Segurança Contra Incêndio e Pânico (PSCIP), conforme o enquadramento do imóvel. Consulte a ',
						{ text: 'IT 03 na página de normas técnicas do CBMMG', href: 'https://www.bombeiros.mg.gov.br/normastecnicas' },
						'.',
					],
				},
				{
					segments: [
						'Veja também nossa página sobre ',
						{ text: 'Regularização de Imóveis junto ao Corpo de Bombeiros', href: '/servicos/regularizacao-de-imoveis-junto-ao-corpo-de-bombeiros/' },
						'.',
					],
				},
			],
		},
		{
			heading: 'Peça seu orçamento de projeto à AJN',
			paragraphs: [
				'Informe a localização, a área construída e o uso da edificação para nossa equipe de engenharia preparar uma proposta.',
				{
					segments: [
						'Ligue para ',
						{ bold: true, text: '31 98473-4644' },
						' ou ',
						{ text: 'fale conosco pelo formulário de contato', href: '/contato/' },
						'.',
					],
				},
			],
		},
	],
} as const satisfies MarketingContent;
