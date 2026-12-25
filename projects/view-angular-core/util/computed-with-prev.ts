import { computed, CreateComputedOptions, signal, Signal } from '@angular/core';

export interface SignalWithPrev<T> extends Signal<T> {
  /** 丢弃缓存的上一次结果, prev 重置为传入值(不传则为 undefined) */
  resetPrev(prev?: T): void;
}

export function computedWithPrev<T>(
  computation: (prev: T | undefined) => T,
  options?: CreateComputedOptions<T>,
): SignalWithPrev<T> {
  let previous: T | undefined;
  const clearIndex$ = signal(0);
  const result = computed(() => {
    clearIndex$();
    const newValue = computation(previous);
    previous = newValue;
    return newValue;
  }, options);
  (result as any).resetPrev = (prev?: T) => {
    previous = prev;
    clearIndex$.update((a) => a + 1);
  };
  return result as any;
}
