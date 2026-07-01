// src/hooks/useTyping.js
import { useCallback, useRef } from 'react';
import { emitTypingStart, emitTypingStop } from '../services/socketService.js';

const DEBOUNCE_MS = 1500;

/**
 * Returns a handler that emits typing:start on keydown
 * and auto-emits typing:stop after a debounce period.
 */
export const useTyping = (payload) => {
  const timer = useRef(null);
  const isTyping = useRef(false);

  const onKeyDown = useCallback(() => {
    if (!isTyping.current) {
      isTyping.current = true;
      emitTypingStart(payload);
    }

    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      isTyping.current = false;
      emitTypingStop(payload);
    }, DEBOUNCE_MS);
  }, [payload]);

  const stopTyping = useCallback(() => {
    clearTimeout(timer.current);
    if (isTyping.current) {
      isTyping.current = false;
      emitTypingStop(payload);
    }
  }, [payload]);

  return { onKeyDown, stopTyping };
};
