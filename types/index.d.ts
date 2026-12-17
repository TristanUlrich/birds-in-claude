declare module 'claude-code' {
  interface PluginState {
    birdsong: { tick: number; perch: { mood: 'idle' | 'work' | 'sing' | 'call' | 'sleep'; beat: number } }
  }
}
