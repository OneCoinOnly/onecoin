import { useState, useEffect } from 'react';

export function useNeonMode() {
  const [isNeonActive, setIsNeonActive] = useState(() => {
    const stored = localStorage.getItem('neon_mode');
    return stored === 'true';
  });

  useEffect(() => {
    localStorage.setItem('neon_mode', String(isNeonActive));

    if (isNeonActive) {
      document.documentElement.classList.add('neon-active');
    } else {
      document.documentElement.classList.remove('neon-active');
    }
  }, [isNeonActive]);

  const toggleNeon = () => setIsNeonActive(prev => !prev);

  return { isNeonActive, toggleNeon };
}
