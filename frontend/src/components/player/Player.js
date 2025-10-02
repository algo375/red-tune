import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import ReactPlayer from 'react-player/youtube';
import {
  setIsPlaying,
  setDuration,
  setCurrentTime,
  setVolume,
  toggleMute,
  nextTrack,
  previousTrack,
  toggleRepeat,
  toggleShuffle,
} from '../../store/playerSlice';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  Heart,
} from 'lucide-react';

const Player = () => {
  const dispatch = useDispatch();
  const playerRef = useRef(null);
  const {
    currentTrack,
    isPlaying,
    duration,
    currentTime,
    volume,
    isMuted,
    repeatMode,
    shuffleMode,
  } = useSelector((state) => state.player);

  const [seeking, setSeeking] = useState(false);

  useEffect(() => {
    if (currentTrack && playerRef.current && isPlaying) {
      playerRef.current.getInternalPlayer().playVideo();
    }
  }, [currentTrack, isPlaying]);

  const handlePlay = () => {
    dispatch(setIsPlaying(true));
  };

  const handlePause = () => {
    dispatch(setIsPlaying(false));
  };

  const handleProgress = (progress) => {
    if (!seeking) {
      dispatch(setCurrentTime(progress.playedSeconds));
    }
  };

  const handleDuration = (duration) => {
    dispatch(setDuration(duration));
  };

  const handleSeekChange = (e) => {
    const newTime = (e.target.value / 100) * duration;
    dispatch(setCurrentTime(newTime));
    if (playerRef.current) {
      playerRef.current.seekTo(newTime, 'seconds');
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = e.target.value / 100;
    dispatch(setVolume(newVolume));
  };

  const handleEnded = () => {
    if (repeatMode === 'track') {
      // Replay current track
      if (playerRef.current) {
        playerRef.current.seekTo(0, 'seconds');
        dispatch(setIsPlaying(true));
      }
    } else {
      dispatch(nextTrack());
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRepeatIcon = () => {
    switch (repeatMode) {
      case 'track':
        return <div className="relative"><Repeat className="w-5 h-5" /><span className="absolute -top-1 -right-1 w-2 h-2 bg-redwave rounded-full"></span></div>;
      case 'queue':
        return <Repeat className="w-5 h-5" />;
      default:
        return <Repeat className="w-5 h-5" />;
    }
  };

  if (!currentTrack) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 player-bar p-4 z-50" data-testid="music-player">
      {/* Hidden YouTube Player */}
      <div className="hidden">
        <ReactPlayer
          ref={playerRef}
          url={`https://www.youtube.com/watch?v=${currentTrack.video_id}`}
          playing={isPlaying}
          volume={isMuted ? 0 : volume}
          onPlay={handlePlay}
          onPause={handlePause}
          onProgress={handleProgress}
          onDuration={handleDuration}
          onEnded={handleEnded}
          config={{
            youtube: {
              playerVars: {
                autoplay: 1,
                controls: 0,
                rel: 0,
                showinfo: 0,
                modestbranding: 1,
              },
            },
          }}
        />
      </div>

      <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
        {/* Track Info */}
        <div className="flex items-center gap-4 w-1/4">
          <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
            <img
              src={currentTrack.thumbnail}
              alt={currentTrack.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTYiIGhlaWdodD0iNTYiIHZpZXdCb3g9IjAgMCA1NiA1NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiBmaWxsPSIjMTgxODE4Ii8+CjxwYXRoIGQ9Ik0yOCAzNkMzMi40MTgzIDM2IDM2IDMyLjQxODMgMzYgMjhDMzYgMjMuNTgxNyAzMi40MTgzIDIwIDI4IDIwQzIzLjU4MTcgMjAgMjAgMjMuNTgxNyAyMCAyOEMyMCAzMi40MTgzIDIzLjU4MTcgMzYgMjggMzZaIiBmaWxsPSIjRTUwOTE0Ii8+Cjwvc3ZnPgo=';
              }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-white font-semibold truncate text-sm">
              {currentTrack.title}
            </h4>
            <p className="text-gray-400 text-xs truncate">
              {currentTrack.artist}
            </p>
          </div>
          <button className="text-gray-400 hover:text-redwave transition-colors duration-200 p-2">
            <Heart className="w-5 h-5" />
          </button>
        </div>

        {/* Player Controls */}
        <div className="flex flex-col items-center gap-2 w-1/2">
          {/* Control Buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => dispatch(toggleShuffle())}
              className={`p-2 rounded-full transition-all duration-200 ${
                shuffleMode 
                  ? 'text-redwave bg-redwave bg-opacity-20' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
              data-testid="shuffle-button"
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              onClick={() => dispatch(previousTrack())}
              className="p-2 text-gray-400 hover:text-white transition-colors duration-200"
              data-testid="previous-button"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              onClick={() => dispatch(setIsPlaying(!isPlaying))}
              className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition-transform duration-200"
              data-testid="play-pause-button"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </button>

            <button
              onClick={() => dispatch(nextTrack())}
              className="p-2 text-gray-400 hover:text-white transition-colors duration-200"
              data-testid="next-button"
            >
              <SkipForward className="w-5 h-5" />
            </button>

            <button
              onClick={() => dispatch(toggleRepeat())}
              className={`p-2 rounded-full transition-all duration-200 ${
                repeatMode !== 'off'
                  ? 'text-redwave bg-redwave bg-opacity-20'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
              data-testid="repeat-button"
            >
              {getRepeatIcon()}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-3 w-full">
            <span className="text-xs text-gray-400 w-10 text-right">
              {formatTime(currentTime)}
            </span>
            <div className="flex-1 relative">
              <input
                type="range"
                min="0"
                max="100"
                value={duration ? (currentTime / duration) * 100 : 0}
                onChange={handleSeekChange}
                onMouseDown={() => setSeeking(true)}
                onMouseUp={() => setSeeking(false)}
                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                data-testid="progress-slider"
              />
            </div>
            <span className="text-xs text-gray-400 w-10">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-3 w-1/4 justify-end">
          <button
            onClick={() => dispatch(toggleMute())}
            className="text-gray-400 hover:text-white transition-colors duration-200 p-2"
            data-testid="mute-button"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume * 100}
            onChange={handleVolumeChange}
            className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
            data-testid="volume-slider"
          />
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 12px;
          height: 12px;
          background: #E50914;
          border-radius: 50%;
          cursor: pointer;
        }
        
        .slider::-webkit-slider-track {
          background: #4a5568;
          height: 4px;
          border-radius: 2px;
        }
        
        .slider::-moz-range-thumb {
          width: 12px;
          height: 12px;
          background: #E50914;
          border-radius: 50%;
          cursor: pointer;
          border: none;
        }
        
        .slider::-moz-range-track {
          background: #4a5568;
          height: 4px;
          border-radius: 2px;
        }
      `}</style>
    </div>
  );
};

export default Player;