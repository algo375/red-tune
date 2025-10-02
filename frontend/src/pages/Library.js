import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getUserPlaylists, getLikedTracks, createPlaylist } from '../store/musicSlice';
import { playTrack } from '../store/playerSlice';
import TrackCard from '../components/TrackCard';
import { Heart, Plus, Music, List, Grid, Clock } from 'lucide-react';
import { toast } from 'sonner';

const Library = () => {
  const dispatch = useDispatch();
  const { 
    playlists, 
    likedTracks, 
    playlistsLoading, 
    likedTracksLoading 
  } = useSelector((state) => state.music);
  
  const [activeTab, setActiveTab] = useState('playlists');
  const [viewMode, setViewMode] = useState('grid');
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDescription, setNewPlaylistDescription] = useState('');

  useEffect(() => {
    dispatch(getUserPlaylists());
    dispatch(getLikedTracks());
  }, [dispatch]);

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) {
      toast.error('Please enter a playlist name');
      return;
    }

    try {
      await dispatch(createPlaylist({
        name: newPlaylistName,
        description: newPlaylistDescription,
        isPublic: true
      })).unwrap();
      
      toast.success('Playlist created successfully!');
      setShowCreatePlaylist(false);
      setNewPlaylistName('');
      setNewPlaylistDescription('');
    } catch (error) {
      toast.error('Failed to create playlist');
    }
  };

  const handlePlayLikedTrack = (track, index) => {
    dispatch(playTrack({
      track,
      queue: likedTracks,
      index
    }));
    toast.success(`Now playing: ${track.title}`);
  };

  const tabs = [
    { id: 'playlists', label: 'Playlists', icon: List },
    { id: 'liked', label: 'Liked Songs', icon: Heart },
  ];

  return (
    <div className="p-8 space-y-8" data-testid="library-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold text-white">Your Library</h1>
        
        <div className="flex items-center gap-4">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors duration-200 ${
                viewMode === 'grid' 
                  ? 'bg-redwave text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors duration-200 ${
                viewMode === 'list' 
                  ? 'bg-redwave text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          
          {/* Create Playlist Button */}
          <button
            onClick={() => setShowCreatePlaylist(true)}
            className="btn-redwave px-6 py-3 flex items-center gap-2"
            data-testid="create-playlist-button"
          >
            <Plus className="w-4 h-4" />
            Create Playlist
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-gray-800">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 pb-4 px-2 transition-colors duration-200 ${
              activeTab === id
                ? 'text-redwave border-b-2 border-redwave'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="font-medium text-lg">{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'playlists' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Your Playlists</h2>
            <p className="text-gray-400">{playlists.length} playlists</p>
          </div>
          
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
          ) : playlists.length === 0 ? (
            <div className="text-center py-16">
              <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No playlists yet</h3>
              <p className="text-gray-400 mb-6">
                Create your first playlist to organize your favorite tracks.
              </p>
              <button
                onClick={() => setShowCreatePlaylist(true)}
                className="btn-redwave px-8 py-3"
              >
                Create Your First Playlist
              </button>
            </div>
          ) : (
            <div className={
              viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                : "space-y-4"
            }>
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className={
                    viewMode === 'grid'
                      ? "playlist-card p-6 cursor-pointer"
                      : "flex items-center gap-4 p-4 playlist-card cursor-pointer"
                  }
                >
                  <div className={
                    viewMode === 'grid'
                      ? "w-full aspect-square bg-gradient-to-br from-redwave to-red-800 rounded-lg mb-4 flex items-center justify-center"
                      : "w-16 h-16 bg-gradient-to-br from-redwave to-red-800 rounded-lg flex items-center justify-center flex-shrink-0"
                  }>
                    <Music className={viewMode === 'grid' ? "w-12 h-12 text-white" : "w-8 h-8 text-white"} />
                  </div>
                  
                  <div className={viewMode === 'grid' ? "" : "flex-1"}>
                    <h3 className="font-semibold text-white mb-1 truncate">
                      {playlist.name}
                    </h3>
                    <p className="text-sm text-gray-400 truncate">
                      {playlist.description || `${playlist.tracks?.length || 0} songs`}
                    </p>
                    {viewMode === 'list' && (
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>Created {new Date(playlist.created_at).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{playlist.is_public ? 'Public' : 'Private'}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'liked' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Liked Songs</h2>
            <p className="text-gray-400">{likedTracks.length} songs</p>
          </div>
          
          {likedTracksLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="track-item p-4 animate-pulse">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-700 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : likedTracks.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No liked songs yet</h3>
              <p className="text-gray-400 mb-6">
                Start liking songs to see them here. Your musical taste awaits!
              </p>
              <button
                onClick={() => window.location.href = '/search'}
                className="btn-redwave px-8 py-3"
              >
                Discover Music
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {likedTracks.map((track, index) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  onPlay={() => handlePlayLikedTrack(track, index)}
                  showPlayButton={true}
                  showLikeButton={true}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {likedTracks.map((track, index) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  onPlay={() => handlePlayLikedTrack(track, index)}
                  compact={true}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreatePlaylist && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="glass rounded-2xl p-8 w-full max-w-md">
            <h3 className="text-2xl font-bold text-white mb-6">Create New Playlist</h3>
            
            <form onSubmit={handleCreatePlaylist} className="space-y-4">
              <div>
                <label htmlFor="playlistName" className="block text-sm font-medium text-gray-300 mb-2">
                  Playlist Name
                </label>
                <input
                  id="playlistName"
                  type="text"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-redwave focus:ring-2 focus:ring-redwave focus:ring-opacity-20"
                  placeholder="My Awesome Playlist"
                  data-testid="playlist-name-input"
                />
              </div>
              
              <div>
                <label htmlFor="playlistDescription" className="block text-sm font-medium text-gray-300 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  id="playlistDescription"
                  value={newPlaylistDescription}
                  onChange={(e) => setNewPlaylistDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-redwave focus:ring-2 focus:ring-redwave focus:ring-opacity-20 resize-none"
                  rows="3"
                  placeholder="Describe your playlist..."
                />
              </div>
              
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreatePlaylist(false)}
                  className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-redwave py-3"
                  data-testid="create-playlist-submit"
                >
                  Create Playlist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Library;