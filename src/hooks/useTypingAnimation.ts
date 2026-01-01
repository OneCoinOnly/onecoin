import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTypingAnimationProps {
  speed?: number;
  onComplete?: () => void;
}

export function useTypingAnimation({ speed = 25, onComplete }: UseTypingAnimationProps = {}) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const queueRef = useRef<string[]>([]);
  const currentTextRef = useRef('');
  const currentIndexRef = useRef(0);
  const intervalRef = useRef<number | null>(null);

  const processQueue = useCallback(() => {
    if (queueRef.current.length === 0) {
      setIsTyping(false);
      return;
    }

    const nextText = queueRef.current.shift()!;
    currentTextRef.current = nextText;
    currentIndexRef.current = 0;
    setIsTyping(true);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = window.setInterval(() => {
      if (currentIndexRef.current < currentTextRef.current.length) {
        const nextChar = currentTextRef.current[currentIndexRef.current];
        setDisplayedText(prev => prev + nextChar);
        currentIndexRef.current++;

        if (nextChar === '\n') {
          const scrollEl = document.querySelector('.terminal');
          if (scrollEl) {
            scrollEl.scrollTop = scrollEl.scrollHeight;
          }
        }
      } else {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setDisplayedText(prev => prev + '\n\n');
        onComplete?.();
        processQueue();
      }
    }, speed);
  }, [speed, onComplete]);

  const addToQueue = useCallback((text: string) => {
    queueRef.current.push(text);
    if (!isTyping && !intervalRef.current) {
      processQueue();
    }
  }, [isTyping, processQueue]);

  const clear = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    queueRef.current = [];
    currentTextRef.current = '';
    currentIndexRef.current = 0;
    setDisplayedText('');
    setIsTyping(false);
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    displayedText,
    isTyping,
    addToQueue,
    clear,
  };
}
