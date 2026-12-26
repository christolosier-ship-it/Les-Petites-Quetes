import { useEffect, useRef, useState } from 'react';

export function useGameDisplay() {
  const [expanded, setExpanded] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => frameRef.current?.focus(), 80);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [expanded]);

  return { expanded, frameRef, toggle: () => setExpanded((value) => !value) };
}
