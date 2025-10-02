import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { Home, Search, Library, LogOut, Music } from 'lucide-react';

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { playlists } = useSelector((state) => state.music);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/search', icon: Search, label: 'Search' },
    { to: '/library', icon: Library, label: 'Your Library' },
  ];

  return (
    <div className="sidebar w-64 h-screen p-6 flex flex-col">
      {/* Logo */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-redwave rounded-full flex items-center justify-center">
            <Music className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white">
            Red<span className="text-redwave">Wave</span>
          </h1>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1">
        <ul className="space-y-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `nav-link flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                    isActive
                      ? 'bg-redwave text-white'
                      : 'hover:bg-gray-800 text-gray-300 hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Playlists Section */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
            Your Playlists
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {playlists.length === 0 ? (
              <p className="text-sm text-gray-500 px-4 py-2">
                No playlists yet. Create your first playlist!
              </p>
            ) : (
              playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="px-4 py-2 rounded-lg hover:bg-gray-800 cursor-pointer transition-colors duration-200"
                >
                  <h4 className="text-sm font-medium text-white truncate">
                    {playlist.name}
                  </h4>
                  <p className="text-xs text-gray-400 truncate">
                    {playlist.tracks?.length || 0} songs
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </nav>

      {/* User Profile & Logout */}
      <div className="border-t border-gray-800 pt-4">
        <div className="flex items-center gap-3 px-4 py-2 mb-2">
          <div className="w-8 h-8 bg-redwave-gradient rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-semibold">
              {user?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-white">{user?.username}</p>
            <p className="text-xs text-gray-400">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2 w-full text-left hover:bg-gray-800 rounded-lg transition-colors duration-200 text-gray-300 hover:text-white"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">Log out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;