import { useEffect, useState } from 'react';

/**
 * Tracks whether a section is near or inside the viewport so offscreen 3D WebGL
 * canvases can lazy-mount and teardown safely (preventing mobile WebGL context limits
 * and keeping only the active hardware scene consuming GPU cycles).
 */
export function useSectionVisible(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin = '240px 0px',
  initialVisible = false
): boolean {
  const [visible, setVisible] = useState(initialVisible);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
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
