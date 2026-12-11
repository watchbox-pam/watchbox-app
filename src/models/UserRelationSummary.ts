type UserRelationSummary = {
	id: string;
	username: string;
	profile_picture_path: string;
	followed_at: Date;
	is_followed: boolean;
};

export default UserRelationSummary;
