import { useState, useEffect, useRef } from 'react';

interface Props {
  onLogin: (token: string, username: string) => void;
}

type Mode = 'login' | 'register';

export default function Login({ onLogin }: Props) {
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('请填写用户名和密码');
      return;
    }
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const json = await res.json();
      if (json.code !== 0) {
        setError(json.message || '操作失败');
        return;
      }
      onLogin(json.data.token, json.data.username);
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
         style={{ background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0d0618 40%, #000011 100%)' }}>
      {/* Stars canvas */}
      <StarField />

      {/* Floating trigrams */}
      <FloatingTrigrams />

      {/* Main card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Yin-Yang */}
        <div className="flex justify-center mb-6">
          <YinYang />
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold tracking-[0.3em] mb-2"
              style={{
                background: 'linear-gradient(180deg, #e8d5a3 0%, #c9a96e 40%, #8b6914 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontFamily: '"STKaiti", "KaiTi", "Noto Serif SC", serif',
              }}>
            天机
          </h1>
          <p className="text-amber-700/60 text-sm tracking-[0.2em]">ASTROLOGER · 周易占卜</p>
        </div>

        {/* Form Card */}
        <div className="backdrop-blur-xl rounded-2xl p-8 border border-amber-900/30"
             style={{ background: 'linear-gradient(135deg, rgba(30,15,50,0.85) 0%, rgba(15,5,30,0.9) 100%)' }}>
          {/* Mode Toggle */}
          <div className="flex mb-6 bg-black/30 rounded-lg p-1">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 text-sm rounded-md transition-all duration-300 ${
                mode === 'login'
                  ? 'bg-amber-800/40 text-amber-200 shadow-lg shadow-amber-900/20'
                  : 'text-amber-700/50 hover:text-amber-600'
              }`}
            >
              登录
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 text-sm rounded-md transition-all duration-300 ${
                mode === 'register'
                  ? 'bg-amber-800/40 text-amber-200 shadow-lg shadow-amber-900/20'
                  : 'text-amber-700/50 hover:text-amber-600'
              }`}
            >
              注册
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-amber-500/70 text-xs tracking-wider mb-1.5">用户名</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="输入你的道号..."
                className="w-full bg-black/40 border border-amber-900/50 rounded-lg px-4 py-3
                           text-amber-100 placeholder-amber-900/40
                           focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/30
                           transition-all duration-300"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-amber-500/70 text-xs tracking-wider mb-1.5">密码</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="······"
                className="w-full bg-black/40 border border-amber-900/50 rounded-lg px-4 py-3
                           text-amber-100 placeholder-amber-900/40
                           focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/30
                           transition-all duration-300"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="text-red-400/90 text-sm text-center py-2 px-4 bg-red-900/20 rounded-lg border border-red-900/30">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-bold tracking-wider text-sm
                         transition-all duration-500 relative overflow-hidden
                         disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: 'linear-gradient(135deg, #8b6914 0%, #c9a96e 50%, #8b6914 100%)',
                backgroundSize: '200% 100%',
                animation: loading ? 'shimmer 2s linear infinite' : 'none',
                color: '#1a0a2e',
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-purple-950/30 border-t-purple-950 rounded-full animate-spin" />
                  {mode === 'login' ? '登入中...' : '注册中...'}
                </span>
              ) : (
                mode === 'login' ? '入 道' : '开 启 修 行'
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-amber-800/40 text-xs mt-6 tracking-wider">
          大衍之数五十 · 其用四十有九
        </p>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

/* ===== Starfield Canvas ===== */
function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stars: { x: number; y: number; r: number; speed: number; opacity: number }[] = [];
    for (let i = 0; i < 200; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.3,
        speed: Math.random() * 0.3 + 0.05,
        opacity: Math.random() * 0.7 + 0.3,
      });
    }

    let frame = 0;
    const w = canvas.width;
    const h = canvas.height;

    function animate() {
      frame++;
      ctx!.clearRect(0, 0, w, h);

      for (const s of stars) {
        const flicker = 0.5 + 0.5 * Math.sin(frame * 0.02 + s.x * 0.1);
        const alpha = s.opacity * flicker;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(200,180,140,${alpha})`;
        ctx!.fill();

        // Twinkle rays for some stars
        if (s.r > 1.0 && flicker > 0.85) {
          ctx!.beginPath();
          ctx!.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(200,180,140,${alpha * 0.15})`;
          ctx!.fill();
        }

        s.y -= s.speed;
        if (s.y < -5) {
          s.y = h + 5;
          s.x = Math.random() * w;
        }
      }
      requestAnimationFrame(animate);
    }
    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />;
}

/* ===== Floating Trigrams ===== */
function FloatingTrigrams() {
  const trigrams = ['☰', '☷', '☵', '☲', '☳', '☴', '☶', '☱'];
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {trigrams.map((t, i) => (
        <span
          key={i}
          className="absolute text-amber-900/15 text-6xl select-none"
          style={{
            left: `${10 + (i % 4) * 22}%`,
            top: `${8 + Math.floor(i / 4) * 35}%`,
            animation: `float ${6 + i * 1.5}s ease-in-out infinite`,
            animationDelay: `${i * 0.7}s`,
            fontSize: `${2.5 + Math.random() * 2}rem`,
          }}
        >
          {t}
        </span>
      ))}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.12; }
          33% { transform: translateY(-20px) rotate(5deg); opacity: 0.2; }
          66% { transform: translateY(10px) rotate(-3deg); opacity: 0.1; }
        }
      `}</style>
    </div>
  );
}

/* ===== Yin-Yang ===== */
function YinYang() {
  return (
    <div className="relative w-20 h-20">
      <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_20s_linear_infinite]"
           style={{ filter: 'drop-shadow(0 0 20px rgba(201,169,110,0.3))' }}>
        <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(201,169,110,0.4)" strokeWidth="1" />
        <path d="M50,2 A48,48 0 0,1 50,98 A24,24 0 0,1 50,50 A24,24 0 0,0 50,2"
              fill="rgba(201,169,110,0.85)" />
        <path d="M50,2 A48,48 0 0,0 50,98 A24,24 0 0,0 50,50 A24,24 0 0,1 50,2"
              fill="rgba(20,5,40,0.9)" />
        <circle cx="50" cy="26" r="6" fill="rgba(201,169,110,0.85)" />
        <circle cx="50" cy="74" r="6" fill="rgba(20,5,40,0.9)" />
      </svg>
    </div>
  );
}
