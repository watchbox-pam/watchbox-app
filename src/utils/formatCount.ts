// Formate un compteur en version courte : 950 -> "950", 1 250 -> "1,2K", 3 400 000 -> "3,4M"
// Arrondi vers le bas pour ne jamais afficher plus que la valeur réelle.
export function formatCount(value: number): string {
	const n = Math.max(0, Math.floor(value || 0));
	if (n < 1000) return String(n);

	const [size, suffix] = n >= 1_000_000 ? [1_000_000, "M"] : [1_000, "K"];
	const short = n / size;
	// Une décimale en dessous de 100 (1,2K), aucune au-dessus (125K)
	const factor = short < 100 ? 10 : 1;
	const rounded = Math.floor(short * factor) / factor;
	return `${String(rounded).replace(".", ",")}${suffix}`;
}
