import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vite-plus/test';
import { SearchField } from './search-field';

@Component({
  imports: [SearchField],
  template: `<ui-search-field [(value)]="text" label="Find a game" clearLabel="Clear" />`,
})
class Page {
  readonly text = signal('');
}

describe('SearchField', () => {
  it('follows every letter and empties again, keeping the focus', () => {
    const fixture = TestBed.createComponent(Page);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const field = root.querySelector('input')!;
    expect(field.getAttribute('aria-label')).toBe('Find a game');
    expect(root.querySelector('button')).toBeNull();
    field.value = 'clock';
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.text()).toBe('clock');
    const clear = root.querySelector('button')!;
    expect(clear.getAttribute('aria-label')).toBe('Clear');
    clear.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.text()).toBe('');
    expect(field.value).toBe('');
    expect(document.activeElement).toBe(field);
    fixture.nativeElement.remove();
  });

  it('puts the keyboard away on Search and stays on the page', () => {
    const fixture = TestBed.createComponent(Page);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    field.focus();
    const submit = new Event('submit', { cancelable: true, bubbles: true });
    field.form!.dispatchEvent(submit);
    expect(submit.defaultPrevented).toBe(true);
    expect(document.activeElement).not.toBe(field);
    fixture.nativeElement.remove();
  });
});
