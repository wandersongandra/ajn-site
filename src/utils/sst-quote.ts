import { site } from '../data/home';

const requests = new Map([
	['/elaboracao-pgr', { serviceId: 'pgr', label: 'Pedir orçamento de PGR', subject: 'elaboração ou revisão do PGR' }],
	['/elaboracao-pgr-pcmso', { serviceId: 'pgr_pcmso', label: 'Pedir orçamento de PGR e PCMSO', subject: 'elaboração conjunta de PGR e PCMSO' }],
	['/emissao-ltcat', { serviceId: 'ltcat', label: 'Pedir orçamento de LTCAT', subject: 'emissão de LTCAT' }],
	['/orcamento-ltcat', { serviceId: 'ltcat', label: 'Pedir orçamento de LTCAT', subject: 'emissão de LTCAT' }],
	['/orcamento-pcmso', { serviceId: 'pcmso', label: 'Pedir orçamento de PCMSO', subject: 'gestão de PCMSO e ASOs para a empresa' }],
	['/servicos/pcmso-e-asos', { serviceId: 'pcmso', label: 'Pedir orçamento de PCMSO', subject: 'gestão de PCMSO e ASOs para a empresa' }],
]);

export function getSstQuote(path: string) {
	const request = requests.get(path);
	if (!request) return undefined;

	const whatsapp = new URL(site.phoneHref);
	whatsapp.search = new URLSearchParams({ text: `Olá, AJN! Gostaria de solicitar um orçamento para ${request.subject}. Vou informar a cidade da unidade, a atividade da empresa e o prazo desejado.` }).toString();
	return { label: request.label, href: whatsapp.href, serviceId: request.serviceId };
}
