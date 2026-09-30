import { useState, useEffect, useReducer, useCallback } from 'react'
import { BrowserRouter as Router } from 'react-router-dom'
import Desktop from './components/Desktop'
import Taskbar from './components/Taskbar'
import WelcomeScreen from './components/WelcomeScreen'
import { appIcon } from './utils/appIcons'

// Windows stay in launch order (that's the taskbar order); `z` is the stacking
// order and `activeId` the focused window (null = the desktop has focus).
const initialWindowState = { windows: [], activeId: null, nextZ: 1 }

const topmostVisibleId = (windows) =>
  windows
    .filter(w => !w.minimized)
    .sort((a, b) => b.z - a.z)[0]?.id ?? null

function windowReducer(state, action) {
  switch (action.type) {
    case 'open': {
      const z = state.nextZ
      if (state.windows.some(w => w.id === action.id)) {
        return {
          windows: state.windows.map(w => w.id === action.id ? { ...w, minimized: false, z } : w),
          activeId: action.id,
          nextZ: z + 1
        }
      }
      const { id, title, component, props, icon } = action
      return {
        windows: [...state.windows, {
          id,
          title,
          component,
          props,
          icon,
          minimized: false,
          // Challenge always opens maximized
          maximized: component === 'Challenge',
          z
        }],
        activeId: id,
        nextZ: z + 1
      }
    }

    case 'close': {
      const windows = state.windows.filter(w => w.id !== action.id)
      if (windows.length === state.windows.length) return state
      return {
        ...state,
        windows,
        activeId: state.activeId === action.id ? topmostVisibleId(windows) : state.activeId
      }
    }

    case 'focus': {
      const target = state.windows.find(w => w.id === action.id)
      if (!target) return state
      if (state.activeId === action.id && !target.minimized) return state
      const z = state.nextZ
      return {
        windows: state.windows.map(w => w.id === action.id ? { ...w, minimized: false, z } : w),
        activeId: action.id,
        nextZ: z + 1
      }
    }

    case 'minimize': {
      const windows = state.windows.map(w => w.id === action.id ? { ...w, minimized: true } : w)
      return {
        ...state,
        windows,
        // Like XP, the next window down the stack becomes active.
        activeId: state.activeId === action.id ? topmostVisibleId(windows) : state.activeId
      }
    }

    case 'toggleMaximize':
      return {
        ...state,
        windows: state.windows.map(w => {
          if (w.id !== action.id) return w
          // Challenge should always stay maximized
          if (w.component === 'Challenge') return { ...w, maximized: true }
          return { ...w, maximized: !w.maximized }
        })
      }

    case 'maximize': {
      const focused = windowReducer(state, { type: 'focus', id: action.id })
      return {
        ...focused,
        windows: focused.windows.map(w => w.id === action.id ? { ...w, maximized: true } : w)
      }
    }

    case 'restore': {
      const target = state.windows.find(w => w.id === action.id)
      if (!target) return state
      if (target.minimized) return windowReducer(state, { type: 'focus', id: action.id })
      return windowReducer(state, { type: 'toggleMaximize', id: action.id })
    }

    // XP taskbar buttons: minimize the active window, otherwise bring it up.
    case 'taskbarClick': {
      const target = state.windows.find(w => w.id === action.id)
      if (!target) return state
      if (!target.minimized && state.activeId === action.id) {
        return windowReducer(state, { type: 'minimize', id: action.id })
      }
      return windowReducer(state, { type: 'focus', id: action.id })
    }

    case 'deactivate':
      return state.activeId === null ? state : { ...state, activeId: null }

    default:
      return state
  }
}

function App() {
  const [{ windows, activeId }, dispatch] = useReducer(windowReducer, initialWindowState)
  const [startMenuOpen, setStartMenuOpen] = useState(false)
  // Show the Windows XP welcome screen on every page load, then boot to the
  // desktop after 2 seconds (with a short fade-out for polish).
  const [booting, setBooting] = useState(true)
  const [welcomeFading, setWelcomeFading] = useState(false)

  useEffect(() => {
    const fadeTimer = setTimeout(() => setWelcomeFading(true), 1600)
    const bootTimer = setTimeout(() => setBooting(false), 2000)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(bootTimer)
    }
  }, [])

  const openWindow = useCallback((id, title, component, props = null) => {
    dispatch({ type: 'open', id, title, component, props, icon: appIcon(component) })
  }, [])
  const closeWindow = useCallback((id) => dispatch({ type: 'close', id }), [])
  const minimizeWindow = useCallback((id) => dispatch({ type: 'minimize', id }), [])
  const maximizeWindow = useCallback((id) => dispatch({ type: 'toggleMaximize', id }), [])
  const focusWindow = useCallback((id) => dispatch({ type: 'focus', id }), [])
  const deactivateWindows = useCallback(() => dispatch({ type: 'deactivate' }), [])
  const handleTaskbarClick = useCallback((id) => dispatch({ type: 'taskbarClick', id }), [])
  const restoreWindow = useCallback((id) => dispatch({ type: 'restore', id }), [])
  const forceMaximizeWindow = useCallback((id) => dispatch({ type: 'maximize', id }), [])

  const toggleStartMenu = useCallback(() => setStartMenuOpen(open => !open), [])
  const closeStartMenu = useCallback(() => setStartMenuOpen(false), [])

  // While the Start menu is up it owns the focus, so every window draws inactive.
  const activeWindowId = startMenuOpen ? null : activeId

  return (
    <Router>
      <div className="w-full h-full relative overflow-hidden">
        {booting && <WelcomeScreen fading={welcomeFading} />}
        <Desktop
          openWindow={openWindow}
          openWindows={windows}
          activeWindowId={activeWindowId}
          focusWindow={focusWindow}
          deactivateWindows={deactivateWindows}
          closeWindow={closeWindow}
          minimizeWindow={minimizeWindow}
          maximizeWindow={maximizeWindow}
        />
        <Taskbar
          startMenuOpen={startMenuOpen}
          toggleStartMenu={toggleStartMenu}
          closeStartMenu={closeStartMenu}
          openWindows={windows}
          activeWindowId={activeWindowId}
          onTaskbarButtonClick={handleTaskbarClick}
          minimizeWindow={minimizeWindow}
          maximizeWindow={forceMaximizeWindow}
          restoreWindow={restoreWindow}
          openWindow={openWindow}
          closeWindow={closeWindow}
        />
      </div>
    </Router>
  )
}

export default App
