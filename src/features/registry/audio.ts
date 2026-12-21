let context: AudioContext | null = null

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext }

export const primeAudio = () => {
  if (typeof window === 'undefined') return

  const audioWindow = window as AudioWindow
  const AudioContextClass = window.AudioContext ?? audioWindow.webkitAudioContext
  if (!AudioContextClass) return

  if (!context) context = new AudioContextClass()
  if (context.state === 'suspended') void context.resume().catch(() => undefined)
}

export const playAlertSound = () => {
  if (!context || context.state !== 'running') return

  const start = context.currentTime
  const oscillator = context.createOscillator()
  const gain = context.createGain()

  oscillator.type = 'square'
  oscillator.frequency.setValueAtTime(760, start)
  oscillator.frequency.setValueAtTime(980, start + 0.12)

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.38)

  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + 0.4)
}
