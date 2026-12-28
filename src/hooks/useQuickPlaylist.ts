import { useCallback, useEffect, useState } from "react";
import Toast from "react-native-toast-message";
import {
	addMediaToPlaylist,
	deleteMediaFromPlaylist,
	getMediaInPlaylist,
	getUserPlaylists
} from "@/src/services/PlaylistService";
import useSessionStore from "@/src/zustand/sessionStore";

/**
 * Bouton « une touche » lié à une playlist système (ex. « Favoris », « Historique ») :
 * indique si le média y est déjà, et l'ajoute ou le retire au clic.
 */
export function useQuickPlaylist(
	playlistTitle: string,
	mediaId: number,
	mediaType: "movie" | "tv" = "movie"
) {
	const currentUser = useSessionStore((state: any) => state.user);
	const userId: string | undefined = currentUser?.id;
	const [playlistId, setPlaylistId] = useState<string | null>(null);
	const [active, setActive] = useState(false);
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		let cancelled = false;
		const load = async () => {
			try {
				if (!userId || !mediaId) return;
				const playlists = await getUserPlaylists(userId);
				if (!playlists?.success || !Array.isArray(playlists.data))
					return;
				const playlist = playlists.data.find(
					(p: { title: string }) => p.title === playlistTitle
				);
				if (!playlist) return;
				const id = String(playlist.id);
				const media = await getMediaInPlaylist(id);
				if (cancelled) return;
				setPlaylistId(id);
				setActive(
					!!media?.success &&
						(media.data ?? []).some(
							(m: any) =>
								Number(m.id) === mediaId &&
								(m.media_type ?? "movie") === mediaType
						)
				);
			} catch {
				// Playlists indisponibles : le bouton reste inactif
			}
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [userId, mediaId, mediaType, playlistTitle]);

	const toggle = useCallback(async () => {
		if (busy) return;
		if (!playlistId) {
			Toast.show({
				type: "error",
				text1: "Indisponible",
				text2: `Playlist « ${playlistTitle} » introuvable`
			});
			return;
		}
		const next = !active;
		setActive(next); // mise à jour immédiate, annulée en cas d'échec
		setBusy(true);
		try {
			const res = next
				? await addMediaToPlaylist(playlistId, mediaId, mediaType)
				: await deleteMediaFromPlaylist(playlistId, mediaId, mediaType);
			const alreadyThere = next && res.message?.includes("déjà");
			if (!res.success && !alreadyThere) {
				setActive(!next);
				Toast.show({
					type: "error",
					text1: "Erreur",
					text2: res.message || "Action impossible pour le moment"
				});
			}
		} catch {
			setActive(!next);
		} finally {
			setBusy(false);
		}
	}, [active, busy, mediaId, mediaType, playlistId, playlistTitle]);

	return { active, toggle, available: !!playlistId };
}
