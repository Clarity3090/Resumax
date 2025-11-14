// TypeScript definitions for Google Analytics

declare global {
  interface Window {
    gtag: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string,
      config?: Record<string, any>
    ) => void
    clarity: (command: string, ...args: any[]) => void
  }
}

export {}
