/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  User, 
  MapPin, 
  Clock, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Search, 
  Home,
  Flame,
  Star,
  PlayCircle,
  MoreVertical,
  ChevronDown
} from 'lucide-react';
import { ARTISTS } from './constants';
import { Artist, Song } from './types';

type ViewState = 'lineup' | 'artist-detail' | 'player' | 'search';

export default function App() {
  const [view, setView] = useState<ViewState>('lineup');
  const [currentDay, setCurrentDay] = useState<number>(1);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const filteredArtists = useMemo(() => 
    ARTISTS.filter(a => a.day === currentDay), 
  [currentDay]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return { artists: [], songs: [] };
    
    const query = searchQuery.toLowerCase();
    
    const matchedArtists = ARTISTS.filter(a => 
      a.name.toLowerCase().includes(query) || 
      a.genre.some(g => g.toLowerCase().includes(query))
    );
    
    const matchedSongs: { song: Song, artist: Artist }[] = [];
    ARTISTS.forEach(artist => {
      artist.songs.forEach(song => {
        if (song.title.toLowerCase().includes(query)) {
          matchedSongs.push({ song, artist });
        }
      });
    });

    return { artists: matchedArtists, songs: matchedSongs };
  }, [searchQuery]);

  const handleArtistClick = (artist: Artist) => {
    setSelectedArtist(artist);
    setView('artist-detail');
  };

  const handleSongClick = (song: Song, artist?: Artist) => {
    if (artist) {
      setSelectedArtist(artist);
    }
    setSelectedSong(song);
    setView('player');
    setIsPlaying(true);
  };

  const goBack = () => {
    if (view === 'player') setView('artist-detail');
    else if (view === 'artist-detail') setView('lineup');
  };

  return (
    <div className="relative min-h-screen max-w-md mx-auto overflow-hidden flex flex-col">
      <AnimatePresence mode="wait">
        {view === 'lineup' && (
          <motion.div 
            key="lineup"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-grow flex flex-col pb-24"
          >
            {/* Top Bar */}
            <header className="flex justify-center items-center px-6 py-5 sticky top-0 z-50 backdrop-blur-md">
              <h1 className="font-display text-2xl text-teal-800 font-black tracking-tighter uppercase">
                LINEUP
              </h1>
            </header>

            <main className="px-5 mt-4">
              {/* Day Selector */}
              <div className="flex justify-center mb-8">
                <div className="glass flex p-1 rounded-full gap-2">
                  <button 
                    onClick={() => setCurrentDay(1)}
                    className={`px-8 py-2 rounded-full font-display text-sm transition-all ${currentDay === 1 ? 'bg-teal-100 text-teal-800 shadow-sm' : 'text-slate-500'}`}
                  >
                    DAY 1
                  </button>
                  <button 
                    onClick={() => setCurrentDay(2)}
                    className={`px-8 py-2 rounded-full font-display text-sm transition-all ${currentDay === 2 ? 'bg-teal-100 text-teal-800 shadow-sm' : 'text-slate-500'}`}
                  >
                    DAY 2
                  </button>
                </div>
              </div>

              {/* Artist Cards */}
              <div className="grid grid-cols-1 gap-6">
                {filteredArtists.map((artist) => (
                  <motion.article 
                    layoutId={artist.id}
                    key={artist.id}
                    onClick={() => handleArtistClick(artist)}
                    className="glass rounded-[32px] overflow-hidden relative cursor-pointer group active:scale-95 transition-transform"
                  >
                    <div className="h-56 relative bg-slate-100">
                      <img 
                        src={artist.imageUrl} 
                        alt={artist.name} 
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent opacity-60"></div>
                      
                      {artist.isHeadliner && (
                        <div className="absolute top-4 right-4 px-3 py-1 bg-white/60 border border-pink-200 rounded-full flex items-center backdrop-blur-sm animate-pulse">
                          <Flame size={12} className="text-pink-600 mr-1" />
                          <span className="text-[10px] font-display font-bold text-pink-600 tracking-widest">HEADLINER</span>
                        </div>
                      )}
                    </div>
                    <div className="p-5 relative z-10 -mt-10">
                      <h2 className="font-display text-2xl text-slate-900 font-bold mb-1">{artist.name}</h2>
                      <div className="flex items-center gap-3 text-slate-500 text-sm">
                        <span className="flex items-center gap-1">
                          <Clock size={14} className="text-teal-600" />
                          {artist.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin size={14} className="text-teal-600" />
                          {artist.stage}
                        </span>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </main>
          </motion.div>
        )}

        {view === 'artist-detail' && selectedArtist && (
          <motion.div 
            key="detail"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-grow flex flex-col pb-24"
          >
            {/* Header with Background */}
            <section className="relative h-[55vh] flex flex-col justify-end">
              <div className="absolute inset-0 mask-gradient overflow-hidden">
                <img 
                  src={selectedArtist.imageUrl} 
                  alt={selectedArtist.name} 
                  className="w-full h-full object-cover opacity-80 mix-blend-screen"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-50 to-transparent"></div>
              
              <button 
                onClick={goBack}
                className="absolute top-6 left-6 w-10 h-10 glass rounded-full flex items-center justify-center text-slate-900 z-50 cursor-pointer"
              >
                <ChevronLeft size={24} />
              </button>

              <div className="relative z-20 px-8 pb-10">
                <h2 className="font-display text-5xl text-slate-900 font-black mb-4 tracking-tighter">
                  {selectedArtist.name}
                </h2>
                <div className="flex gap-2">
                  {selectedArtist.genre.map(g => (
                    <span key={g} className="px-4 py-1 rounded-full text-xs font-display font-medium bg-teal-100/50 text-teal-800 border border-teal-200 backdrop-blur-md uppercase tracking-wider">
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              {/* Major Play Button */}
              <button 
                onClick={() => handleSongClick(selectedArtist.songs[0])}
                className="absolute bottom-6 right-8 w-16 h-16 rounded-full bg-teal-600 text-white shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-transform z-30"
              >
                <Play size={32} fill="currentColor" />
              </button>
            </section>

            {/* Song List */}
            <main className="px-8 flex-grow">
              <h3 className="font-display text-xl text-slate-900 font-bold mb-6 flex items-center gap-2">
                TOP 5 MUST HEAR
              </h3>
              <div className="flex flex-col gap-4">
                {selectedArtist.songs.map((song, index) => (
                  <div 
                    key={song.id}
                    onClick={() => handleSongClick(song)}
                    className="glass p-4 rounded-3xl flex items-center gap-4 group cursor-pointer hover:bg-white/40 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-white/40 flex items-center justify-center shrink-0 border border-white/50">
                      <span className="font-display text-lg text-teal-800 font-bold">{index + 1}</span>
                    </div>
                    <div className="flex flex-col grow">
                      <span className="font-medium text-slate-900">{song.title}</span>
                      <div className="flex gap-2 mt-1">
                        {song.isSingAlong && (
                          <span className="text-[10px] bg-pink-100 text-pink-600 px-1.5 py-0.5 rounded flex items-center font-bold">
                            <Flame size={10} className="mr-0.5" /> 떼창
                          </span>
                        )}
                        {song.isMustHear && (
                          <span className="text-[10px] bg-teal-100 text-teal-600 px-1.5 py-0.5 rounded flex items-center font-bold">
                            <Star size={10} className="mr-0.5" /> 필수
                          </span>
                        )}
                      </div>
                    </div>
                    <PlayCircle className="text-slate-300 group-hover:text-teal-600 transition-colors" size={28} />
                  </div>
                ))}
              </div>
            </main>
          </motion.div>
        )}

        {view === 'search' && (
          <motion.div 
            key="search"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-grow flex flex-col pb-24"
          >
            <header className="px-6 py-5 sticky top-0 z-50 backdrop-blur-md">
              <h1 className="font-display text-2xl text-teal-800 font-black tracking-tighter uppercase mb-4 mt-2">
                SEARCH
              </h1>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="text" 
                  placeholder="가수 또는 노래 검색..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-12 glass rounded-full pl-12 pr-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400 font-display"
                  autoFocus
                />
              </div>
            </header>

            <main className="px-5 mt-2 flex flex-col gap-6 overflow-y-auto">
              {!searchQuery.trim() ? (
                <div className="text-center text-slate-400 py-10">
                  <Search className="mx-auto mb-4 opacity-50" size={48} />
                  <p className="font-display text-sm tracking-widest uppercase">가수나 노래를 검색해보세요</p>
                </div>
              ) : (
                <>
                  {searchResults.artists.length > 0 && (
                    <section>
                      <h3 className="font-display text-sm font-bold text-teal-800 tracking-widest uppercase mb-3 px-2">Artists</h3>
                      <div className="flex flex-col gap-3">
                        {searchResults.artists.map(artist => (
                          <div 
                            key={`search-artist-${artist.id}`}
                            onClick={() => handleArtistClick(artist)}
                            className="glass p-3 rounded-2xl flex items-center gap-4 cursor-pointer hover:bg-white/40 transition-colors"
                          >
                            <img src={artist.imageUrl} alt={artist.name} className="w-12 h-12 rounded-xl object-cover" referrerPolicy="no-referrer" />
                            <div>
                              <p className="font-bold text-slate-900">{artist.name}</p>
                              <p className="text-xs text-slate-500 uppercase tracking-wider">{artist.genre.join(', ')}</p>
                            </div>
                            <ChevronLeft size={20} className="text-slate-300 ml-auto rotate-180" />
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {searchResults.songs.length > 0 && (
                    <section>
                      <h3 className="font-display text-sm font-bold text-teal-800 tracking-widest uppercase mb-3 px-2 mt-4">Songs</h3>
                      <div className="flex flex-col gap-3">
                        {searchResults.songs.map(({song, artist}, index) => (
                          <div 
                            key={`search-song-${song.id}-${index}`}
                            onClick={() => handleSongClick(song, artist)}
                            className="glass p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:bg-white/40 transition-colors"
                          >
                            <div className="flex flex-col grow">
                              <span className="font-medium text-slate-900">{song.title}</span>
                              <span className="text-xs text-slate-500 uppercase tracking-wider mt-1">{artist.name}</span>
                            </div>
                            <PlayCircle className="text-teal-600 mb-auto" size={24} />
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {searchResults.artists.length === 0 && searchResults.songs.length === 0 && (
                    <div className="text-center text-slate-400 py-10">
                      <p className="font-display text-sm tracking-widest uppercase">검색 결과가 없습니다</p>
                    </div>
                  )}
                </>
              )}
            </main>
          </motion.div>
        )}

        {view === 'player' && selectedArtist && selectedSong && (
          <motion.div 
            key="player"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] bg-slate-50 text-slate-800 flex flex-col p-8 overflow-hidden"
            style={{
              backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(250, 226, 128, 0.15) 0%, transparent 40%), radial-gradient(circle at 100% 0%, rgba(255, 174, 217, 0.2) 0%, transparent 50%), radial-gradient(circle at 50% 100%, rgba(137, 244, 238, 0.25) 0%, transparent 60%)'
            }}
          >
            {/* Header */}
            <header className="flex justify-between items-center mb-12">
              <button onClick={goBack} className="w-10 h-10 glass rounded-full flex items-center justify-center text-slate-700">
                <ChevronDown size={24} />
              </button>
              <div className="text-center">
                <p className="text-[10px] tracking-[0.3em] font-display font-light text-slate-500">NOW PLAYING</p>
                <p className="text-sm font-display font-bold text-teal-700 uppercase tracking-widest">{selectedArtist.name}</p>
              </div>
              <button className="w-10 h-10 glass rounded-full flex items-center justify-center text-slate-700">
                <MoreVertical size={20} />
              </button>
            </header>

            {/* Content Player - YouTube Embed */}
            <main className="flex-grow flex flex-col items-center justify-center max-w-md mx-auto w-full min-h-0">
              <div className="relative shrink-0 w-full aspect-video mb-8 flex items-center justify-center bg-black rounded-[32px] overflow-hidden border border-slate-200/50 shadow-2xl">
                <div className="absolute inset-[-20px] rounded-full bg-teal-400/20 blur-3xl animate-pulse"></div>
                {selectedSong.youtubeUrl && getYouTubeId(selectedSong.youtubeUrl) ? (
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${getYouTubeId(selectedSong.youtubeUrl)}?autoplay=1&controls=1&modestbranding=1&rel=0`}
                    title={selectedSong.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="relative z-10 w-full h-full"
                  ></iframe>
                ) : (
                  <div className="relative z-10 flex flex-col items-center gap-4 text-slate-500">
                    <PlayCircle size={64} />
                    <p className="font-display text-sm tracking-widest uppercase">Video Unavailable</p>
                  </div>
                )}
              </div>

              <div className="shrink-0 text-center mb-6">
                <h2 className="text-4xl font-display font-black mb-2 tracking-tight text-slate-900">{selectedSong.title}</h2>
                <p className="text-teal-600 font-medium tracking-[0.2em] uppercase text-sm">{selectedArtist.name}</p>
              </div>

              {/* Lyrics Panel */}
              <div className="w-full max-w-sm flex-grow min-h-0 glass bg-white/40 rounded-3xl p-6 overflow-y-auto mb-4 shadow-[inset_0_2px_10px_rgba(255,255,255,0.7)] border border-white/60">
                {selectedSong.lyrics ? (
                  <p className="text-sm font-medium text-slate-700 leading-loose text-center whitespace-pre-wrap">
                    {selectedSong.lyrics}
                  </p>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <p className="text-xs font-display font-bold text-slate-400 text-center uppercase tracking-widest">
                      가사 준비중입니다
                    </p>
                  </div>
                )}
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Nav */}
      {view !== 'player' && (
        <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pt-3 pb-8 glass rounded-t-[32px] md:max-w-md md:left-1/2 md:-translate-x-1/2">
          <button 
            onClick={() => setView('lineup')}
            className={`flex flex-col items-center gap-1 transition-all ${(view === 'lineup' || view === 'artist-detail') ? 'text-teal-600 scale-110' : 'text-slate-400'}`}
          >
            <Home size={24} fill={(view === 'lineup' || view === 'artist-detail') ? 'currentColor' : 'none'} />
            <span className="font-display text-[10px] font-bold uppercase tracking-widest">Home</span>
          </button>
          <button 
            onClick={() => setView('search')}
            className={`flex flex-col items-center gap-1 transition-all ${view === 'search' ? 'text-teal-600 scale-110' : 'text-slate-400'}`}
          >
            <Search size={24} />
            <span className="font-display text-[10px] font-bold uppercase tracking-widest">Search</span>
          </button>
        </nav>
      )}
    </div>
  );
}

