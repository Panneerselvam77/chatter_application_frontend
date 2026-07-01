// src/hooks/useAutoScroll.js
import { useEffect, useRef } from 'react';

/**
 * Attaches to a scrollable container ref and auto-scrolls to the
 * bottom whenever `deps` change (typically the messages array length).
 */
export const useAutoScroll = (deps = []) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return bottomRef;
};
