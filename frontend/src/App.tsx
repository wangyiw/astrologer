import { useState, useEffect } from 'react';
import Login from './components/Login';
import Divination from './components/Divination';
import CoinDivination from './components/CoinDivination';
import HuangLi from './components/HuangLi';
import HistoryList from './components/HistoryList';

type Tab = 'divination' | 'coin' | 'huangli' | 'history';

export default function App() {
  const [token, setToken] = useState<string>(() => localStorage.getItem('token') || '');
  const [username, setUsername] = useState<string>(() => localStorage.getItem('username') || '');

  useEffect(() => {
    // Store token globally for API calls
    (window as any).__AUTH_TOKEN__ = token;
    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('username', username);
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
    }
  }, [token, username]);

  const [tab, setTab] = useState<Tab>('divination');

  function handleLogin(tok: string, name: string) {
    setToken(tok);
    setUsername(name);
  }

  function handleLogout() {
    setToken('');
    setUsername('');
  }

  // Not logged in → show login
  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  // Logged in → main app
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-yijing-border bg-yijing-panel/60 backdrop-blur">
        <div className="max-w-4xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">☰</span>
            <div>
              <h1 className="text-yijing-gold text-xl font-bold tracking-wider">Astrologer</h1>
              <p className="text-yijing-text-dim text-xs">AI 周易占卜</p>
            </div>
          </div>

          <nav className="flex gap-1 bg-yijing-bg/50 rounded-lg p-1">
            <TabButton active={tab === 'divination'} onClick={() => setTab('divination')} label="蓍草卜卦" icon="🪵" />
            <TabButton active={tab === 'coin'} onClick={() => setTab('coin')} label="金钱卦" icon="🪙" />
            <TabButton active={tab === 'huangli'} onClick={() => setTab('huangli')} label="黄历查询" icon="📅" />
            <TabButton active={tab === 'history'} onClick={() => setTab('history')} label="历史记录" icon="📜" />
          </nav>

          <div className="flex items-center gap-3">
            <span className="text-yijing-gold text-sm">{username}</span>
            <button
              onClick={handleLogout}
              className="text-yijing-text-dim text-xs hover:text-yijing-red transition-colors"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
        {tab === 'divination' && <Divination />}
        {tab === 'coin' && <CoinDivination />}
        {tab === 'huangli' && <HuangLi />}
        {tab === 'history' && <HistoryList onSelect={(id) => console.log('select', id)} />}
      </main>

      <footer className="border-t border-yijing-border py-4 text-center space-y-1.5">
        <p className="text-yijing-text-dim text-xs leading-relaxed max-w-2xl mx-auto px-4">
          <span className="text-yijing-gold">✨</span> 卜卦结果仅供娱乐参考，内容由 AI 生成，请勿过度解读。
          生活的主宰始终是你自己，卦象只是映照内心的一面镜子。
        </p>
        <p className="text-yijing-text-dim/50 text-[10px]">
          大衍筮法 · 金钱卦 · 周易六十四卦 · AI 智能解卦
        </p>
      </footer>
    </div>
  );
}

function TabButton({ active, onClick, label, icon }: {
  active: boolean; onClick: () => void; label: string; icon: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-md text-sm transition-all ${
        active ? 'bg-yijing-gold/20 text-yijing-gold font-bold' : 'text-yijing-text-dim hover:text-yijing-text'
      }`}
    >
      <span className="mr-1">{icon}</span>{label}
    </button>
  );
}
