import { useState, useRef, useEffect } from 'react'
import ContextMenu from './ContextMenu'
import { getTaskbarHeight } from '../utils/layout'

const Window = ({
  id,
  title,
  icon,
  children,
  position,
  zIndex = 10,
  isActive = true,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  isMaximized,
  onPositionChange,
  width,
  height,
  forceFullscreen = false,
  canMaximize = true,
  // Dialogs (e.g. Run) only get a close button.
  showMinMax = true
}) => {
  const windowWidth = width || '600px'
  const windowHeight = height || '400px'
  // On phones every window is fullscreen and undraggable.
  const fullscreen = isMaximized || forceFullscreen
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [systemMenu, setSystemMenu] = useState(null)
  const windowRef = useRef(null)

  useEffect(() => {
    if (isDragging && !fullscreen) {
      const handlePointerMove = (e) => {
        if (!windowRef.current || fullscreen) return

        const rect = windowRef.current.getBoundingClientRect()
        const newX = e.clientX - dragOffset.x
        const newY = e.clientY - dragOffset.y

        // Constrain to viewport
        const maxX = window.innerWidth - rect.width
        const maxY = window.innerHeight - getTaskbarHeight() - rect.height

        const constrainedX = Math.max(0, Math.min(newX, maxX))
        const constrainedY = Math.max(0, Math.min(newY, maxY))

        onPositionChange(id, constrainedX, constrainedY)
      }

      const handlePointerUp = () => {
        setIsDragging(false)
      }

      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
      window.addEventListener('pointercancel', handlePointerUp)

      return () => {
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerup', handlePointerUp)
        window.removeEventListener('pointercancel', handlePointerUp)
      }
    }
  }, [isDragging, dragOffset, id, onPositionChange, fullscreen])

  const handlePointerDown = (e) => {
    // Don't start dragging if clicking on buttons or if fullscreen
    if (e.target.closest('button') || fullscreen) {
      return
    }
    if (windowRef.current) {
      const rect = windowRef.current.getBoundingClientRect()
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
      setIsDragging(true)
    }
  }

  const handleTitleDoubleClick = (e) => {
    if (e.target.closest('button') || forceFullscreen || !canMaximize || !showMinMax) return
    onMaximize()
  }

  // Right-clicking the title bar opens the window's system menu.
  const handleTitleContextMenu = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setSystemMenu({ x: e.clientX, y: e.clientY })
  }

  const systemMenuItems = [
    { label: 'Restore', icon: 'restore', disabled: !isMaximized || forceFullscreen, onClick: onMaximize },
    { label: 'Move', disabled: true },
    { label: 'Size', disabled: true },
    { label: 'Minimize', icon: 'minimize', disabled: !showMinMax, onClick: onMinimize },
    { label: 'Maximize', icon: 'maximize', disabled: isMaximized || !canMaximize || !showMinMax || forceFullscreen, onClick: onMaximize },
    'separator',
    { label: 'Close', icon: 'close', default: true, shortcut: 'Alt+F4', onClick: onClose }
  ]

  const classes = ['xp-window']
  if (!isActive) classes.push('xp-window--inactive')
  if (fullscreen) classes.push('xp-window--maximized')

  return (
    <div
      ref={windowRef}
      className={classes.join(' ')}
      style={fullscreen ? {
        // Like XP, a maximized window's 4px frame hangs just off-screen.
        left: '-4px',
        top: '-4px',
        width: 'calc(100% + 8px)',
        height: 'calc(100% - var(--taskbar-height) + 8px)',
        zIndex
      } : {
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: windowWidth,
        // Windows that pass an explicit size get a definite height so their
        // content can fill it (e.g. the all-black Command Prompt). Others keep
        // growing to fit their content.
        ...(height ? { height: windowHeight } : { minHeight: windowHeight }),
        zIndex
      }}
      onPointerDownCapture={onFocus}
    >
      {/* Title Bar */}
      <div
        className="xp-titlebar"
        onPointerDown={handlePointerDown}
        onDoubleClick={handleTitleDoubleClick}
        onContextMenu={handleTitleContextMenu}
      >
        {icon && <img className="xp-titlebar-icon" src={icon} alt="" draggable={false} />}
        <span className="xp-titlebar-text">{title}</span>
        <div className="xp-caption-buttons">
          {showMinMax && (
            <button
              className="xp-caption-button xp-caption-minimize"
              aria-label="Minimize"
              title="Minimize"
              onClick={onMinimize}
            />
          )}
          {showMinMax && !forceFullscreen && (
            <button
              className={`xp-caption-button ${isMaximized ? 'xp-caption-restore' : 'xp-caption-maximize'}`}
              aria-label={isMaximized ? 'Restore' : 'Maximize'}
              title={isMaximized ? 'Restore' : 'Maximize'}
              disabled={!canMaximize}
              onClick={onMaximize}
            />
          )}
          <button
            className="xp-caption-button xp-caption-close"
            aria-label="Close"
            title="Close"
            onClick={onClose}
          />
        </div>
      </div>

      {/* Window Content */}
      <div className="xp-window-body">
        {children}
      </div>

      {systemMenu && (
        <ContextMenu
          x={systemMenu.x}
          y={systemMenu.y}
          items={systemMenuItems}
          onClose={() => setSystemMenu(null)}
        />
      )}
    </div>
  )
}

export default Window
