// MovieDetails.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';

const API_URL = 'https://omdbapi.com?apikey=fe2f6c44';

const MovieDetails = ({ watchlist, handleWatchlistToggle }) => {
    const { id } = useParams();
    const [movieDetails, setMovieDetails] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [recLoading, setRecLoading] = useState(false);

    const fetchRecommendations = useCallback(async (title, currentId) => {
        setRecLoading(true);
        setRecommendations([]);
        try {
            // Pick first word of title, strip special chars, search for corresponding movies
            const firstWord = title
                .split(' ')[0]
                .replace(/[^a-zA-Z0-9]/g, '');

            if (firstWord && firstWord.length > 2) {
                const response = await fetch(`${API_URL}&s=${encodeURIComponent(firstWord)}`);
                const data = await response.json();
                if (data.Response === 'True') {
                    // Filter out the current movie and select up to 4 recommendations
                    const filtered = data.Search
                        .filter(m => m.imdbID !== currentId)
                        .slice(0, 4);
                    setRecommendations(filtered);
                }
            }
        } catch (err) {
            console.error("Failed to load recommendations:", err);
        } finally {
            setRecLoading(false);
        }
    }, []);

    const fetchMovieDetails = useCallback(async (movieId) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`${API_URL}&i=${movieId}&plot=full`);
            const data = await response.json();
            if (data.Response === 'True') {
                setMovieDetails(data);
                fetchRecommendations(data.Title, movieId);
            } else {
                setError(data.Error || 'Movie details not found.');
            }
        } catch (err) {
            console.error(err);
            setError('Failed to fetch movie details.');
        } finally {
            setLoading(false);
        }
    }, [fetchRecommendations]);

    useEffect(() => {
        fetchMovieDetails(id);
        // Scroll back to top on navigation to new details page
        window.scrollTo(0, 0);
    }, [id, fetchMovieDetails]);

    if (loading) {
        return (
            <div className="empty">
                <h2>Loading details...</h2>
                <div style={{ marginTop: '20px' }}>
                    <div className="skeleton-block shimmer" style={{ width: '60px', height: '60px', borderRadius: '50%', margin: '0 auto 15px' }} />
                    <div className="skeleton-block shimmer" style={{ width: '200px', height: '20px', margin: '0 auto 10px' }} />
                    <div className="skeleton-block shimmer" style={{ width: '150px', height: '14px', margin: '0 auto' }} />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="empty">
                <h2>Something went wrong</h2>
                <p>{error}</p>
                <div style={{ marginTop: '20px' }}>
                    <Link to="/" className="btn-back">Go back to Browse</Link>
                </div>
            </div>
        );
    }

    // Extract rating parameters
    const imdbRating = movieDetails.imdbRating;
    const rtRating = movieDetails.Ratings?.find(r => r.Source === "Rotten Tomatoes")?.Value;
    const metaRating = movieDetails.Ratings?.find(r => r.Source === "Metacritic")?.Value || (movieDetails.Metascore !== 'N/A' ? `${movieDetails.Metascore}/100` : null);

    // Watchlist checking
    const isInWatchlist = watchlist?.some(m => m.imdbID === id);
    const hasPoster = movieDetails.Poster && movieDetails.Poster !== 'N/A';

    return (
        <article className="movie-details-layout">
            <header className="back-header">
                <Link to="/" className="btn-back">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                    </svg>
                    Back to Browse
                </Link>
            </header>

            {/* Core Details Hero Panel */}
            <section className="details-hero">
                <div
                    className="details-backdrop-blur"
                    style={{ backgroundImage: `url(${hasPoster ? movieDetails.Poster : ''})` }}
                />

                <div className="details-poster">
                    <img
                        src={hasPoster ? movieDetails.Poster : "https://via.placeholder.com/400x600?text=No+Poster+Available"}
                        alt={movieDetails.Title}
                    />
                </div>

                <div className="details-content">
                    <div className="details-content-header">
                        <div className="details-title-row">
                            <h2 className="details-title">{movieDetails.Title}</h2>
                        </div>
                        {movieDetails.Year && (
                            <p className="details-tagline">{movieDetails.Type?.toUpperCase()} ({movieDetails.Year})</p>
                        )}
                        <div className="genre-group">
                            {movieDetails.Genre?.split(',').map((g) => (
                                <span key={g.trim()} className="genre-badge">{g.trim()}</span>
                            ))}
                        </div>
                    </div>

                    {/* Ratings Section */}
                    <div className="ratings-bar">
                        {imdbRating && imdbRating !== 'N/A' && (
                            <div className="rating-badge" title="IMDb Rating">
                                <svg viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                                </svg>
                                <span className="rating-label">IMDb</span>
                                <span className="rating-value highlight">{imdbRating}/10</span>
                            </div>
                        )}
                        {rtRating && (
                            <div className="rating-badge" title="Rotten Tomatoes Rating">
                                <span className="rating-label">TMT</span>
                                <span className="rating-value" style={{ color: '#ef4444' }}>{rtRating}</span>
                            </div>
                        )}
                        {metaRating && metaRating !== 'N/A' && (
                            <div className="rating-badge" title="Metacritic Scoring">
                                <span className="rating-label">MC</span>
                                <span className="rating-value" style={{ color: '#22c55e' }}>{metaRating}</span>
                            </div>
                        )}
                    </div>

                    {/* Quick Info Grid */}
                    <div className="movie-specs">
                        <div className="spec-item">
                            <label>Released</label>
                            <span>{movieDetails.Released !== 'N/A' ? movieDetails.Released : 'Unknown'}</span>
                        </div>
                        <div className="spec-item">
                            <label>Runtime</label>
                            <span>{movieDetails.Runtime !== 'N/A' ? movieDetails.Runtime : 'Unknown'}</span>
                        </div>
                        <div className="spec-item">
                            <label>Director</label>
                            <span>{movieDetails.Director !== 'N/A' ? movieDetails.Director : 'Unknown'}</span>
                        </div>
                        <div className="spec-item">
                            <label>Box Office</label>
                            <span>{movieDetails.BoxOffice !== 'N/A' ? movieDetails.BoxOffice : 'N/A'}</span>
                        </div>
                        <div className="spec-item" style={{ gridColumn: 'span 2' }}>
                            <label>Actors</label>
                            <span>{movieDetails.Actors !== 'N/A' ? movieDetails.Actors : 'Unknown'}</span>
                        </div>
                        <div className="spec-item" style={{ gridColumn: 'span 2' }}>
                            <label>Awards</label>
                            <span>{movieDetails.Awards !== 'N/A' ? movieDetails.Awards : 'None'}</span>
                        </div>
                    </div>

                    {/* Action Controls */}
                    <div className="details-actions">
                        <button
                            className={`btn-watchlist-detail ${isInWatchlist ? 'primary' : 'secondary'}`}
                            onClick={() => handleWatchlistToggle({
                                imdbID: id,
                                Title: movieDetails.Title,
                                Year: movieDetails.Year,
                                Type: movieDetails.Type,
                                Poster: movieDetails.Poster
                            })}
                        >
                            {isInWatchlist ? (
                                <>
                                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                    </svg>
                                    In Watchlist
                                </>
                            ) : (
                                <>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                    </svg>
                                    Add to Watchlist
                                </>
                            )}
                        </button>

                        <a
                            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(movieDetails.Title + ' ' + (movieDetails.Year || '') + ' Official Trailer')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-watchlist-detail btn-trailer"
                        >
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                            Watch Trailer
                        </a>
                    </div>

                    {/* Movie Plot summary */}
                    <div className="movie-plot">
                        <h3>Plot</h3>
                        <p>{movieDetails.Plot !== 'N/A' ? movieDetails.Plot : 'No plot description available.'}</p>
                    </div>
                </div>
            </section>

            {/* Dynamic Recommendations / Similar Entries */}
            <section className="recommendations-section">
                <h2>You Might Also Like</h2>
                {recLoading ? (
                    <div className="recommendations-grid">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={`rec-skeleton-${i}`} className="skeleton-card rec-card">
                                <div className="skeleton-media shimmer" style={{ height: '75%' }} />
                                <div className="skeleton-text-container" style={{ padding: '10px 10px' }}>
                                    <div className="skeleton-block skeleton-w-80" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    recommendations.length > 0 ? (
                        <div className="recommendations-grid">
                            {recommendations.map((m) => (
                                <Link to={`/movie/${m.imdbID}`} key={m.imdbID} style={{ textDecoration: 'none' }}>
                                    <div className="movie rec-card">
                                        <div className="movie-poster-container" style={{ height: '100%' }}>
                                            <img
                                                src={m.Poster !== 'N/A' ? m.Poster : "https://via.placeholder.com/200x300?text=No+Poster"}
                                                alt={m.Title}
                                                loading="lazy"
                                            />
                                        </div>
                                        <div className="movie-info" style={{ padding: '10px' }}>
                                            <span className="movie-type" style={{ fontSize: '0.65rem' }}>{m.Type}</span>
                                            <h4 className="movie-title" style={{ fontSize: '0.9rem' }} title={m.Title}>{m.Title}</h4>
                                            <div className="movie-meta" style={{ marginTop: '0px', fontSize: '0.75rem' }}>
                                                <span className="movie-year">{m.Year}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--text-secondary)', opacity: '0.7' }}>No recommendations found.</p>
                    )
                )}
            </section>
        </article>
    );
};

export default MovieDetails;