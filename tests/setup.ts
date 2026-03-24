// tests/setup.ts
import "@testing-library/jest-dom";

// ✅ Fix JSDOM missing ResizeObserver
class ResizeObserver {
  callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

(globalThis as any).ResizeObserver = ResizeObserver;