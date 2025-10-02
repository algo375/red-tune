import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getTrendingMusic, getUserPlaylists } from '../store/musicSlice';
import { playTrack } from '../store/playerSlice';
import TrackCard from '../components/TrackCard';
import { Play, TrendingUp, Clock } from 'lucide-react';
import { toast } from 'sonner';

const Home = () => {
  const dispatch = useDispatch();
  const { 
    trendingTracks, 
    trendingLoading, 
    playlists, 
    playlistsLoading 
  } = useSelector((state) => state.music);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getTrendingMusic());
    dispatch(getUserPlaylists());
  }, [dispatch]);

  const handlePlayTrack = (track, index) => {
    dispatch(playTrack({
      track,
      queue: trendingTracks,
      index
    }));
    toast.success(`Now playing: ${track.title}`);
  };

  const formatTime = (timeString) => {
    const date = new Date();
    const hour = date.getHours();
    
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="p-8 space-y-8">
      {/* Welcome Section */}
      <div className="glass rounded-3xl p-8 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">
              {formatTime()}, {user?.username}
            </h1>
            <p className="text-gray-400 text-lg">
              Ready to discover some amazing music?
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm text-gray-400">Current time</div>
              <div className="text-lg font-medium">
                {new Date().toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
            <Clock className="w-8 h-8 text-redwave" />
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-6">
          <div className="glass-subtle rounded-xl p-4">
            <div className="text-2xl font-bold text-redwave">
              {trendingTracks.length}
            </div>
            <div className="text-sm text-gray-400">Trending tracks</div>
          </div>
          <div className="glass-subtle rounded-xl p-4">
            <div className="text-2xl font-bold text-redwave">
              {playlists.length}
            </div>
            <div className="text-sm text-gray-400">Your playlists</div>
          </div>
          <div className="glass-subtle rounded-xl p-4">
            <div className="text-2xl font-bold text-redwave">∞</div>
            <div className="text-sm text-gray-400">Music to discover</div>
          </div>
        </div>
      </div>

      {/* Trending Music */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-redwave" />
          <h2 className="text-2xl font-bold">Trending Now</h2>
        </div>
        
        {trendingLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="music-card p-4 animate-pulse">
                <div className="aspect-square bg-gray-700 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-700 rounded mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {trendingTracks.slice(0, 10).map((track, index) => (
              <TrackCard
                key={track.id}
                track={track}
                onPlay={() => handlePlayTrack(track, index)}
                showPlayButton={true}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recent Playlists */}
      {playlists.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">Your Playlists</h2>
          
          {playlistsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="playlist-card p-6 animate-pulse">
                  <div className="w-full aspect-square bg-gray-700 rounded-lg mb-4"></div>
                  <div className="h-5 bg-gray-700 rounded mb-2"></div>
                  <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {playlists.slice(0, 6).map((playlist) => (
                <div key={playlist.id} className="playlist-card p-6">
                  <div className="w-full aspect-square bg-gradient-to-br from-redwave to-red-800 rounded-lg mb-4 flex items-center justify-center">
                    <Play className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="font-semibold text-white mb-1 truncate">
                    {playlist.name}
                  </h3>
                  <p className="text-sm text-gray-400 truncate">
                    {playlist.description || `${playlist.tracks?.length || 0} songs`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Call to Action */}
      <div className="glass rounded-3xl p-8 text-center">
        <h3 className="text-2xl font-bold mb-4">Discover More Music</h3>
        <p className="text-gray-400 mb-6">
          Search for your favorite artists, albums, and songs to build your perfect playlist.
        </p>
        <button
          onClick={() => window.location.href = '/search'}
          className="btn-redwave px-8 py-3"
        >
          Start Searching
        </button>
      </div>
    </div>
  );
};

export default Home;