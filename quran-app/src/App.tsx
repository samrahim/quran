import { useState, useEffect } from 'react'
import './App.css'

interface MigrationPhase {
  phase: number
  title: string
  status: 'current' | 'pending' | 'completed'
}

interface TechStack {
  category: string
  items: string[]
}

const phases: MigrationPhase[] = [
  { phase: 1, title: 'Project Setup & Infrastructure', status: 'current' },
  { phase: 2, title: 'Authentication & Layout', status: 'pending' },
  { phase: 3, title: 'Dashboard & Core Pages', status: 'pending' },
  { phase: 4, title: 'Student Management', status: 'pending' },
  { phase: 5, title: 'Teacher & Academic Management', status: 'pending' },
  { phase: 6, title: 'Attendance & Memorization', status: 'pending' },
  { phase: 7, title: 'Reports & Analytics', status: 'pending' },
  { phase: 8, title: 'Testing & Optimization', status: 'pending' },
]

const techStack: TechStack[] = [
  { category: 'Frontend', items: ['React 18', 'TypeScript 5', 'Vite 8'] },
  { category: 'Routing', items: ['React Router 6'] },
  { category: 'State', items: ['Zustand', 'React Query'] },
  { category: 'Styling', items: ['Tailwind CSS', 'CSS Modules'] },
  { category: 'HTTP Client', items: ['Axios'] },
  { category: 'Testing', items: ['Jest', 'React Testing Library'] },
  { category: 'Backend', items: ['Go API', 'PostgreSQL', 'RLS'] },
]

function App() {
  const [currentTime, setCurrentTime] = useState<string>('')
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0)

  useEffect(() => {
    const startTime = Date.now()
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString())
      setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000))
    }, 100)

    return () => clearInterval(timer)
  }, [])

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'completed':
        return '#22c55e'
      case 'current':
        return '#3b82f6'
      case 'pending':
        return '#9ca3af'
      default:
        return '#6b7280'
    }
  }

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'completed':
        return '✓'
      case 'current':
        return '◉'
      case 'pending':
        return '○'
      default:
        return '-'
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <span className="logo-icon">🌙</span>
            <h1>Quran School Management</h1>
          </div>
          <div className="header-info">
            <p className="current-time">{currentTime}</p>
            <p className="elapsed-time">Runtime: {elapsedSeconds}s</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        <section className="welcome-section">
          <h2>Welcome to React Migration</h2>
          <p className="subtitle">Building the next generation of Quran School Management System</p>
        </section>

        <section className="phases-section">
          <h3>Migration Phases</h3>
          <div className="phases-grid">
            {phases.map((p) => (
              <div
                key={p.phase}
                className={`phase-card phase-${p.status}`}
                style={{ borderLeftColor: getStatusColor(p.status) }}
              >
                <div className="phase-header">
                  <span className="phase-badge">{p.phase}</span>
                  <span className="phase-status">{getStatusText(p.status)}</span>
                </div>
                <h4>{p.title}</h4>
                <p className="phase-status-text">{p.status}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="tech-stack-section">
          <h3>Technology Stack</h3>
          <div className="tech-grid">
            {techStack.map((group) => (
              <div key={group.category} className="tech-group">
                <h4>{group.category}</h4>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="status-section">
          <h3>Phase 1 Progress</h3>
          <div className="progress-items">
            <div className="progress-item">
              <span className="check-mark">✓</span>
              <span>React project scaffolded with Vite</span>
            </div>
            <div className="progress-item">
              <span className="check-mark">✓</span>
              <span>Dependencies installed (173 packages)</span>
            </div>
            <div className="progress-item">
              <span className="check-mark">✓</span>
              <span>Directory structure created</span>
            </div>
            <div className="progress-item">
              <span className="check-mark">✓</span>
              <span>Hello World app running</span>
            </div>
            <div className="progress-item pending">
              <span>→</span>
              <span>React Router setup</span>
            </div>
            <div className="progress-item pending">
              <span>→</span>
              <span>API service configuration</span>
            </div>
            <div className="progress-item pending">
              <span>→</span>
              <span>Authentication context</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>Phase 1 of 8 | Quran School Management React Migration</p>
        <p>Estimated Project Duration: 18-22 weeks | 740 hours</p>
      </footer>
    </div>
  )
}

export default App
