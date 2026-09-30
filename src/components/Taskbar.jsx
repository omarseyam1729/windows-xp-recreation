import { useState, useEffect } from 'react'
import StartMenu from './StartMenu'
import ContextMenu from './ContextMenu'
import StartButtonIcon from './StartButtonIcon'

// XP's clock: "10:23 PM" - no leading zero, no seconds.
const formatClock = (date) =>
  date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

const formatDate = (date) =>
  date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

const Taskbar = ({
  startMenuOpen,
  toggleStartMenu,
  closeStartMenu,
  openWindows,
  activeWindowId,
  onTaskbarButtonClick,
  minimizeWindow,
  maximizeWindow,
  restoreWindow,
  openWindow,
  closeWindow
}) => {
  const [now, setNow] = useState(() => new Date())
  const [contextMenu, setContextMenu] = useState(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // The window's system menu, as shown by right-clicking its taskbar button.
  const systemMenuFor = (w) => [
    { label: 'Restore', icon: 'restore', disabled: !w.minimized && !w.maximized, onClick: () => restoreWindow(w.id) },
    { label: 'Move', disabled: true },
    { label: 'Size', disabled: true },
    { label: 'Minimize', icon: 'minimize', disabled: w.minimized, onClick: () => minimizeWindow(w.id) },
    { label: 'Maximize', icon: 'maximize', disabled: w.maximized && !w.minimized, onClick: () => maximizeWindow(w.id) },
    'separator',
    { label: 'Close', icon: 'close', default: true, shortcut: 'Alt+F4', onClick: () => closeWindow(w.id) }
  ]

  const contextWindow = contextMenu && openWindows.find(w => w.id === contextMenu.windowId)

  return (
    <div className="xp-taskbar">
      <button
        className={`xp-start-button${startMenuOpen ? ' xp-start-button--pressed' : ''}`}
        onClick={toggleStartMenu}
        title="Click here to begin"
      >
        <StartButtonIcon />
        <span className="xp-start-button-label">start</span>
      </button>

      <div className="xp-taskbar-tasks">
        {openWindows.map(w => (
          <button
            key={w.id}
            className={`xp-task-button${w.id === activeWindowId ? ' xp-task-button--active' : ''}`}
            title={w.title}
            onClick={() => onTaskbarButtonClick(w.id)}
            onContextMenu={(e) => {
              e.preventDefault()
              setContextMenu({ x: e.clientX, y: e.clientY, windowId: w.id })
            }}
          >
            {w.icon && <img src={w.icon} alt="" draggable={false} />}
            <span>{w.title}</span>
          </button>
        ))}
      </div>

      {/* Notification area */}
      <div className="xp-tray">
        <img src="/icons/speaker.svg" alt="" title="Volume" draggable={false} />
        <span className="xp-tray-clock" title={formatDate(now)}>{formatClock(now)}</span>
      </div>

      {startMenuOpen && (
        <StartMenu onClose={closeStartMenu} openWindow={openWindow} />
      )}

      {contextWindow && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={systemMenuFor(contextWindow)}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  )
}

export default Taskbar
