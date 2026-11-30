import { useEffect, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import SystemBanner from './components/SystemBanner.jsx'
import TaskCard from './components/TaskCard.jsx'
import TaskForm from './components/TaskForm.jsx'
import AnalyticsPage from './components/AnalyticsPage.jsx'
import SettingsPage from './components/SettingsPage.jsx'
import './App.css'

const starterTasks = [
  {
    id: 'task-1',
    title: 'Review the product brief',
    description: 'Read through the latest notes and share any questions with the team.',
    priority: 'High',
    dueDate: '',
    completed: false,
  },
  {
    id: 'task-2',
    title: 'Plan this week’s work',
    description: 'Choose a few clear goals to focus on for the week.',
    priority: 'Medium',
    dueDate: '',
    completed: false,
  },
  {
    id: 'task-3',
    title: 'Set up the workspace',
    description: 'Organize the project folders and get the starter app running.',
    priority: 'Low',
    dueDate: '',
    completed: true,
  },
]

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = globalThis.localStorage?.getItem('pulseworks-tasks')
      return saved ? JSON.parse(saved) : starterTasks
    } catch {
      return starterTasks
    }
  })
  const [currentView, setCurrentView] = useState('all')
  const [searchText, setSearchText] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const getPageFromHash = () => {
    const page = globalThis.location.hash.replace('#/', '')
    return ['tasks', 'analytics', 'settings'].includes(page) ? page : 'tasks'
  }
  const [currentPage, setCurrentPage] = useState(getPageFromHash)

  useEffect(() => {
    globalThis.localStorage?.setItem('pulseworks-tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    const handleHashChange = () => setCurrentPage(getPageFromHash())
    globalThis.addEventListener('hashchange', handleHashChange)
    return () => globalThis.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigateTo = (page) => {
    globalThis.location.hash = `/${page}`
    setCurrentPage(page)
    setIsSidebarOpen(false)
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesView =
      currentView === 'all' ||
      (currentView === 'active' && !task.completed) ||
      (currentView === 'completed' && task.completed)
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchText.trim().toLowerCase())

    return matchesView && matchesSearch
  })

  const addTask = (taskDetails) => {
    setTasks((currentTasks) => [
      {
        ...taskDetails,
        id: globalThis.crypto.randomUUID(),
        completed: false,
      },
      ...currentTasks,
    ])
    setCurrentView('all')
    setIsFormOpen(false)
  }

  const toggleTask = (taskId) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    )
  }

  const activeCount = tasks.filter((task) => !task.completed).length
  const completedCount = tasks.length - activeCount
  const appName = import.meta.env.VITE_APP_NAME || 'PulseWorks AI'

  return (
    <div className="app-shell">
      <Navbar
        appName={appName}
        searchText={searchText}
        onSearchChange={setSearchText}
        onMenuClick={() => setIsSidebarOpen((isOpen) => !isOpen)}
      />

      <SystemBanner />

      <div className="dashboard-layout">
        <Sidebar
          currentPage={currentPage}
          currentView={currentView}
          isOpen={isSidebarOpen}
          onPageChange={navigateTo}
          onViewChange={(view) => {
            setCurrentView(view)
            setIsSidebarOpen(false)
          }}
          onCreateTask={() => {
            setIsFormOpen(true)
            setIsSidebarOpen(false)
          }}
          taskCount={tasks.length}
        />

        <main className="dashboard-main">
          {currentPage === 'tasks' && (
          <>
          <div className="welcome-row">
            <div>
              <p className="eyebrow">YOUR WORKSPACE</p>
              <h1>Good work starts here.</h1>
              <p className="welcome-copy">
                Keep your next steps clear, one task at a time.
              </p>
            </div>
            <button
              type="button"
              className="primary-button desktop-create"
              onClick={() => setIsFormOpen(true)}
            >
              <span aria-hidden="true">＋</span> New task
            </button>
          </div>

          <section className="stats-row" aria-label="Task overview">
            <div className="stat-card">
              <span className="stat-icon purple" aria-hidden="true">▦</span>
              <div>
                <p>Total tasks</p>
                <strong>{tasks.length}</strong>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-icon blue" aria-hidden="true">◷</span>
              <div>
                <p>In progress</p>
                <strong>{activeCount}</strong>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-icon green" aria-hidden="true">✓</span>
              <div>
                <p>Completed</p>
                <strong>{completedCount}</strong>
              </div>
            </div>
          </section>

          <section className="tasks-section">
            <div className="section-heading">
              <div>
                <h2>{currentView === 'completed' ? 'Completed tasks' : 'Your tasks'}</h2>
                <p>A little progress adds up.</p>
              </div>
              <span className="task-count">{filteredTasks.length} shown</span>
            </div>

            {filteredTasks.length > 0 ? (
              <div className="task-list">
                {filteredTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onToggle={toggleTask} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span aria-hidden="true">✦</span>
                <h3>No tasks found</h3>
                <p>Try a different search or add a new task to get started.</p>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setIsFormOpen(true)}
                >
                  Create a task
                </button>
              </div>
            )}
          </section>
          </>
          )}
          {currentPage === 'analytics' && <AnalyticsPage tasks={tasks} />}
          {currentPage === 'settings' && <SettingsPage />}
        </main>
      </div>

      {isFormOpen && (
        <TaskForm onClose={() => setIsFormOpen(false)} onAddTask={addTask} />
      )}
    </div>
  )
}

export default App
