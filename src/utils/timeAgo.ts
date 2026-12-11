/**
 * Durée écoulée au format court, comme sur Instagram : « 3 min », « 2 h », « 4 j », « 2 sem ».
 * Au-delà de 4 semaines, affiche la date (« 12 nov. »).
 * Le backend renvoie des dates sans fuseau (heure locale du serveur) : on les lit en heure locale.
 */
export function timeAgo(dateInput?: string | null): string {
	if (!dateInput) return "";
	// Hermes ne lit pas toujours les microsecondes : on garde les millisecondes
	const date = new Date(dateInput.slice(0, 23));
	if (isNaN(date.getTime())) return "";

	const seconds = Math.max(0, (Date.now() - date.getTime()) / 1000);
	const minutes = Math.floor(seconds / 60);
	const hours = Math.floor(minutes / 60);
	const days = Math.floor(hours / 24);
	const weeks = Math.floor(days / 7);

	if (minutes < 1) return "à l'instant";
	if (hours < 1) return `${minutes} min`;
	if (days < 1) return `${hours} h`;
	if (weeks < 1) return `${days} j`;
	if (weeks < 5) return `${weeks} sem`;
	return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}
