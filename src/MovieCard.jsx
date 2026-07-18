// MovieCard.jsx
import React from 'react';

export const MovieCard = ({ movie, isInWatchlist, onWatchlistToggle }) => {
    const handleWatchlistClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onWatchlistToggle(movie);
    };

    const hasPoster = movie.Poster && movie.Poster !== 'N/A';

    return (
        <div className="movie">
            {/* Watchlist Toggle Heart Button */}
            <button 
                className={`watchlist-toggle ${isInWatchlist ? 'in-watchlist' : ''}`}
                onClick={handleWatchlistClick}
                title={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
                aria-label={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
            >
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
            </button>

            {/* Poster Image Container */}
            <div className="movie-poster-container">
                <img 
                    src={hasPoster ? movie.Poster : "https://via.placeholder.com/400x600?text=No+Poster+Available"} 
                    alt={movie.Title} 
                    loading="lazy"
                />
            </div>

            {/* Movie Info Overlays */}
            <div className="movie-info">
                <span className="movie-type">{movie.Type}</span>
                <h3 className="movie-title" title={movie.Title}>{movie.Title}</h3>
                <div className="movie-meta">
                    <span className="movie-year">{movie.Year}</span>
                </div>
            </div>
        </div>
    );
};

export const MovieSkeleton = () => {
    return (
        <div className="skeleton-card">
            <div className="skeleton-media shimmer" />
            <div className="skeleton-text-container">
                <div className="skeleton-block skeleton-w-30" />
                <div className="skeleton-block skeleton-w-80" />
                <div className="skeleton-block skeleton-w-50" />
            </div>
        </div>
    );
};

export default MovieCard;