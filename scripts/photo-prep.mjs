// Integração Astro: gera os "masters" tratados das fotos reais da AJN.
//
// Fonte:  public/images/acervo-ajn/**  (arquivos originais, não são alterados)
// Saída:  src/assets/fotos/<nome>.webp  (pasta ignorada pelo git, recriada a cada build)
//
// Tratamento (igual para todas as fotos, discreto, sem filtro de estilo):
//  - corrige a orientação EXIF;
//  - recorta marcas de data/endereço da câmera quando definido em src/data/fotos.json;
//  - aproxima a luminosidade média de um valor comum (ajuste de exposição limitado a -10%/+12%);
//  - equilibra levemente o balanço de branco (ganho por canal limitado a ±4%);
//  - saturação +3% e nitidez suave.
// Nunca aumenta a resolução: o master tem, no máximo, o tamanho do arquivo original.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const TARGET_LUMA = 118;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

async function prepare(root, name, entry) {
	const input = path.join(root, 'public/images/acervo-ajn', entry.src);
	const output = path.join(root, 'src/assets/fotos', `${name}.webp`);
	const sources = [input, path.join(root, 'src/data/fotos.json'), path.join(root, 'scripts/photo-prep.mjs')];
	if (fs.existsSync(output) && sources.every((file) => fs.statSync(file).mtimeMs <= fs.statSync(output).mtimeMs)) return false;

	let pipeline = sharp(input).rotate();
	const meta = await pipeline.metadata();
	const swap = meta.orientation && meta.orientation >= 5;
	const width = swap ? meta.height : meta.width;
	const height = swap ? meta.width : meta.height;
	let buffer = await pipeline.toBuffer();
	if (entry.crop) {
		const { left, top, width: cw, height: ch } = entry.crop;
		buffer = await sharp(buffer)
			.extract({ left: Math.round(left * width), top: Math.round(top * height), width: Math.round(cw * width), height: Math.round(ch * height) })
			.toBuffer();
	}

	const stats = await sharp(buffer).stats();
	const [r, g, b] = stats.channels.map((channel) => channel.mean);
	const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
	const gray = (r + g + b) / 3;
	const gain = [r, g, b].map((mean) => clamp(gray / mean, 0.96, 1.04));
	const exposure = clamp(TARGET_LUMA / luma, 0.9, 1.12);

	await sharp(buffer)
		.recomb([[gain[0], 0, 0], [0, gain[1], 0], [0, 0, gain[2]]])
		.linear(exposure, 0)
		.modulate({ saturation: 1.03 })
		.sharpen({ sigma: 0.6 })
		.webp({ quality: 90, effort: 5 })
		.toFile(output);
	return true;
}

export default function photoPrep() {
	return {
		name: 'ajn-photo-prep',
		hooks: {
			'astro:config:setup': async ({ config, logger }) => {
				const root = fileURLToPath(config.root);
				const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/fotos.json'), 'utf8'));
				fs.mkdirSync(path.join(root, 'src/assets/fotos'), { recursive: true });
				let generated = 0;
				for (const [name, entry] of Object.entries(catalog)) {
					if (await prepare(root, name, entry)) generated += 1;
				}
				logger.info(`${Object.keys(catalog).length} fotos tratadas (${generated} geradas agora).`);
			},
		},
	};
}
