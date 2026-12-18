declare module 'claude-code' {
  interface PluginState {
    "birds-in-claude": { tick: number; perch: { mood: 'idle' | 'work' | 'sing' | 'call' | 'sleep'; beat: number } }
  }
}
