/**
 * Date au format AAAA-MM-JJ, en heure locale.
 * Ne pas utiliser toISOString() : il convertit en UTC, et une date choisie
 * à minuit en France (UTC+1/+2) serait envoyée avec un jour de moins.
 */
export function formatLocalDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}
