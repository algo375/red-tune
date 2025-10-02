import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchMusic, setSearchQuery, clearSearchResults } from '../store/musicSlice';
import { playTrack } from '../store/playerSlice';
import TrackCard from '../components/TrackCard';
import { Search as SearchIcon, Music, Mic, Users, Disc } from 'lucide-react';
import { toast } from 'sonner';

const Search = () => {
  const dispatch = useDispatch();
  const { 
    searchResults, 
    searchLoading, 
    searchQuery 
  } = useSelector((state) => state.music);
  
  const [localQuery, setLocalQuery] = useState(searchQuery || '');
  const [searchCategory, setSearchCategory] = useState('all');

  useEffect(() => {
    return () => {
      // Clean up search results when leaving the page
      dispatch(clearSearchResults());
    };
  }, [dispatch]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!localQuery.trim()) {
      toast.error('Please enter a search term');
      return;
    }

    dispatch(setSearchQuery(localQuery));
    try {
      await dispatch(searchMusic({ 
        query: localQuery,
        maxResults: 50 
      })).unwrap();
      
      if (searchResults.length === 0) {
        toast.info('No results found. Try a different search term.');
      }
    } catch (error) {
      toast.error('Search failed. Please try again.');
    }
  };

  const handlePlayTrack = (track, index) => {
    dispatch(playTrack({
      track,
      queue: searchResults,
      index
    }));
    toast.success(`Now playing: ${track.title}`);
  };

  const searchCategories = [
    { id: 'all', label: 'All', icon: Music },
    { id: 'songs', label: 'Songs', icon: Disc },
    { id: 'artists', label: 'Artists', icon: Mic },
    { id: 'albums', label: 'Albums', icon: Users },
  ];

  const popularSearches = [
    'Taylor Swift', 'Drake', 'Billie Eilish', 'The Weeknd', 'Ariana Grande',
    'Ed Sheeran', 'Post Malone', 'Dua Lipa', 'Bad Bunny', 'Harry Styles'
  ];

  return (
    <div className="p-8 space-y-8" data-testid="search-page">
      {/* Search Header */}
      <div className="space-y-6">
        <h1 className="text-4xl font-bold text-white">Search</h1>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} className="relative">
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search for songs, artists, albums..."
              className="w-full pl-12 pr-4 py-4 bg-gray-800 border-2 border-transparent rounded-full text-white text-lg placeholder-gray-400 focus:outline-none focus:border-redwave focus:bg-gray-700 transition-all duration-300"
              data-testid="search-input"
            />
          </div>
        </form>

        {/* Search Categories */}
        <div className="flex gap-4 overflow-x-auto pb-2">
          {searchCategories.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSearchCategory(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 ${
                searchCategory === id
                  ? 'bg-redwave text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Search Results */}
      {searchLoading ? (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white">Searching...</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="music-card p-4 animate-pulse">
                <div className="aspect-square bg-gray-700 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-700 rounded mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      ) : searchResults.length > 0 ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">
              Search Results for "{searchQuery}"
            </h2>
            <p className="text-gray-400">
              {searchResults.length} tracks found
            </p>
          </div>
          
          {/* Grid View */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {searchResults.map((track, index) => (
              <TrackCard
                key={track.id}
                track={track}
                onPlay={() => handlePlayTrack(track, index)}
                showPlayButton={true}
                showLikeButton={true}
              />
            ))}
          </div>

          {/* List View (Alternative) */}
          <div className="mt-8">
            <h3 className="text-xl font-bold text-white mb-4">List View</h3>
            <div className="space-y-2">
              {searchResults.slice(0, 10).map((track, index) => (
                <TrackCard
                  key={`list-${track.id}`}
                  track={track}
                  onPlay={() => handlePlayTrack(track, index)}
                  compact={true}
                />
              ))}
            </div>
          </div>
        </div>
      ) : searchQuery && !searchLoading ? (
        <div className="text-center py-16">
          <SearchIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No results found</h3>
          <p className="text-gray-400 mb-6">
            Try searching for something else or check your spelling.
          </p>
          <button
            onClick={() => {
              setLocalQuery('');
              dispatch(clearSearchResults());
            }}
            className="btn-redwave px-6 py-3"
          >
            Clear search
          </button>
        </div>
      ) : (
        // Default state - no search performed
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">Popular Searches</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {popularSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setLocalQuery(term);
                    dispatch(setSearchQuery(term));
                    dispatch(searchMusic({ query: term, maxResults: 20 }));
                  }}
                  className="glass-subtle p-4 rounded-xl hover:border-redwave transition-all duration-300 text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-redwave-gradient rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Music className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-medium text-white group-hover:text-redwave transition-colors duration-200">
                      {term}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="glass rounded-3xl p-8 text-center">
            <SearchIcon className="w-16 h-16 text-redwave mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">
              Discover Your Next Favorite Song
            </h3>
            <p className="text-gray-400 text-lg mb-6">
              Search through millions of tracks to find exactly what you're looking for.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-300">
              <span>• High-quality audio</span>
              <span>• Instant search results</span>
              <span>• Personalized recommendations</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;