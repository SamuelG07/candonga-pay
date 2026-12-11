import { useEffect, useState } from 'react';

/**
 * Deteta qual das secções (por id) está actualmente visível no viewport.
 */
export function useScrollSpy(ids: string[], offset = 100) {
  const [active, setActive] = useState<string>('');

  useEffect(() => {
    const handler = () => {
      const scrollY = window.scrollY + offset;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) current = id;
      }
      setActive(current);
    };
    handler();
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, [ids, offset]);

  return active;
}
