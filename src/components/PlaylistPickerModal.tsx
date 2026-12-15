import React from "react";
import { Button, FlatList, Modal, TouchableOpacity, View } from "react-native";
import { ActivityIndicator } from "react-native-paper";

import StyledText from "@/src/components/StyledText";
import { usePlaylistActions } from "@/src/hooks/usePlaylistActions";
import styles from "@/src/styles/MovieDetailStyle";
import ddStyles from "@/src/styles/DropDownPlaylistStyle";
import WatchboxLoader from "@/src/components/WatchboxLoader";

// Playlist picker opened by the "Ajouter à" button, for a movie or a series
export default function PlaylistPickerModal({
	actions
}: {
	actions: ReturnType<typeof usePlaylistActions>;
}) {
	return (
		<Modal
			visible={actions.modalVisible}
			transparent
			animationType="fade"
			onRequestClose={actions.closeModal}>
			<TouchableOpacity
				style={ddStyles.modalContainer}
				activeOpacity={1}
				onPress={actions.closeModal}>
				<TouchableOpacity
					style={ddStyles.modalContent}
					activeOpacity={1}
					onPress={(e) => e.stopPropagation()}>
					<StyledText style={styles.modalTitle}>
						Choisissez une Watchlist
					</StyledText>
					{actions.isFetchingPlaylists ? (
						<WatchboxLoader
							size={48}
							style={{ marginVertical: 20 }}
						/>
					) : (
						<FlatList
							data={actions.userPlaylists}
							keyExtractor={(item) => item.id}
							style={ddStyles.selectContainer}
							renderItem={({ item }) => (
								<TouchableOpacity
									style={[
										ddStyles.playlistItem,
										actions.selectedPlaylistId ===
											item.id && ddStyles.selectedItem
									]}
									onPress={() =>
										actions.setSelectedPlaylistId(item.id)
									}>
									<StyledText
										style={[
											ddStyles.playlistText,
											actions.selectedPlaylistId ===
												item.id && ddStyles.selectedText
										]}>
										{item.title}
									</StyledText>
								</TouchableOpacity>
							)}
							ListEmptyComponent={
								<StyledText style={{ color: "#FFFFFF" }}>
									Aucune playlist trouvée
								</StyledText>
							}
						/>
					)}
					<View style={ddStyles.modalButtons}>
						<Button
							title="Annuler"
							onPress={actions.closeModal}
							disabled={actions.isAdding}
						/>
						{actions.isAdding ? (
							<ActivityIndicator size="small" color="#FFFFFF" />
						) : (
							<Button
								title="Ajouter"
								onPress={actions.handleAddToPlaylist}
							/>
						)}
					</View>
				</TouchableOpacity>
			</TouchableOpacity>
		</Modal>
	);
}
