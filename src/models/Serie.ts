type Series = {
	id: number;
	adult: boolean;
	backdrop_path: string;
	episode_run_time: number[];
	first_air_date: string;
	last_air_date: string;
	homepage: string;
	in_production: boolean;
	languages: string[];
	name: string;
	number_of_episodes: number;
	number_of_seasons: number;
	origin_country: string[];
	original_language: string;
	original_name: string;
	overview: string;
	poster_path: string;
	popularity: number;
	status: string;
	tagline: string;
	type: string;
	video: boolean;
	vote_average: number;
	vote_count: number;
	media_type: string;
};

export default Series;
