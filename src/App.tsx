import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  Trophy, 
  RefreshCw, 
  Gamepad2,
  Music4
} from 'lucide-react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const TRACKS = [
  {
    id: 1,
    title: "Cyber City",
    artist: "AI Synth Collector",
    duration: 184,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "Pixel Rush",
    artist: "Digital Dreamer",
    duration: 215,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "Neon Dreams",
    artist: "Future Beat",
    duration: 198,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

// --- Utilities ---
const getRandomPoint = (): Point => ({
  x: Math.floor(Math.random() * GRID_SIZE),
  y: Math.floor(Math.random() * GRID_SIZE)
});

// --- Components ---

const SnakeGame = ({ onScoreChange }: { onScoreChange: (score: number) => void }) => {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('UP');
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const resetGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
    setFood(getRandomPoint());
    setDirection('UP');
    setIsGameOver(false);
    setScore(0);
    onScoreChange(0);
  }, [onScoreChange]);

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Check wall collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        setIsGameOver(true);
        return prevSnake;
      }

      // Check self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        onScoreChange(score + 10);
        setFood(getRandomPoint());
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, score, onScoreChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    const speed = Math.max(50, INITIAL_SPEED - (score / 10) * SPEED_INCREMENT);
    gameLoopRef.current = setInterval(moveSnake, speed);
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake, score]);

  return (
    <div className="relative flex flex-col items-center">
      <div 
        className="relative bg-black rounded-lg overflow-hidden p-2 neon-border-cyan"
        style={{ 
          width: 'min(90vw, 400px)', 
          height: 'min(90vw, 400px)',
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
        }}
      >
        {/* Render Grid Dots (Subtle) */}
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
          <div key={i} className="border-[0.5px] border-white/5" />
        ))}

        {/* Render Snake */}
        {snake.map((segment, i) => (
          <motion.div
            key={`${i}-${segment.x}-${segment.y}`}
            initial={false}
            animate={{ 
              backgroundColor: i === 0 ? '#00ffff' : '#00cccc',
              boxShadow: i === 0 ? '0 0 10px #00ffff' : 'none'
            }}
            className="absolute rounded-sm"
            style={{
              width: `${100 / GRID_SIZE}%`,
              height: `${100 / GRID_SIZE}%`,
              left: `${(segment.x / GRID_SIZE) * 100}%`,
              top: `${(segment.y / GRID_SIZE) * 100}%`,
              zIndex: 10
            }}
          />
        ))}

        {/* Render Food */}
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            backgroundColor: ['#ff00ff', '#ff00aa', '#ff00ff'],
            boxShadow: '0 0 15px #ff00ff'
          }}
          transition={{ repeat: Infinity, duration: 0.8 }}
          className="absolute rounded-full"
          style={{
            width: `${100 / GRID_SIZE}%`,
            height: `${100 / GRID_SIZE}%`,
            left: `${(food.x / GRID_SIZE) * 100}%`,
            top: `${(food.y / GRID_SIZE) * 100}%`,
            zIndex: 5
          }}
        />

        {/* Overlays */}
        <AnimatePresence>
          {(isGameOver || isPaused) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm"
            >
              {isGameOver ? (
                <>
                  <h2 className="text-4xl font-bold neon-text-pink mb-4">GAME OVER</h2>
                  <p className="text-xl text-cyan-400 mb-6 font-mono">FINAL SCORE: {score}</p>
                  <button 
                    onClick={resetGame}
                    className="flex items-center gap-2 px-6 py-3 bg-pink-600 rounded-full hover:bg-pink-500 transition-colors shadow-lg shadow-pink-900/40"
                  >
                    <RefreshCw className="w-5 h-5" />
                    <span>TRY AGAIN</span>
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-4xl font-bold neon-text-cyan mb-8">PAUSED</h2>
                  <button 
                    onClick={() => setIsPaused(false)}
                    className="flex items-center gap-2 px-8 py-3 bg-cyan-600 rounded-full hover:bg-cyan-500 transition-colors shadow-lg shadow-cyan-900/40"
                  >
                    <Play className="w-5 h-5" />
                    <span>RESUME</span>
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex gap-4 text-xs font-mono text-cyan-500/60 uppercase tracking-widest">
        <span>[WASD] MOVE</span>
        <span>[SPACE] PAUSE</span>
      </div>
    </div>
  );
};

const MusicPlayer = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      setProgress((audio.currentTime / audio.duration) * 100 || 0);
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleNext);
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleNext);
    };
  }, [currentTrackIndex]);

  const handleTogglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-md bg-zinc-900/80 backdrop-blur-md rounded-2xl p-6 neon-border-pink">
      <audio ref={audioRef} src={currentTrack.url} />
      
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-lg bg-pink-500 flex items-center justify-center shadow-lg shadow-pink-500/20">
          <Music4 className="w-8 h-8 text-black" />
        </div>
        <div>
          <h3 className="text-xl font-bold neon-text-pink leading-tight">{currentTrack.title}</h3>
          <p className="text-zinc-500 font-medium">{currentTrack.artist}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-pink-500" 
            style={{ width: `${progress}%` }}
            transition={{ type: 'spring', bounce: 0, duration: 0.1 }}
          />
        </div>
        <div className="flex justify-between mt-2 text-[10px] font-mono text-zinc-500">
          <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
          <span>{formatTime(currentTrack.duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-8">
        <button onClick={handlePrev} className="text-zinc-400 hover:text-pink-400 transition-colors">
          <SkipBack className="w-6 h-6 fill-current" />
        </button>

        <button 
          onClick={handleTogglePlay}
          className="w-14 h-14 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-xl shadow-white/10"
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
        </button>

        <button onClick={handleNext} className="text-zinc-400 hover:text-pink-400 transition-colors">
          <SkipForward className="w-6 h-6 fill-current" />
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('snake-high-score');
    if (saved) setHighScore(parseInt(saved));
  }, []);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('snake-high-score', newScore.toString());
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative bg-[#050505]">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-900/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Stat Bar */}
      <div className="w-full max-w-4xl flex justify-between items-end mb-8 px-4">
        <div className="flex flex-col">
          <h1 className="text-4xl font-bold tracking-tighter italic flex items-center gap-3">
            <span className="neon-text-cyan">NEON</span>
            <span className="text-white/20">/</span>
            <span className="neon-text-pink">SNAKE</span>
          </h1>
          <div className="flex gap-4 mt-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 rounded-full border border-white/10">
              <Gamepad2 className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono font-bold">MODE: CLASSIC</span>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold mb-1">Current Score</span>
            <span className="text-3xl font-mono font-bold neon-text-cyan leading-none">{score}</span>
          </div>
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1.5 mb-1">
              <Trophy className="w-3 h-3 text-pink-500" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Best Record</span>
            </div>
            <span className="text-3xl font-mono font-bold neon-text-pink leading-none">{highScore}</span>
          </div>
        </div>
      </div>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-items-center">
        {/* Left Visualizer Decor (Lg only) */}
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-1 items-end opacity-20">
          {Array.from({ length: 20 }).map((_, i) => (
            <div 
              key={i} 
              className="h-1 bg-cyan-500 rounded-full" 
              style={{ width: `${Math.random() * 100 + 20}%` }} 
            />
          ))}
        </div>

        {/* Center Game */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <SnakeGame onScoreChange={handleScoreChange} />
        </div>

        {/* Right Music Player */}
        <div className="lg:col-span-3 w-full flex justify-center">
          <MusicPlayer />
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="fixed bottom-6 w-full flex justify-center items-center gap-8 opacity-30">
        <div className="h-[1px] w-24 bg-white/10" />
        <span className="text-[10px] font-mono tracking-widest uppercase">System v2.4.0 — Audio-Visual Link Active</span>
        <div className="h-[1px] w-24 bg-white/10" />
      </footer>

      {/* Mobile Controls Hint */}
      <div className="mt-8 lg:hidden flex gap-4 bg-zinc-900/50 p-4 rounded-xl border border-white/5">
        <Volume2 className="w-5 h-5 text-pink-400" />
        <p className="text-xs text-zinc-400 max-w-xs uppercase leading-relaxed font-medium">Use keyboard arrows for precise navigation. Experience the rhythm while you glide.</p>
      </div>
    </div>
  );
}
