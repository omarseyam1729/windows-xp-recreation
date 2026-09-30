import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// XP "flat" popup menus (Luna): white, 1px #ACA899 border, soft shadow, 17px
// rows with a #316AC5 highlight bar.
//
// Items are 'separator' or:
//   { label, onClick, disabled, default (bold), shortcut, checked,
//     icon ('/path.ico', a React node, or a system glyph name), submenu: [...] }

const SUBMENU_DELAY = 300

// The little Marlett-style glyphs XP draws in a window's system menu.
const GLYPHS = {
  restore: (
    <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" fill="currentColor">
      <path d="M3 0h7v7H8V2H3zM0 3h7v7H0zm1 2v4h5V5z" />
    </svg>
  ),
  minimize: (
    <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" fill="currentColor">
      <path d="M1 7h6v2H1z" />
    </svg>
  ),
  maximize: (
    <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" fill="currentColor">
      <path d="M0 0h10v10H0zm1 2v7h8V2z" />
    </svg>
  ),
  close: (
    <svg width="10" height="10" viewBox="0 0 10 10" shapeRendering="crispEdges" fill="currentColor">
      <path d="M1 1h2v1h1v1h2V2h1V1h2v1H8v1H7v1H6v2h1v1h1v1h1v1H7V8H6V7H4v1H3v1H1V8h1V7h1V6h1V4H3V3H2V2H1z" />
    </svg>
  ),
  check: (
    <svg width="7" height="7" viewBox="0 0 7 7" shapeRendering="crispEdges" fill="currentColor">
      <path d="M6 0h1v2H6v1H5v1H4v1H3v1H2V5H1V4H0V2h1v1h1v1h1V3h1V2h1V1h1z" />
    </svg>
  )
}

const renderIcon = (icon) => {
  if (!icon) return null
  if (typeof icon === 'string') {
    if (GLYPHS[icon]) return GLYPHS[icon]
    if (icon.startsWith('/')) {
      return <img src={icon} alt="" width={16} height={16} draggable={false} />
    }
    return <span>{icon}</span>
  }
  return icon
}

// Keep a menu on screen: flip left/up from the anchor point like Windows does.
const placeMenu = (anchor, size) => {
  const vw = window.innerWidth
  const vh = window.innerHeight
  let left
  let top
  if (anchor.type === 'point') {
    left = anchor.x + size.width > vw ? anchor.x - size.width : anchor.x
    top = anchor.y + size.height > vh ? anchor.y - size.height : anchor.y
  } else if (anchor.type === 'below') {
    // Drop-down from a menu bar item.
    left = anchor.rect.left
    top = anchor.rect.bottom
    if (left + size.width > vw) left = vw - size.width
    if (top + size.height > vh) top = anchor.rect.top - size.height
  } else if (anchor.type === 'side-up') {
    // Start menu "All Programs": grows upwards from the item's bottom edge.
    left = anchor.rect.right
    top = anchor.rect.bottom - size.height
    if (left + size.width > vw) left = vw - size.width
  } else {
    // Cascading submenu: to the right of the parent item, overlapping by 3px.
    left = anchor.rect.right - 3
    top = anchor.rect.top - 3
    const parentLeft = anchor.parentLeft ?? anchor.rect.left
    if (left + size.width > vw) left = parentLeft - size.width + 3
    if (top + size.height > vh) top = vh - size.height
  }
  return { left: Math.max(0, left), top: Math.max(0, top) }
}

export const Menu = ({ items, anchor, onClose, className = '', level = 0 }) => {
  const menuRef = useRef(null)
  const itemRefs = useRef([])
  const timer = useRef(null)
  const [pos, setPos] = useState(null)
  const [hover, setHover] = useState(-1)
  const [openIndex, setOpenIndex] = useState(-1)
  const [subAnchor, setSubAnchor] = useState(null)

  useLayoutEffect(() => {
    if (!menuRef.current) return
    const { width, height } = menuRef.current.getBoundingClientRect()
    setPos(placeMenu(anchor, { width, height }))
    // Re-place only when the anchor itself moves.
  }, [anchor.type, anchor.x, anchor.y, anchor.rect?.left, anchor.rect?.top])

  useEffect(() => () => clearTimeout(timer.current), [])

  const openSubmenu = (index) => {
    const el = itemRefs.current[index]
    if (!el) return
    setOpenIndex(index)
    setSubAnchor({
      type: 'side',
      rect: el.getBoundingClientRect(),
      parentLeft: menuRef.current.getBoundingClientRect().left
    })
  }

  const handleEnter = (index) => {
    const item = items[index]
    setHover(index)
    clearTimeout(timer.current)
    if (item.disabled) return
    if (item.submenu?.length) {
      if (openIndex !== index) timer.current = setTimeout(() => openSubmenu(index), SUBMENU_DELAY)
    } else if (openIndex !== -1) {
      timer.current = setTimeout(() => setOpenIndex(-1), SUBMENU_DELAY)
    }
  }

  const handleClick = (index) => {
    const item = items[index]
    if (item.disabled) return
    if (item.submenu?.length) {
      clearTimeout(timer.current)
      openSubmenu(index)
      return
    }
    onClose()
    item.onClick?.()
  }

  const hasIcons = items.some(item => item !== 'separator' && item.icon && !GLYPHS[item.icon])

  return (
    <>
      <div
        ref={menuRef}
        className={`xp-menu${hasIcons ? ' xp-menu--icons' : ''} ${className}`}
        style={{
          left: pos?.left ?? 0,
          top: pos?.top ?? 0,
          visibility: pos ? 'visible' : 'hidden',
          zIndex: 10000 + level
        }}
        // React bubbles portal events up the component tree - keep menu
        // clicks from reaching the icon / window / desktop that opened it.
        onPointerDown={(e) => e.stopPropagation()}
        // Like native menus, don't steal focus (or the text selection) from
        // e.g. Notepad's edit control.
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
        onPointerLeave={() => {
          // Keep the parent of an open submenu highlighted.
          setHover(openIndex)
          clearTimeout(timer.current)
        }}
      >
        {items.map((item, index) => {
          if (item === 'separator') {
            return <div key={index} className="xp-menu-separator" />
          }
          const highlighted = !item.disabled && (hover === index || openIndex === index)
          const classes = ['xp-menu-item']
          if (highlighted) classes.push('xp-menu-item--highlight')
          if (item.disabled) classes.push('xp-menu-item--disabled')
          if (item.default) classes.push('xp-menu-item--default')
          return (
            <div
              key={index}
              ref={el => { itemRefs.current[index] = el }}
              className={classes.join(' ')}
              onPointerEnter={() => handleEnter(index)}
              onClick={() => handleClick(index)}
            >
              {item.icon && <span className="xp-menu-item-icon">{renderIcon(item.icon)}</span>}
              {item.checked && <span className="xp-menu-item-check">{GLYPHS.check}</span>}
              <span>{item.label}</span>
              {item.shortcut && <span className="xp-menu-item-shortcut">{item.shortcut}</span>}
              {item.submenu && <span className="xp-menu-item-arrow" />}
            </div>
          )
        })}
      </div>
      {openIndex !== -1 && subAnchor && items[openIndex]?.submenu && (
        <Menu
          key={openIndex}
          items={items[openIndex].submenu}
          anchor={subAnchor}
          onClose={onClose}
          className={className}
          level={level + 1}
        />
      )}
    </>
  )
}

// A menu tree anchored at a point or element; closes on outside click, Escape,
// window blur or resize. `keepOpenWithin` lets a menu bar own its clicks.
export const PopupMenu = ({ items, anchor, onClose, className, keepOpenWithin }) => {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (e.target.closest?.('.xp-menu')) return
      if (keepOpenWithin?.current?.contains(e.target)) return
      onCloseRef.current()
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    const close = () => onCloseRef.current()
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('blur', close)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('blur', close)
      window.removeEventListener('resize', close)
    }
  }, [keepOpenWithin])

  return createPortal(
    <Menu items={items} anchor={anchor} onClose={() => onCloseRef.current()} className={className} />,
    document.body
  )
}

// Right-click menu at a screen position.
const ContextMenu = ({ x, y, items, onClose }) => (
  <PopupMenu items={items} anchor={{ type: 'point', x, y }} onClose={onClose} />
)

export default ContextMenu
