import type { ImageMetadata } from 'astro';
import catalog from '../data/fotos.json';

type FotoEntry = { alt: string; focus: string; focusMobile: string };
export type FotoNome = keyof typeof catalog;

// Masters tratados por scripts/photo-prep.mjs (gerados a cada build).
const masters = import.meta.glob<{ default: ImageMetadata }>('../assets/fotos/*.webp', { eager: true });

export function foto(nome: FotoNome) {
	const mod = masters[`../assets/fotos/${nome}.webp`];
	if (!mod) throw new Error(`Foto "${nome}" não encontrada. Rode o build novamente (scripts/photo-prep.mjs).`);
	const entry = catalog[nome] as FotoEntry;
	return { src: mod.default, alt: entry.alt, focus: entry.focus, focusMobile: entry.focusMobile };
}

/** Foto real usada em cada serviço (índice de serviços e páginas de detalhe). */
export const fotoDoServico: Record<string, FotoNome> = {
	'/servicos/assessoria-e-consultoria-em-saude-ocupacional': 'vistoria-canteiro',
	'/elaboracao-pgr': 'conversa-prevencao-campo',
	'/emissao-ltcat': 'equipe-ajn-telhado',
	'/servicos/gestao-do-e-social': 'profissional-conferindo-documentos',
	'/servicos/pcmso-e-asos': 'equipe-obra-epi',
	'/servicos/pericias-em-periculosidade-e-insalubridade': 'equipe-epi-area-escavada',
	'/servicos/treinamento-de-nrs': 'turma-em-sala-hemarcon',
	'/mobilizacao-pessoal-equipamentos': 'escavadora-canteiro',
	'/servicos/gestao-ambiental': 'residuos-canteiro',
	'/servicos/gestao-da-qualidade': 'formas-e-fundacao',
	'/servicos/projetos-de-combate-a-incendio-e-panico-ppcip': 'hidrante-industrial',
};

export function fotoPorCaminho(caminho: string) {
	const chave = caminho.replace(/\/+$/, '');
	const nome = fotoDoServico[chave];
	return nome ? foto(nome) : undefined;
}
