import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject, type Signal, signal } from '@angular/core';

/**
 * Whether the page is magnified by a pinch or a double tap, in an injection context. The picture takes
 * every finger for the light, so on a magnified page it has to let a pinch through: else nobody
 * comes back to the whole picture.
 */
export function pageZoomed(): Signal<boolean> {
  const viewport = inject(DOCUMENT).defaultView?.visualViewport;
  const zoomed = signal(false);
  if (!viewport) return zoomed;
  // A little room for rounding.
  const look = () => zoomed.set(viewport.scale > 1.01);
  look();
  viewport.addEventListener('resize', look);
  inject(DestroyRef).onDestroy(() => viewport.removeEventListener('resize', look));
  return zoomed;
}
