import { formatLocalDate } from "./date";

describe("formatLocalDate", () => {
	it("garde le jour choisi, sans passer par l'UTC", () => {
		// 20 mai 1995 à minuit, heure locale
		expect(formatLocalDate(new Date(1995, 4, 20))).toBe("1995-05-20");
	});

	it("complète le mois et le jour avec un zéro", () => {
		expect(formatLocalDate(new Date(2001, 0, 5, 23, 59))).toBe(
			"2001-01-05"
		);
	});
});
