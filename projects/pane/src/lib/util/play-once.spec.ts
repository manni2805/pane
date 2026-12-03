import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { playOnce } from './play-once';

@Component({ template: '' })
class Host {
  readonly pop = playOnce(520);
}

describe('playOnce', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'],
    });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is active from the next frame until the duration is over', () => {
    const { pop } = TestBed.createComponent(Host).componentInstance;
    expect(pop.active()).toBe(false);
    pop.play();
    expect(pop.active()).toBe(false);
    vi.advanceTimersByTime(20);
    expect(pop.active()).toBe(true);
    vi.advanceTimersByTime(520);
    expect(pop.active()).toBe(false);
  });

  it('restarts when it is played again and runs its full duration', () => {
    const { pop } = TestBed.createComponent(Host).componentInstance;
    pop.play();
    vi.advanceTimersByTime(400);
    pop.play();
    expect(pop.active()).toBe(false); // the class leaves the element, so the CSS animation starts anew
    vi.advanceTimersByTime(300);
    expect(pop.active()).toBe(true);
    vi.advanceTimersByTime(300);
    expect(pop.active()).toBe(false);
  });

  it('stops when the component is destroyed', () => {
    const fixture = TestBed.createComponent(Host);
    const { pop } = fixture.componentInstance;
    pop.play();
    vi.advanceTimersByTime(20);
    expect(pop.active()).toBe(true);
    pop.play();
    fixture.destroy();
    vi.advanceTimersByTime(20);
    expect(pop.active()).toBe(false);
  });
});
