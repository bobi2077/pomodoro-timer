import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

const MODES = {
  work: { label: 'Focus', duration: 25 * 60 },
  break: { label: 'Break', duration: 5 * 60 },
  'long-break': { label: 'Long Break', duration: 15 * 60 },
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function App() {
  const [mode, setMode] = useState('work')
  const [timeLeft, setTimeLeft] = useState(MODES.work.duration)
  const [isRunning, setIsRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const intervalRef = useRef(null)

  const switchMode = useCallback((newMode) => {
    setIsRunning(false)
    setMode(newMode)
    setTimeLeft(MODES[newMode].duration)
  }, [])

  useEffect(() => {
    document.body.className = mode
  }, [mode])

  useEffect(() => {
    if (!isRunning) {
      clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          setIsRunning(false)

          if (mode === 'work') {
            setSessions((s) => s + 1)
            const nextMode = (sessions + 1) % 4 === 0 ? 'long-break' : 'break'
            setTimeout(() => switchMode(nextMode), 300)
          } else {
            setTimeout(() => switchMode('work'), 300)
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [isRunning, mode, sessions, switchMode])

  useEffect(() => {
    document.title = isRunning
      ? `${formatTime(timeLeft)} — ${MODES[mode].label}`
      : 'Pomodoro Timer'
  }, [timeLeft, isRunning, mode])

  const handleReset = () => {
    setIsRunning(false)
    setTimeLeft(MODES[mode].duration)
  }

  return (
    <div className="app">
      <h1 className="title">Pomodoro Timer</h1>

      <div className="mode-tabs">
        {Object.entries(MODES).map(([key, { label }]) => (
          <button
            key={key}
            className={`mode-tab ${mode === key ? 'active' : ''}`}
            onClick={() => switchMode(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="timer-display">{formatTime(timeLeft)}</div>

      <div className="controls">
        <button className="btn btn-main" onClick={() => setIsRunning(!isRunning)}>
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button className="btn btn-reset" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className="sessions">
        Completed sessions: <span>{sessions}</span>
      </div>
    </div>
  )
}

export default App
