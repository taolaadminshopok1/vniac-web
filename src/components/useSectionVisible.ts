import { useEffect, useState } from 'react';

/**
 * Tracks whether a section is near or inside the viewport so offscreen 3D WebGL
 * canvases pause their render loop and free GPU/main-thread time for the active chapter.
 */
export function useSectionVisible(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin = '160px 0px'
): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setVisible(entry.isIntersecting);
        }
      },
      { rootMargin, threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return visible;
}
