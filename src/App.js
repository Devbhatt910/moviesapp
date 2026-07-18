// App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import MovieCard, { MovieSkeleton } from './MovieCard';
import MovieDetails from './MovieDetails';

const API_URL = 'https://omdbapi.com?apikey=fe2f6c44';

const App = () => {
    // Media & search results state
    const [movies, setMovies] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [lastSearchedTerm, setLastSearchedTerm] = useState('Avengers');
    const [loading, setLoading] = useState(false);

    // Filters and Pagination stats
    const [page, setPage] = useState(1);
    const [totalResults, setTotalResults] = useState(0);
    const [typeFilter, setTypeFilter] = useState('any'); // 'any', 'movie', 'series', 'episode'
    const [sortOption, setSortOption] = useState('default'); // 'default', 'newest', 'oldest'

    // Watchlist & UI Tabs
    const [currentTab, setCurrentTab] = useState('browse'); // 'browse', 'watchlist'
    const [watchlist, setWatchlist] = useState(() => {
        try {
            const saved = localStorage.getItem('cineverse_watchlist');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    // Fetch movies from OMDb API
    const searchMovies = async (title, pageNo = 1, appendData = false, selectedType = 'any') => {
        setLoading(true);
        try {
            const typeParam = selectedType !== 'any' ? `&type=${selectedType}` : '';
            const response = await fetch(`${API_URL}&s=${encodeURIComponent(title)}&page=${pageNo}${typeParam}`);
            const data = await response.json();

            if (data.Response === 'True') {
                const resultsCount = parseInt(data.totalResults, 10) || 0;
                setTotalResults(resultsCount);

                if (appendData) {
                    // Avoid duplicate listings (just in case)
                    setMovies((prev) => {
                        const existingIds = new Set(prev.map(m => m.imdbID));
                        const uniqueNew = data.Search.filter(m => !existingIds.has(m.imdbID));
                        return [...prev, ...uniqueNew];
                    });
                } else {
                    setMovies(data.Search);
                }
            } else {
                if (!appendData) {
                    setMovies([]);
                    setTotalResults(0);
                }
            }
        } catch (error) {
            console.error('Failed to search movies:', error);
        } finally {
            setLoading(false);
        }
    };

    // Load initial content
    useEffect(() => {
        searchMovies('Avengers', 1, false, 'any');
    }, []);

    // Watchlist Persistence Toggle Handler
    const handleWatchlistToggle = (movie) => {
        setWatchlist((prevWatchlist) => {
            const exists = prevWatchlist.find((m) => m.imdbID === movie.imdbID);
            let updated;
            if (exists) {
                updated = prevWatchlist.filter((m) => m.imdbID !== movie.imdbID);
            } else {
                updated = [...prevWatchlist, movie];
            }
            localStorage.setItem('cineverse_watchlist', JSON.stringify(updated));
            return updated;
        });
    };

    // Search activation
    const handleSearchSubmit = () => {
        const query = searchTerm.trim() ? searchTerm.trim() : 'Avengers';
        setPage(1);
        setLastSearchedTerm(query);
        searchMovies(query, 1, false, typeFilter);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSearchSubmit();
        }
    };

    // Type Filter Change
    const handleTypeChange = (e) => {
        const val = e.target.value;
        setTypeFilter(val);
        setPage(1);
        searchMovies(lastSearchedTerm, 1, false, val);
    };

    // Pagination Load More Trigger
    const loadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        searchMovies(lastSearchedTerm, nextPage, true, typeFilter);
    };

    // Client-side execution of year sorting
    const getProcessedMovies = () => {
        let list = [...movies];
        if (sortOption === 'newest') {
            list.sort((a, b) => {
                const getYearNum = (str) => {
                    const match = str ? str.match(/\d{4}/) : null;
                    return match ? parseInt(match[0], 10) : 0;
                };
                return getYearNum(b.Year) - getYearNum(a.Year);
            });
        } else if (sortOption === 'oldest') {
            list.sort((a, b) => {
                const getYearNum = (str) => {
                    const match = str ? str.match(/\d{4}/) : null;
                    return match ? parseInt(match[0], 10) : 0;
                };
                return getYearNum(a.Year) - getYearNum(b.Year);
            });
        }
        return list;
    };

    const processedMovies = getProcessedMovies();
    const hasMoreResults = movies.length < totalResults;

    const renderNavbar = () => (
        <header className="navbar">
            <Link to="/" className="nav-logo-link" onClick={() => { setCurrentTab('browse'); setSearchTerm(''); setLastSearchedTerm('Avengers'); setPage(1); setTypeFilter('any'); setSortOption('default'); searchMovies('Avengers', 1, false, 'any'); }}>
                <h1>CineVerse</h1>
            </Link>
            <nav className="nav-tabs">
                <Link to="/" className={`nav-tab ${currentTab === 'browse' ? 'active' : ''}`} onClick={() => setCurrentTab('browse')}>
                    Browse
                </Link>
                <Link to="/" className={`nav-tab ${currentTab === 'watchlist' ? 'active' : ''}`} onClick={() => setCurrentTab('watchlist')}>
                    Watchlist {watchlist.length > 0 && `(${watchlist.length})`}
                </Link>
            </nav>
        </header>
    );

    return (
        <Router>
            <div className="app">
                {renderNavbar()}

                <Routes>
                    <Route path="/" element={
                        <>
                            {currentTab === 'browse' && (
                                <>
                                    {/* Search Bar section */}
                                    <section className="search-section">
                                        <div className="search">
                                            <input
                                                placeholder="Search for movies, series, shows..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                onKeyDown={handleKeyDown}
                                            />
                                            <button
                                                className="search-button"
                                                onClick={handleSearchSubmit}
                                                aria-label="Search button"
                                                title="Search"
                                            >
                                                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                                                </svg>
                                            </button>
                                        </div>
                                    </section>

                                    {/* Filters & Sorting */}
                                    <section className="filters-panel">
                                        <div className="filter-group">
                                            <span>Type</span>
                                            <select className="filter-select" value={typeFilter} onChange={handleTypeChange}>
                                                <option value="any">All Categories</option>
                                                <option value="movie">Movies</option>
                                                <option value="series">Series</option>
                                                <option value="episode">Episodes</option>
                                            </select>
                                        </div>

                                        <div className="filter-group">
                                            <span>Sort By</span>
                                            <select className="filter-select" value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
                                                <option value="default">Default Order</option>
                                                <option value="newest">Release Year (Newest)</option>
                                                <option value="oldest">Release Year (Oldest)</option>
                                            </select>
                                        </div>
                                    </section>
                                </>
                            )}

                            {/* Main Grid View */}
                            {currentTab === 'browse' ? (
                                processedMovies.length > 0 ? (
                                    <>
                                        <div className="container">
                                            {processedMovies.map((movie) => (
                                                <Link to={`/movie/${movie.imdbID}`} key={movie.imdbID} style={{ textDecoration: 'none' }}>
                                                    <MovieCard
                                                        movie={movie}
                                                        isInWatchlist={!!watchlist.find(m => m.imdbID === movie.imdbID)}
                                                        onWatchlistToggle={handleWatchlistToggle}
                                                    />
                                                </Link>
                                            ))}
                                            {loading && Array.from({ length: 4 }).map((_, i) => (
                                                <MovieSkeleton key={`skeleton-append-${i}`} />
                                            ))}
                                        </div>

                                        {hasMoreResults && !loading && (
                                            <div className="pagination-container">
                                                <button className="load-more-btn" onClick={loadMore}>
                                                    Load More
                                                </button>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    loading ? (
                                        <div className="container">
                                            {Array.from({ length: 8 }).map((_, i) => (
                                                <MovieSkeleton key={`skeleton-initial-${i}`} />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="empty">
                                            <h2>No results found for "{lastSearchedTerm}"</h2>
                                            <p>Try searching for a different title, or select another format.</p>
                                        </div>
                                    )
                                )
                            ) : (
                                /* Watchlist View */
                                watchlist.length > 0 ? (
                                    <div className="container">
                                        {watchlist.map((movie) => (
                                            <Link to={`/movie/${movie.imdbID}`} key={movie.imdbID} style={{ textDecoration: 'none' }}>
                                                <MovieCard
                                                    movie={movie}
                                                    isInWatchlist={true}
                                                    onWatchlistToggle={handleWatchlistToggle}
                                                />
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="empty">
                                        <h2>Your watchlist is empty</h2>
                                        <p>Click the heart icon on any poster in elements tab or details view to add your favorites here!</p>
                                    </div>
                                )
                            )}
                        </>
                    } />
                    <Route
                        path="/movie/:id"
                        element={<MovieDetails watchlist={watchlist} handleWatchlistToggle={handleWatchlistToggle} />}
                    />
                </Routes>
            </div>
        </Router>
    );
};

export default App;