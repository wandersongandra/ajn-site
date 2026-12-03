import type { MarketingContent } from '../types';

export const elaboracaoDoPgrPcmso = {
	slug: 'elaboracao-do-pgr-pcmso',
	path: '/elaboracao-do-pgr-pcmso',
	title: 'Como alinhar PGR e PCMSO na prática | AJN',
	description: 'Entenda como o inventário de riscos orienta o PCMSO, o que RH e SST precisam conferir juntos e quando encaminhar mudanças ao médico responsável.',
	heading: 'Como alinhar PGR e PCMSO na prática',
	images: [
		{ src: '/images/content/marketing/elaboracao-do-pgr-pcmso/elaboracao-do-pgr-pcmso-01.webp', alt: 'Elaboração do PGR e PCMSO para empresas' },
		{ src: '/images/content/marketing/elaboracao-do-pgr-pcmso/elaboracao-do-pgr-pcmso-02.webp', alt: 'Levantamento de riscos ocupacionais para PGR e PCMSO' },
		{ src: '/images/content/marketing/elaboracao-do-pgr-pcmso/elaboracao-do-pgr-pcmso-03.webp', alt: 'Acompanhamento de programas de engenharia e saúde ocupacional' },
	],
	sections: [
		{
			heading: 'O que muda de um documento para o outro',
			paragraphs: [
				'O PGR reúne o inventário de riscos ocupacionais e o plano de ação. O PCMSO organiza o acompanhamento da saúde dos trabalhadores considerando os riscos identificados e classificados no PGR, conforme a NR-7.',
				'O inventário orienta a análise médica. Ele não substitui a decisão do médico responsável sobre o acompanhamento e os exames ocupacionais.',
			],
		},
		{
			heading: 'O que RH e SST precisam conferir juntos',
			paragraphs: [
				'Um bom ponto de partida é escolher uma unidade e verificar se os documentos descrevem a mesma operação. Confira com os responsáveis:',
			],
			lists: [{ items: [
				'Se os nomes das unidades, setores, funções e atividades correspondem ao trabalho realizado.',
				'Se o médico responsável dispõe da versão atual do inventário e das informações relevantes sobre exposições.',
				'Se houve mudança de processo, equipamento ou função que precisa ser avaliada pela equipe de SST e comunicada à área médica.',
			] }],
		},
		{
			heading: 'Exemplo de revisão após uma mudança na operação',
			paragraphs: [
				'Se uma empresa instalar uma nova máquina, primeiro a equipe de SST avalia o que mudou na atividade e na exposição e verifica se é preciso revisar o PGR. Com as informações atualizadas, o médico responsável avalia se o PCMSO precisa de ajustes.',
				'O RH pode acompanhar pendências, prazos e encaminhamentos. Prontuários, resultados e decisões clínicas permanecem sob responsabilidade dos profissionais habilitados.',
			],
		},
		{
			heading: 'Qual atendimento procurar?',
			paragraphs: [
				{ segments: ['Se o inventário ou o plano de ação estiver desatualizado, veja a ', { text: 'elaboração e revisão de PGR', href: '/elaboracao-pgr/' }, '. Para organizar exames e documentos, veja a ', { text: 'gestão de PCMSO e ASOs', href: '/servicos/pcmso-e-asos/' }, '.'] },
				{ segments: ['Se a empresa precisa cotar os dois programas, consulte a ', { text: 'contratação conjunta de PGR e PCMSO', href: '/elaboracao-pgr-pcmso/' }, '.'] },
			],
		},
	],
} as const satisfies MarketingContent;
