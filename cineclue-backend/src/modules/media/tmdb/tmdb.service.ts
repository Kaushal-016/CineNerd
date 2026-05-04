const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

const headers = {
    Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
    "Content-Type": "application/json",
};

export interface TMDBMediaResult {
    tmdbId: string;
    type: "movie" | "show";
    title: string;
    releaseYear: number;
    genres: string[];
    posterUrl: string | null;
    popularity: number;
}

export abstract class tmdbService {
    static async fetchTopRatedMovies(count: number = 5, page: number = 1): Promise<TMDBMediaResult[]> {
        const response = await fetch(`${TMDB_BASE_URL}/movie/top_rated?language=en-US&page=${page}`, { headers });

        if (!response.ok) {
            throw new Error(`TMDB error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json() as {
            results: {
                id: number;
                title: string;
                release_date: string;
                genre_ids: number[];
                poster_path: string | null;
                popularity: number;
            }[];
        };

        const top = data.results.slice(0, count);

        // fetch sequentially to avoid TMDB rate limiting
        const results: TMDBMediaResult[] = [];
        for (const item of top) {
            results.push(await tmdbService.fetchMovie(String(item.id)));
        }
        return results;
    }

    static async fetchTopRatedShows(count: number = 5, page: number = 1): Promise<TMDBMediaResult[]> {
        const response = await fetch(`${TMDB_BASE_URL}/tv/top_rated?language=en-US&page=${page}`, { headers });

        if (!response.ok) {
            throw new Error(`TMDB error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json() as {
            results: {
                id: number;
                name: string;
                first_air_date: string;
                genre_ids: number[];
                poster_path: string | null;
                popularity: number;
            }[];
        };

        const top = data.results.slice(0, count);

        const results: TMDBMediaResult[] = [];
        for (const item of top) {
            results.push(await tmdbService.fetchShow(String(item.id)));
        }
        return results;
    }

    static async fetchMovie(tmdbId: string): Promise<TMDBMediaResult> {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${tmdbId}`, { headers });

        if (!response.ok) {
            throw new Error(`TMDB error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json() as {
            id: number;
            title: string;
            release_date: string;
            genres: { id: number; name: string }[];
            poster_path: string | null;
            popularity: number;
        };

        return {
            tmdbId: String(data.id),
            type: "movie",
            title: data.title,
            releaseYear: new Date(data.release_date).getFullYear(),
            genres: data.genres.map(g => g.name),
            posterUrl: data.poster_path ? `${TMDB_IMAGE_BASE_URL}${data.poster_path}` : null,
            popularity: data.popularity,
        };
    }

    static async fetchShow(tmdbId: string): Promise<TMDBMediaResult> {
        const response = await fetch(`${TMDB_BASE_URL}/tv/${tmdbId}`, { headers });

        if (!response.ok) {
            throw new Error(`TMDB error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json() as {
            id: number;
            name: string;
            first_air_date: string;
            genres: { id: number; name: string }[];
            poster_path: string | null;
            popularity: number;
        };

        return {
            tmdbId: String(data.id),
            type: "show",
            title: data.name,
            releaseYear: new Date(data.first_air_date).getFullYear(),
            genres: data.genres.map(g => g.name),
            posterUrl: data.poster_path ? `${TMDB_IMAGE_BASE_URL}${data.poster_path}` : null,
            popularity: data.popularity,
        };
    }

    static async discoverMedia(
        type: "movie" | "show", 
        filters: {
            genreId?: number; 
            country?: string;
            sortBy?: "popularity.desc" | "vote_average.desc" | "primary_release_date.desc";
        }, 
        page: number = 1
    ): Promise<TMDBMediaResult[]>{
        const endpoint = type === "movie" ? "movie" : "tv";
        const params = new URLSearchParams({
            language: "en-US",
            page: String(page),
        })

        if(filters.genreId) params.set("with_genres", String(filters.genreId));
        if(filters.country) params.set("with_origin_country", filters.country);
        if(filters.sortBy) params.set("sort_by", filters.sortBy);
        if(filters.sortBy === "vote_average.desc") params.set("vote_count.gte", "100");

        const response = await fetch(
            `${TMDB_BASE_URL}/discover/${endpoint}?${params}`,
            { headers }
        );
        
        if(!response.ok) {
            throw new Error(`TMDB error: ${response.status} ${response.statusText}`)
        }

        const data = await response.json() as {
            results : {
                id: number;
                title?: string;
                name?: string;
                release_date?: string;
                first_air_date?: string;
                genre_ids: number[];
                poster_path: string | null;
                popularity: number;
                vote_average: number;
            }[];
        };

        return data.results.map((item) => {
            const dateStr = type === "movie" ? item.release_date : item.first_air_date;
            const year = dateStr ? new Date(dateStr).getFullYear() : 0;
            return {
                tmdbId: String(item.id),
                type,
                title: type === "movie" ? item.title! : item.name!,
                releaseYear: year,
                genres: [],
                posterUrl: item.poster_path
                    ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}`
                    : null,
                popularity: item.popularity,
            };
        })
    }

    static async searchMedia(query: string, type: "movie" | "show", page: number = 1): Promise<TMDBMediaResult[]> {
        const endpoint = type === "movie" ? "movie" : "tv";
        const params = new URLSearchParams({
            query,
            language: 'en-US',
            page: String(page),
        })

        const response = await fetch(
            `${TMDB_BASE_URL}/search/${endpoint}?${params}`,
            { headers }
        )

        if(!response.ok) {
            throw new Error(`TMDB error: ${response.status} ${response.statusText}`)
        }

        const data = await response.json() as {
            results: {
                id: number;
                title?: string;
                name?: string;
                release_date?: string;
                first_air_date?: string;
                genre_ids: number[];
                poster_path: string | null;
                popularity: number;
            }[];
        }

        return data.results.map((item) => {
            const dateStr = type === "movie" ? item.release_date : item.first_air_date;
            const year = dateStr ? new Date(dateStr).getFullYear() : 0;
            return {
                tmdbId: String(item.id),
                type,
                title: type === "movie" ? item.title! : item.name!,
                releaseYear: year,
                genres: [],
                posterUrl: item.poster_path ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}` : null,
                popularity: item.popularity,
            };
        });
    }
}
