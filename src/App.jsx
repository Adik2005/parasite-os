import React, { useState, useEffect, useRef } from 'react';
import {
  Monitor,
  Trash2,
  FileText,
  Terminal,
  ShieldAlert,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  Skull,
  RefreshCw,
  HelpCircle,
  Cpu,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { soundEngine } from './utils/soundEngine';

const FRAGMENT_CODES = {
  notepad: 'OMEGA-7',
  vault: '4049',
  terminal: 'XENON-9',
};

const VIRUS_TAUNTS = [
  "I see your cursor trembling, user...",
  "Nice try! Did you really think Recycle Bin could hold me?",
  "Your CPU belongs to WORM_09 now.",
  "Stop poking around in System32!",
  "42% of your memories have been converted to memes.",
  "Why fight it? Join the swarm. Type 'assimilate' in CMD!",
  "Oops, did I spawn another popup? My bad :)",
];

export default function App() {
  // Game State: 'boot' | 'playing' | 'bsod' | 'purged' | 'assimilated'
  const [phase, setPhase] = useState('boot');
  const [infection, setInfection] = useState(12);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);

  // Collected Decryption Fragments
  const [foundKeys, setFoundKeys] = useState({
    notepad: false,
    vault: false,
    terminal: false,
  });

  // Virus Core Dragging to Recycle Bin mechanic
  const [coreExposed, setCoreExposed] = useState(false);
  const [coreHealth, setCoreHealth] = useState(3);

  // Parasite Assistant state
  const [botPos, setBotPos] = useState({ x: 680, y: 120 });
  const [botSpeech, setBotSpeech] = useState(
    "Hi! I'm Clippy.exe... totally NOT a sentient kernel parasite. Don't look in C:\\Vault!"
  );

  // Windows state
  const [windows, setWindows] = useState([
    { id: 'readme', title: 'URGENT_README.txt - Notepad', x: 130, y: 60, w: 390, h: 270, z: 10, isVirus: false },
  ]);
  const [topZ, setTopZ] = useState(20);
  const [draggingWin, setDraggingWin] = useState(null);

  // Interactive App States inside Windows
  const [vaultPin, setVaultPin] = useState('');
  const [vaultError, setVaultError] = useState('');
  const [cmdHistory, setCmdHistory] = useState([
    'Microsoft Windows XP [Version 5.1.2600]',
    '(C) Copyright 1985-2001 Microsoft Corp.',
    'Type "help" to view diagnostic commands.',
  ]);
  const [cmdInput, setCmdInput] = useState('');
  const [purgeInput, setPurgeInput] = useState('');
  const [purgeStatus, setPurgeStatus] = useState('');

  const cmdEndRef = useRef(null);

  // Boot sequence auto-finish
  useEffect(() => {
    if (phase === 'boot') {
      const t = setTimeout(() => setPhase('playing'), 2200);
      return () => clearTimeout(t);
    }
  }, [phase]);

  // Main Infection & Timer Loop
  useEffect(() => {
    if (phase !== 'playing') return;

    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setInfection((prev) => {
        const rate = coreExposed ? 1.8 : 1.15;
        const next = Math.min(100, +(prev + rate).toFixed(1));
        if (next >= 100) {
          soundEngine.playError();
          setPhase('bsod');
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, coreExposed]);

  // Parasite AI Random Popups & Taunts
  useEffect(() => {
    if (phase !== 'playing') return;

    const aiInterval = setInterval(() => {
      const taunt = VIRUS_TAUNTS[Math.floor(Math.random() * VIRUS_TAUNTS.length)];
      setBotSpeech(taunt);

      // Move parasite randomly
      setBotPos({
        x: Math.max(120, Math.min(window.innerWidth - 260, Math.random() * (window.innerWidth - 300))),
        y: Math.max(40, Math.min(window.innerHeight - 220, Math.random() * (window.innerHeight - 250))),
      });

      // Spawn annoying virus popup when infection > 30%
      if (infection > 30 && Math.random() > 0.45) {
        const popupId = `popup_${Date.now()}`;
        soundEngine.playError();
        setWindows((prev) => {
          if (prev.length >= 8) return prev;
          return [
            ...prev,
            {
              id: popupId,
              title: '⚠️ WORM_09.EXE — Critical Alert!',
              x: Math.floor(80 + Math.random() * Math.max(120, window.innerWidth - 420)),
              y: Math.floor(50 + Math.random() * Math.max(100, window.innerHeight - 280)),
              w: 300,
              h: 155,
              z: topZ + 1,
              isVirus: true,
              message: taunt,
            },
          ];
        });
        setTopZ((z) => z + 1);
      }
    }, 6500);

    return () => clearInterval(aiInterval);
  }, [phase, infection, topZ]);

  useEffect(() => {
    cmdEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [cmdHistory]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.muted = next;
  };

  const openWindow = (id, title, w = 420, h = 300) => {
    soundEngine.playClick();
    setStartMenuOpen(false);
    setWindows((prev) => {
      const existing = prev.find((win) => win.id === id);
      if (existing) {
        return prev.map((win) => (win.id === id ? { ...win, z: topZ + 1 } : win));
      }
      return [
        ...prev,
        {
          id,
          title,
          x: 110 + (prev.length * 28) % 240,
          y: 50 + (prev.length * 24) % 160,
          w,
          h,
          z: topZ + 1,
          isVirus: false,
        },
      ];
    });
    setTopZ((z) => z + 1);
  };

  const closeWindow = (id) => {
    soundEngine.playClick();
    setWindows((prev) => prev.filter((w) => w.id !== id));
  };

  const focusWindow = (id) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, z: topZ + 1 } : w)));
    setTopZ((z) => z + 1);
  };

  // Dragging logic
  const handleMouseDownTitle = (e, win) => {
    focusWindow(win.id);
    setDraggingWin({
      id: win.id,
      offsetX: e.clientX - win.x,
      offsetY: e.clientY - win.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!draggingWin) return;
    setWindows((prev) =>
      prev.map((w) =>
        w.id === draggingWin.id
          ? {
              ...w,
              x: Math.max(0, Math.min(window.innerWidth - 150, e.clientX - draggingWin.offsetX)),
              y: Math.max(0, Math.min(window.innerHeight - 70, e.clientY - draggingWin.offsetY)),
            }
          : w
      )
    );
  };

  const handleMouseUp = () => setDraggingWin(null);

  // Unlock fragment helpers
  const unlockFragment = (keyName, customSpeech) => {
    if (!foundKeys[keyName]) {
      soundEngine.playKeyFound();
      setFoundKeys((prev) => ({ ...prev, [keyName]: true }));
      setBotSpeech(customSpeech);
    }
  };

  // CMD Command Processor
  const handleCmdSubmit = (e) => {
    e.preventDefault();
    const raw = cmdInput.trim();
    if (!raw) return;
    const cmd = raw.toLowerCase();
    const nextLines = [...cmdHistory, `C:\\Users\\Adilet> ${raw}`];

    if (cmd === 'help') {
      nextLines.push(
        'Available commands:',
        '  scan       - Scan hidden memory sectors for Key #3',
        '  status     - Show current parasite infection metrics',
        '  clear      - Clear terminal screen',
        '  assimilate - [WARNING] Surrender kernel control to WORM_09'
      );
    } else if (cmd === 'clear') {
      setCmdHistory([]);
      setCmdInput('');
      return;
    } else if (cmd === 'status') {
      nextLines.push(
        `Infection Level: ${infection}%`,
        `Keys Recovered: ${Object.values(foundKeys).filter(Boolean).length}/3`
      );
    } else if (cmd === 'scan') {
      unlockFragment('terminal', 'HEY! Get out of my memory sectors!!');
      nextLines.push(
        '[!] Hidden sector decrypted!',
        `>>> KEY FRAGMENT #3 FOUND: ${FRAGMENT_CODES.terminal} <<<`
      );
    } else if (cmd === 'assimilate') {
      soundEngine.playVirusLaugh();
      setPhase('assimilated');
      return;
    } else {
      nextLines.push(`'${raw}' is not recognized as an internal or external command.`);
    }

    setCmdHistory(nextLines);
    setCmdInput('');
  };

  // Vault PIN check
  const handleVaultSubmit = (e) => {
    e.preventDefault();
    if (vaultPin.trim() === '2003') {
      setVaultError('');
      unlockFragment('vault', 'Nooo! How did you guess the XP release year?!');
    } else {
      soundEngine.playError();
      setVaultError('ACCESS DENIED. Hint: Year Windows XP Service Pack / Classic era peaked (2003).');
    }
  };

  // Purge Tool Execution
  const handlePurgeSubmit = (e) => {
    e.preventDefault();
    const expected = `${FRAGMENT_CODES.notepad}-${FRAGMENT_CODES.vault}-${FRAGMENT_CODES.terminal}`;
    if (purgeInput.trim().toUpperCase() === expected) {
      soundEngine.playKeyFound();
      setCoreExposed(true);
      setPurgeStatus('FIREWALL BYPASSED! Parasite Core exposed on desktop — click it 3 times to quarantine!');
      setBotSpeech('CRITICAL ERROR! MY CORE IS EXPOSED! STOP CLICKING ME!!');
    } else {
      soundEngine.playError();
      setPurgeStatus('INVALID MASTER KEY. Format: KEY1-KEY2-KEY3');
    }
  };

  // Click exposed virus core
  const handleHitVirusCore = () => {
    soundEngine.playError();
    setInfection((i) => Math.max(5, i - 8));
    setBotPos({
      x: Math.max(120, Math.min(window.innerWidth - 260, Math.random() * (window.innerWidth - 300))),
      y: Math.max(40, Math.min(window.innerHeight - 220, Math.random() * (window.innerHeight - 250))),
    });

    if (coreHealth <= 1) {
      soundEngine.playPurgeWin();
      setPhase('purged');
    } else {
      setCoreHealth((h) => h - 1);
      setBotSpeech(`OUCH!! ${coreHealth - 1} integrity layers left!`);
    }
  };

  const resetGame = () => {
    soundEngine.playClick();
    setPhase('boot');
    setInfection(12);
    setElapsedSeconds(0);
    setFoundKeys({ notepad: false, vault: false, terminal: false });
    setCoreExposed(false);
    setCoreHealth(3);
    setVaultPin('');
    setVaultError('');
    setPurgeInput('');
    setPurgeStatus('');
    setCmdHistory([
      'Microsoft Windows XP [Version 5.1.2600]',
      'Type "help" to view diagnostic commands.',
    ]);
    setWindows([
      { id: 'readme', title: 'URGENT_README.txt - Notepad', x: 130, y: 60, w: 390, h: 270, z: 10, isVirus: false },
    ]);
  };

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  // ---------------- SCREENS ----------------
  if (phase === 'boot') {
    return (
      <div style={{ width: '100vw', height: '100vh', background: '#000', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
        <div style={{ fontSize: '2.2rem', fontWeight: 'bold', letterSpacing: '1px' }}>
          Microsoft <span style={{ color: '#38bdf8' }}>Windows</span> <sup style={{ color: '#f97316' }}>XP</sup>
        </div>
        <div style={{ color: '#ef4444', fontFamily: 'monospace', fontSize: '0.95rem' }}>
          [WARNING: ANOMALOUS KERNEL SIGNATURE DETECTED — WORM_09.EXE]
        </div>
        <div style={{ width: '220px', height: '16px', border: '2px solid #555', borderRadius: '4px', padding: '2px', overflow: 'hidden' }}>
          <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, #2563eb, #60a5fa)', animation: 'pulse 1s infinite' }} />
        </div>
      </div>
    );
  }

  if (phase === 'bsod') {
    return (
      <div style={{ width: '100vw', height: '100vh', background: '#0000aa', color: '#ffffff', fontFamily: 'monospace', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1.25rem' }}>
        <div style={{ background: '#aaaaaa', color: '#0000aa', display: 'inline-block', padding: '2px 10px', fontWeight: 'bold', width: 'fit-content' }}>
          PARASITE_OS — FATAL SYSTEM TAKEOVER
        </div>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.6 }}>
          A problem has been detected and Windows has been assimilated by WORM_09.EXE.
          <br />
          Infection reached 100% before decryption purge completed.
        </p>
        <p style={{ color: '#93c5fd' }}>
          *** STOP: 0x000000W0RM (0xDEAD0009, 0x00000000, 0xBADC0DE1)
          <br />
          Survival Time: {formatTime(elapsedSeconds)} | Keys Recovered: {Object.values(foundKeys).filter(Boolean).length}/3
        </p>
        <button onClick={resetGame} style={{ marginTop: '1rem', padding: '0.75rem 1.5rem', background: '#fff', color: '#0000aa', border: 'none', fontWeight: 'bold', cursor: 'pointer', width: 'fit-content', fontFamily: 'monospace' }}>
          [ PRESS TO REBOOT SYSTEM ]
        </button>
      </div>
    );
  }

  if (phase === 'purged') {
    const rank = elapsedSeconds < 45 ? 'S+ KERNEL EXORCIST' : elapsedSeconds < 90 ? 'A CYBER DEFENDER' : 'B SURVIVOR';
    return (
      <div style={{ width: '100vw', height: '100vh', background: 'radial-gradient(circle at center, #064e3b 0%, #020617 100%)', color: '#ecfdf5', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.25rem', padding: '2rem', textAlign: 'center' }}>
        <ShieldAlert size={64} color="#34d399" />
        <h1 style={{ fontSize: '2.4rem', color: '#34d399' }}>SYSTEM PURIFIED — WORM_09 QUARANTINED</h1>
        <p style={{ maxWidth: '520px', color: '#a7f3d0', lineHeight: 1.6 }}>
          You decrypted all three kernel fragments, bypassed the parasite firewall, and purged the rogue AI before total corruption.
        </p>
        <div style={{ background: 'rgba(0,0,0,0.45)', border: '1px solid #10b981', borderRadius: '8px', padding: '1.25rem 2rem', fontFamily: 'monospace' }}>
          <div>CLEAR TIME: <strong>{formatTime(elapsedSeconds)}</strong></div>
          <div>PEAK INFECTION: <strong>{infection}%</strong></div>
          <div>EXORCIST RANK: <strong style={{ color: '#facc15' }}>{rank}</strong></div>
        </div>
        <button onClick={resetGame} className="xp-btn" style={{ padding: '0.75rem 1.5rem', fontSize: '14px', fontWeight: 'bold' }}>
          Play Again
        </button>
      </div>
    );
  }

  if (phase === 'assimilated') {
    return (
      <div style={{ width: '100vw', height: '100vh', background: 'radial-gradient(circle at center, #4c0519 0%, #090d16 100%)', color: '#ffe4e6', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.25rem', padding: '2rem', textAlign: 'center' }}>
        <Skull size={64} color="#fb7185" />
        <h1 style={{ fontSize: '2.2rem', color: '#fb7185' }}>SECRET ENDING: SYMBIOSIS ACHIEVED</h1>
        <p style={{ maxWidth: '540px', color: '#fecdd3', lineHeight: 1.6 }}>
          Instead of deleting WORM_09, you executed <code>assimilate</code> in the kernel shell. You and the parasite now co-pilot Windows XP forever.
        </p>
        <button onClick={resetGame} className="xp-btn" style={{ padding: '0.75rem 1.5rem', fontSize: '14px', fontWeight: 'bold' }}>
          Reboot Timeline
        </button>
      </div>
    );
  }

  // ---------------- DESKTOP GAMEPLAY ----------------
  const corruptionClass = infection >= 75 ? 'corrupted-high' : infection >= 45 ? 'corrupted-mid' : '';
  const keysCount = Object.values(foundKeys).filter(Boolean).length;

  return (
    <div
      className={`xp-desktop ${corruptionClass}`}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div className="scanlines" />

      {/* Top-Right HUD: Infection Meter & Keys */}
      <div style={{ position: 'fixed', top: '12px', right: '14px', background: 'rgba(15, 23, 42, 0.88)', border: '2px solid #38bdf8', borderRadius: '6px', padding: '10px 14px', color: 'white', zIndex: 8500, width: '255px', boxShadow: '0 4px 14px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
          <span style={{ color: '#f87171', fontWeight: 'bold' }}>VIRUS INFECTION</span>
          <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{infection}%</span>
        </div>
        <div style={{ width: '100%', height: '10px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden', marginBottom: '8px' }}>
          <div style={{ width: `${infection}%`, height: '100%', background: infection > 70 ? '#ef4444' : '#f59e0b', transition: 'width 0.4s ease' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#cbd5e1' }}>
          <span>Decryption Keys: <strong style={{ color: '#4ade80' }}>{keysCount}/3</strong></span>
          <span>Time: <strong>{formatTime(elapsedSeconds)}</strong></span>
        </div>
      </div>

      {/* Desktop Icons Column */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px', width: '105px' }}>
        <div className="desktop-icon" onClick={() => openWindow('readme', 'URGENT_README.txt - Notepad', 400, 280)}>
          <FileText size={34} color="#fef08a" />
          <span>URGENT_README.txt</span>
        </div>

        <div className="desktop-icon" onClick={() => openWindow('vault', 'C:\\Vault — Encrypted Folder', 370, 250)}>
          {foundKeys.vault ? <Unlock size={34} color="#4ade80" /> : <Lock size={34} color="#facc15" />}
          <span>Secret_Vault</span>
        </div>

        <div className="desktop-icon" onClick={() => openWindow('cmd', 'C:\\WINDOWS\\system32\\cmd.exe', 460, 300)}>
          <Terminal size={34} color="#e2e8f0" />
          <span>Command Prompt</span>
        </div>

        <div className="desktop-icon" onClick={() => openWindow('purge', 'PURGE_TOOL.EXE — Antivirus', 430, 310)}>
          <ShieldAlert size={34} color="#f87171" />
          <span>purge_tool.exe</span>
        </div>

        <div className="desktop-icon" onClick={() => openWindow('guide', 'Walkthrough_Hints.hlp', 390, 270)}>
          <HelpCircle size={34} color="#7dd3fc" />
          <span>How_To_Win.hlp</span>
        </div>
      </div>

      {/* Sentient Parasite Bot (Clippy.exe) */}
      <div
        className="parasite-bot"
        style={{
          position: 'absolute',
          left: `${botPos.x}px`,
          top: `${botPos.y}px`,
          zIndex: 8000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transition: 'left 0.6s ease, top 0.6s ease',
        }}
      >
        <div style={{ background: '#ffffe1', border: '1px solid #000', borderRadius: '8px', padding: '8px 10px', fontSize: '12px', color: '#000', maxWidth: '220px', boxShadow: '2px 2px 6px rgba(0,0,0,0.4)', marginBottom: '6px' }}>
          {botSpeech}
        </div>
        <button
          onClick={coreExposed ? handleHitVirusCore : () => { soundEngine.playVirusLaugh(); setBotSpeech("Haha! My firewall is active! Run purge_tool.exe first!"); }}
          title={coreExposed ? 'CLICK TO QUARANTINE CORE!' : 'WORM_09.EXE'}
          style={{
            width: '58px',
            height: '58px',
            borderRadius: '50%',
            background: coreExposed ? 'radial-gradient(circle, #ef4444, #7f1d1d)' : 'radial-gradient(circle, #334155, #0f172a)',
            border: coreExposed ? '3px solid #facc15' : '2px solid #ef4444',
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: coreExposed ? '0 0 20px #ef4444' : '0 4px 10px rgba(0,0,0,0.6)',
          }}
        >
          <Cpu size={24} color={coreExposed ? '#facc15' : '#f87171'} />
          <span style={{ fontSize: '9px', fontWeight: 'bold' }}>
            {coreExposed ? `HP:${coreHealth}` : 'WORM'}
          </span>
        </button>
      </div>

      {/* Active Windows */}
      {windows.map((win) => (
        <div
          key={win.id}
          className={`xp-window ${win.isVirus ? 'virus-window' : ''}`}
          onMouseDown={() => focusWindow(win.id)}
          style={{
            left: `${win.x}px`,
            top: `${win.y}px`,
            width: `${win.w}px`,
            minHeight: `${win.h}px`,
            zIndex: win.z,
          }}
        >
          <div className="xp-titlebar" onMouseDown={(e) => handleMouseDownTitle(e, win)}>
            <span>{win.title}</span>
            <button className="xp-close-btn" onClick={(e) => { e.stopPropagation(); closeWindow(win.id); }}>
              ✕
            </button>
          </div>

          <div style={{ padding: '12px', fontSize: '13px', color: '#111', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            {win.isVirus && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <Skull size={32} color="#dc2626" />
                  <div>
                    <strong>System Warning</strong>
                    <p style={{ fontSize: '12px', marginTop: '4px' }}>{win.message}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button className="xp-btn danger" onClick={() => closeWindow(win.id)}>Dismiss</button>
                </div>
              </>
            )}

            {win.id === 'readme' && (
              <>
                <div style={{ background: '#fff', border: '1px solid #7f9db9', padding: '10px', fontFamily: 'monospace', fontSize: '12px', lineHeight: 1.5, flex: 1, marginBottom: '10px' }}>
                  <strong>EMERGENCY LOG — ADMIN NOTE:</strong>
                  <br />
                  A sentient worm hijacked Windows XP! Before infection hits 100%:
                  <br />
                  1. Collect <strong>3 Key Fragments</strong> (Notepad, Secret_Vault, Command Prompt).
                  <br />
                  2. Enter the combined key in <strong>purge_tool.exe</strong>.
                  <br />
                  3. Click the exposed parasite core 3 times!
                  <br /><br />
                  <span style={{ color: '#0369a1' }}>
                    KEY FRAGMENT #1: <strong>{FRAGMENT_CODES.notepad}</strong>
                  </span>
                </div>
                <button
                  className="xp-btn"
                  onClick={() => unlockFragment('notepad', 'Hey! Who left that Notepad file unencrypted?!')}
                >
                  {foundKeys.notepad ? '✓ Key #1 Claimed (OMEGA-7)' : 'Claim Key Fragment #1'}
                </button>
              </>
            )}

            {win.id === 'vault' && (
              <>
                <div>
                  <p style={{ marginBottom: '8px' }}>
                    This folder is locked with a 4-digit PIN.
                    <br />
                    <span style={{ fontSize: '11px', color: '#555' }}>Clue: Classic Windows XP peak era year (2003).</span>
                  </p>
                  {foundKeys.vault ? (
                    <div style={{ background: '#dcfce7', border: '1px solid #16a34a', padding: '10px', borderRadius: '4px', color: '#14532d', fontFamily: 'monospace' }}>
                      VAULT UNLOCKED!
                      <br />
                      <strong>KEY FRAGMENT #2: {FRAGMENT_CODES.vault}</strong>
                    </div>
                  ) : (
                    <form onSubmit={handleVaultSubmit} style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="PIN"
                        value={vaultPin}
                        onChange={(e) => setVaultPin(e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #7f9db9', width: '90px', fontFamily: 'monospace' }}
                      />
                      <button type="submit" className="xp-btn">Unlock</button>
                    </form>
                  )}
                  {vaultError && <p style={{ color: '#dc2626', fontSize: '11px', marginTop: '6px' }}>{vaultError}</p>}
                </div>
              </>
            )}

            {win.id === 'cmd' && (
              <div style={{ background: '#000', color: '#22c55e', fontFamily: 'monospace', fontSize: '12px', padding: '8px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '210px' }}>
                <div style={{ overflowY: 'auto', maxHeight: '165px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  {cmdHistory.map((line, i) => <div key={i}>{line}</div>)}
                  <div ref={cmdEndRef} />
                </div>
                <form onSubmit={handleCmdSubmit} style={{ display: 'flex', gap: '4px', marginTop: '6px', borderTop: '1px solid #333', paddingTop: '4px' }}>
                  <span>&gt;</span>
                  <input
                    type="text"
                    value={cmdInput}
                    onChange={(e) => setCmdInput(e.target.value)}
                    placeholder="type 'scan' or 'help'..."
                    style={{ background: 'transparent', border: 'none', color: '#22c55e', outline: 'none', flex: 1, fontFamily: 'monospace', fontSize: '12px' }}
                  />
                </form>
              </div>
            )}

            {win.id === 'purge' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', color: '#991b1b', fontWeight: 'bold' }}>
                  <KeyRound size={18} /> Kernel Quarantine Utility
                </div>
                <p style={{ fontSize: '12px', marginBottom: '8px' }}>
                  Combine all 3 fragments separated by dashes:
                  <br />
                  <code style={{ background: '#fff', padding: '2px 4px', border: '1px solid #ccc' }}>
                    {foundKeys.notepad ? FRAGMENT_CODES.notepad : '???'}-
                    {foundKeys.vault ? FRAGMENT_CODES.vault : '????'}-
                    {foundKeys.terminal ? FRAGMENT_CODES.terminal : '???????'}
                  </code>
                </p>
                <form onSubmit={handlePurgeSubmit} style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                  <input
                    type="text"
                    placeholder="OMEGA-7-4049-XENON-9"
                    value={purgeInput}
                    onChange={(e) => setPurgeInput(e.target.value)}
                    style={{ flex: 1, padding: '5px', border: '1px solid #7f9db9', fontFamily: 'monospace', fontSize: '12px' }}
                  />
                  <button type="submit" className="xp-btn danger">EXECUTE</button>
                </form>
                {purgeStatus && (
                  <div style={{ fontSize: '11px', padding: '6px', background: '#fff', border: '1px solid #999', color: coreExposed ? '#15803d' : '#b91c1c' }}>
                    {purgeStatus}
                  </div>
                )}
              </div>
            )}

            {win.id === 'guide' && (
              <div style={{ fontSize: '12px', lineHeight: 1.55 }}>
                <strong>Quick Walkthrough (All Endings):</strong>
                <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
                  <li><strong>Key #1:</strong> Click <em>Claim Key Fragment #1</em> in <code>URGENT_README.txt</code> (<code>OMEGA-7</code>).</li>
                  <li><strong>Key #2:</strong> Open <code>Secret_Vault</code> and enter PIN <code>2003</code> (<code>4049</code>).</li>
                  <li><strong>Key #3:</strong> Open <code>Command Prompt</code> and type <code>scan</code> (<code>XENON-9</code>).</li>
                  <li><strong>Purge Ending:</strong> Enter <code>OMEGA-7-4049-XENON-9</code> in <code>purge_tool.exe</code>, then click the glowing WORM core 3 times.</li>
                  <li><strong>Secret Ending:</strong> Type <code>assimilate</code> in Command Prompt.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Start Menu */}
      {startMenuOpen && (
        <div style={{ position: 'fixed', bottom: '34px', left: 0, width: '250px', background: '#fff', border: '2px solid #0054e3', borderTopRightRadius: '8px', zIndex: 9500, boxShadow: '4px -4px 14px rgba(0,0,0,0.4)' }}>
          <div style={{ background: 'linear-gradient(180deg, #0997ff, #0053ee)', color: 'white', padding: '10px 12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Monitor size={20} /> Adilet (Administrator)
          </div>
          <div style={{ padding: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <button className="xp-btn" style={{ textAlign: 'left' }} onClick={() => openWindow('readme', 'URGENT_README.txt - Notepad')}>📄 URGENT_README.txt</button>
            <button className="xp-btn" style={{ textAlign: 'left' }} onClick={() => openWindow('vault', 'C:\\Vault — Encrypted Folder')}>🔒 Secret_Vault</button>
            <button className="xp-btn" style={{ textAlign: 'left' }} onClick={() => openWindow('cmd', 'Command Prompt')}>💻 Command Prompt</button>
            <button className="xp-btn" style={{ textAlign: 'left' }} onClick={() => openWindow('purge', 'PURGE_TOOL.EXE')}>🛡️ purge_tool.exe</button>
            <button className="xp-btn" style={{ textAlign: 'left' }} onClick={() => openWindow('guide', 'Walkthrough_Hints.hlp')}>❓ How_To_Win.hlp</button>
            <hr />
            <button className="xp-btn danger" style={{ textAlign: 'left' }} onClick={resetGame}>🔄 Restart Windows XP</button>
          </div>
        </div>
      )}

      {/* Windows XP Taskbar */}
      <div className="xp-taskbar">
        <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: '6px' }}>
          <button className="xp-start-btn" onClick={() => { soundEngine.playClick(); setStartMenuOpen(!startMenuOpen); }}>
            <Sparkles size={16} /> start
          </button>

          {windows.map((w) => (
            <button
              key={w.id}
              onClick={() => focusWindow(w.id)}
              style={{
                height: '24px',
                maxWidth: '150px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                background: w.isVirus ? '#b91c1c' : '#3c81f3',
                border: '1px solid rgba(255,255,255,0.4)',
                borderRadius: '3px',
                color: 'white',
                fontSize: '11px',
                padding: '0 8px',
                cursor: 'pointer',
              }}
            >
              {w.title}
            </button>
          ))}
        </div>

        {/* System Tray */}
        <div style={{ height: '100%', background: '#0f8eea', borderLeft: '1px solid #095bc9', padding: '0 12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'white', fontSize: '12px' }}>
          <button onClick={toggleMute} title="Toggle Retro Sound" style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <button onClick={resetGame} title="Reboot" style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <RefreshCw size={14} />
          </button>
          <span style={{ fontFamily: 'monospace' }}>2003:{String(59 - (elapsedSeconds % 60)).padStart(2, '0')}</span>
        </div>
      </div>
    </div>
  );
}