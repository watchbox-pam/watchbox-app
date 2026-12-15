import { ApiHelper } from "@/src/utils/axios";
import { getMyProviders, updateMyProviders } from "./UserProviderService";

jest.mock("@/src/utils/axios", () => ({
	ApiHelper: { get: jest.fn(), put: jest.fn() }
}));

const mockedGet = ApiHelper.get as jest.Mock;
const mockedPut = ApiHelper.put as jest.Mock;

describe("UserProviderService", () => {
	beforeEach(() => jest.clearAllMocks());

	it("ne garde que les plateformes valides", async () => {
		mockedGet.mockResolvedValue({
			success: true,
			data: [
				{ id: 8, name: "Netflix", logo_path: "/n.jpg" },
				{ id: "337", name: "Id texte" },
				{ name: "Sans id" }
			]
		});

		expect(await getMyProviders()).toEqual({
			success: true,
			data: [{ id: 8, name: "Netflix", logo_path: "/n.jpg" }]
		});
	});

	it("signale un échec si la réponse n'est pas une liste", async () => {
		mockedPut.mockResolvedValue({ success: false, data: "Network Error" });

		expect(await updateMyProviders([8])).toEqual({
			success: false,
			data: []
		});
		expect(mockedPut).toHaveBeenCalledWith("/users/me/providers", {
			provider_ids: [8]
		});
	});
});
