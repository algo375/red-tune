import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Play, Pause, Heart, MoreHorizontal, Plus } from 'lucide-react';
import { likeTrack, unlikeTrack } from '../store/musicSlice';
import { playTrack } from '../store/playerSlice';
import { toast } from 'sonner';

const TrackCard = ({ 
  track, 
  onPlay, 
  isPlaying = false, 
  showPlayButton = true,
  showLikeButton = true,
  compact = false 
}) => {
  const dispatch = useDispatch();
  const [isLiked, setIsLiked] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const handleLikeToggle = async (e) => {
    e.stopPropagation();
    try {
      if (isLiked) {
        await dispatch(unlikeTrack(track.video_id)).unwrap();
        toast.success('Removed from liked songs');
      } else {
        await dispatch(likeTrack(track.video_id)).unwrap();
        toast.success('Added to liked songs');
      }
      setIsLiked(!isLiked);
    } catch (error) {
      toast.error('Failed to update liked status');
    }
  };

  const handlePlayClick = (e) => {
    e.stopPropagation();
    if (onPlay) {
      onPlay(track);
    }
  };

  if (compact) {
    return (
      <div className="track-item flex items-center gap-4 p-3 group">
        <div className="relative w-12 h-12 flex-shrink-0">
          <img
            src={track.thumbnail}
            alt={track.title}
            className="w-full h-full object-cover rounded-lg"
            onError={(e) => {
              e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjMTgxODE4Ii8+CjxwYXRoIGQ9Ik0yMCAyNkMyMy4zMTM3IDI2IDI2IDIzLjMxMzcgMjYgMjBDMjYgMTYuNjg2MyAyMy4zMTM3IDE0IDIwIDE0QzE2LjY4NjMgMTQgMTQgMTYuNjg2MyAxNCAyMEMxNCAyMy4zMTM3IDE2LjY4NjMgMjYgMjAgMjZaIiBmaWxsPSIjRTUwOTE0Ii8+Cjwvc3ZnPgo=';
            }}
          />
          {showPlayButton && (
            <button
              onClick={handlePlayClick}
              className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" />
              )}
            </button>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-medium truncate text-sm">
            {track.title}
          </h3>
          <p className="text-gray-400 text-xs truncate">
            {track.artist} • {track.duration}
          </p>
        </div>

        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {showLikeButton && (
            <button
              onClick={handleLikeToggle}
              className={`p-2 rounded-full transition-colors duration-200 ${
                isLiked ? 'text-redwave' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          )}
          <button className="p-2 rounded-full text-gray-400 hover:text-white transition-colors duration-200">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="music-card p-4 group cursor-pointer" onClick={handlePlayClick}>
      <div className="relative mb-4">
        <img
          src={track.thumbnail}
          alt={track.title}
          className="w-full aspect-square object-cover rounded-xl"
          onError={(e) => {
            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMTgxODE4Ii8+CjxwYXRoIGQ9Ik0xMDAgMTMwQzExNi41NjkgMTMwIDEzMCAxMTYuNTY5IDEzMCAxMDBDMTMwIDgzLjQzMTUgMTE2LjU2OSA3MCAxMDAgNzBDODMuNDMxNSA3MCA3MCA4My40MzE1IDcwIDEwMEM3MCAxMTYuNTY5IDgzLjQzMTUgMTMwIDEwMCAxMzBaIiBmaWxsPSIjRTUwOTE0Ii8+Cjwvc3ZnPgo=';
          }}
        />
        
        {/* Play Button Overlay */}
        {showPlayButton && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-xl">
            <button
              onClick={handlePlayClick}
              className="w-12 h-12 bg-redwave hover:bg-red-600 rounded-full flex items-center justify-center transition-all duration-200 transform scale-95 group-hover:scale-100"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-white" />
              ) : (
                <Play className="w-6 h-6 text-white ml-0.5" />
              )}
            </button>
          </div>
        )}

        {/* Duration Badge */}
        <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
          {track.duration}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-white font-semibold truncate group-hover:text-redwave transition-colors duration-200">
          {track.title}
        </h3>
        <p className="text-gray-400 text-sm truncate">
          {track.artist}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-between mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="flex items-center gap-2">
          {showLikeButton && (
            <button
              onClick={handleLikeToggle}
              className={`p-2 rounded-full transition-all duration-200 ${
                isLiked 
                  ? 'text-redwave bg-redwave bg-opacity-20' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          )}
          <button className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setShowOptions(!showOptions);
          }}
          className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default TrackCard;