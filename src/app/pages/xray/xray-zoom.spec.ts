import { DOCUMENT } from '@angular/common';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vite-plus/test';
import { pageZoomed } from './xray-zoom';

function zoomedAt(scale: number) {
  const viewport = Object.assign(new EventTarget(), { scale });
  TestBed.configureTestingModule({
    providers: [{ provide: DOCUMENT, useValue: { defaultView: { visualViewport: viewport } } }],
  });
  const zoomed = runInInjectionContext(TestBed.inject(EnvironmentInjector), pageZoomed);
  const zoom = (to: number) => {
    viewport.scale = to;
    viewport.dispatchEvent(new Event('resize'));
  };
  return { zoomed, zoom };
}

describe('a magnified page', () => {
  it('is noticed, and also when it is over', () => {
    const { zoomed, zoom } = zoomedAt(1);
    expect(zoomed()).toBe(false);
    zoom(1.9);
    expect(zoomed()).toBe(true);
    zoom(1);
    expect(zoomed()).toBe(false);
  });

  it('is noticed when it was magnified before the game opened', () => {
    expect(zoomedAt(2).zoomed()).toBe(true);
  });
});
