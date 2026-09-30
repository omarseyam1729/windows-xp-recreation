import { useRef, useState } from 'react'
import { PopupMenu } from './ContextMenu'

// Classic Win32 menu bar (File Edit View ...). A click opens a drop-down; while
// one is open, hovering another title switches to it.
const MenuBar = ({ menus, flag = false }) => {
  const barRef = useRef(null)
  const itemRefs = useRef([])
  const [open, setOpen] = useState(null)

  return (
    <div ref={barRef} className="xp-menubar">
      {menus.map((menu, index) => (
        <div
          key={menu.label}
          ref={el => { itemRefs.current[index] = el }}
          className={`xp-menubar-item${open === index ? ' xp-menubar-item--open' : ''}`}
          onPointerDown={(e) => {
            if (e.button !== 0) return
            e.preventDefault()
            setOpen(current => (current === index ? null : index))
          }}
          onPointerEnter={() => {
            if (open !== null) setOpen(index)
          }}
        >
          {menu.label}
        </div>
      ))}

      {/* Explorer's Windows-logo "throbber" at the right end of the bar */}
      {flag && (
        <div className="xp-menubar-flag">
          <img src="/icons/windows-flag.svg" alt="" width={22} height={22} draggable={false} />
        </div>
      )}

      {open !== null && itemRefs.current[open] && (
        <PopupMenu
          key={open}
          items={menus[open].items}
          anchor={{ type: 'below', rect: itemRefs.current[open].getBoundingClientRect() }}
          onClose={() => setOpen(null)}
          keepOpenWithin={barRef}
        />
      )}
    </div>
  )
}

export default MenuBar
