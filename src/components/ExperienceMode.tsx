import { createContext, useContext, useState, type ReactNode } from 'react';

type Mode = 'experience' | 'academic';

function initialMode(): Mode {
  try {
    return localStorage.getItem('portfolio-mode') === 'academic' ? 'academic' : 'experience';
  } catch {
    return 'experience';
  }
}

const ModeContext = createContext<{ mode: Mode; toggleMode: () => void } | null>(null);

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  function toggleMode() {
    const next = mode === 'experience' ? 'academic' : 'experience';
    setMode(next);
    try { localStorage.setItem('portfolio-mode', next); } catch { /* Storage can be blocked. */ }
  }
  return <ModeContext value={{ mode, toggleMode }}>{children}</ModeContext>;
}

export function useExperience() {
  const context = useContext(ModeContext);
  if (!context) throw new Error('ExperienceProvider is required');
  return context;
}
