import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Menu } from './ContextMenu'
import { loadNodes } from '../utils/filesystem'

const SUBMENU_DELAY = 300

// Left column: pinned programs (bold, with a subtitle), then most-used programs.
const pinnedItems = [
  { id: 'internet', title: 'Internet', subtitle: 'Internet Explorer', windowTitle: 'Google - Microsoft Internet Explorer', icon: '/icons/ie.svg', component: 'InternetExplorer' }
]

const frequentItems = [
  { id: 'cmd', title: 'Command Prompt', icon: '/cmd.svg', component: 'CommandPrompt' },
  { id: 'notepad', title: 'Notepad', windowTitle: 'Untitled - Notepad', icon: '/icons/notepad.svg', component: 'Notepad' },
  { id: 'paint', title: 'Paint', windowTitle: 'untitled - Paint', icon: '/icons/paint.svg', component: 'Paint' },
  { id: 'challenge', title: 'Challenge', icon: '/Computer Folder.ico', component: 'Challenge' }
]

// Right column: the system places. The first group is bold, as in XP.
const placeItems = [
  { id: 'documents', title: 'My Documents', icon: '/My Documents.ico', component: 'MyDocuments', bold: true },
  { id: 'recent', title: 'My Recent Documents', icon: '/icons/recent-documents.svg', submenu: 'recent', bold: true },
  { id: 'pictures', title: 'My Pictures', icon: '/My Pictures.ico', component: 'MyPictures', bold: true },
  { id: 'music', title: 'My Music', icon: '/My Music.ico', component: 'MyMusic', bold: true },
  { id: 'computer', title: 'My Computer', icon: '/icons/my-computer.svg', component: 'MyComputer', bold: true },
  'separator',
  { id: 'control', title: 'Control Panel', icon: '/icons/control-panel.svg', component: 'ControlPanel' },
  { id: 'programs', title: 'Set Program Access and Defaults', windowTitle: 'Add or Remove Programs', icon: '/All Programs.ico', component: 'SetProgramAccess' },
  { id: 'printers', title: 'Printers and Faxes', icon: '/Printer Folder.ico', component: 'PrintersAndFaxes' },
  'separator',
  { id: 'help', title: 'Help and Support', windowTitle: 'Help and Support Center', icon: '/icons/help.svg', component: 'HelpAndSupport' },
  { id: 'search', title: 'Search', windowTitle: 'Search Results', icon: '/icons/search.svg', component: 'Search' },
  { id: 'run', title: 'Run...', windowTitle: 'Run', icon: '/icons/run.svg', component: 'Run' }
]

const StartMenu = ({ onClose, openWindow }) => {
  const menuRef = useRef(null)
  const timer = useRef(null)
  // { key: 'programs' | 'recent', anchor }
  const [submenu, setSubmenu] = useState(null)

  // Close on a click anywhere else (the Start button toggles on its own).
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (menuRef.current?.contains(e.target)) return
      if (e.target.closest?.('.xp-start-button, .xp-menu')) return
      onClose()
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown)
      clearTimeout(timer.current)
    }
  }, [onClose])

  const launch = (id, title, component, props) => {
    openWindow(id, title, component, props)
    onClose()
  }

  const allProgramsMenu = [
    { label: 'Set Program Access and Defaults', icon: '/All Programs.ico', onClick: () => launch('programs', 'Add or Remove Programs', 'SetProgramAccess') },
    { label: 'Windows Update', icon: '/Windows Update.ico', onClick: () => launch('internet', 'Google - Microsoft Internet Explorer', 'InternetExplorer') },
    'separator',
    {
      label: 'Accessories',
      icon: '/All Programs.ico',
      submenu: [
        { label: 'Command Prompt', icon: '/cmd.svg', onClick: () => launch('cmd', 'Command Prompt', 'CommandPrompt') },
        { label: 'Notepad', icon: '/icons/notepad.svg', onClick: () => launch('notepad', 'Untitled - Notepad', 'Notepad') },
        { label: 'Paint', icon: '/icons/paint.svg', onClick: () => launch('paint', 'untitled - Paint', 'Paint') },
        { label: 'Windows Explorer', icon: '/Windows Explorer.ico', onClick: () => launch('computer', 'My Computer', 'MyComputer') }
      ]
    },
    {
      label: 'Games',
      icon: '/All Programs.ico',
      submenu: [
        { label: 'Challenge', icon: '/Computer Folder.ico', onClick: () => launch('challenge', 'Challenge', 'Challenge') }
      ]
    },
    { label: 'Startup', icon: '/All Programs.ico', submenu: [{ label: '(Empty)', disabled: true }] },
    { label: 'Internet Explorer', icon: '/icons/ie.svg', onClick: () => launch('internet', 'Google - Microsoft Internet Explorer', 'InternetExplorer') }
  ]

  const recentDocumentsMenu = () => {
    const docs = loadNodes().filter(n => n.type === 'file' && !n.trashed).slice(-15)
    if (docs.length === 0) return [{ label: '(Empty)', disabled: true }]
    return docs.map(node => ({
      label: node.name,
      icon: '/icons/text-file.svg',
      onClick: () => launch(`doc-${node.id}`, `${node.name} - Notepad`, 'Notepad', { fileId: node.id })
    }))
  }

  const showSubmenu = (key, element, type) => {
    clearTimeout(timer.current)
    setSubmenu({ key, anchor: { type, rect: element.getBoundingClientRect() } })
  }

  // Hovering an item opens (or closes) cascades after XP's short delay.
  const handleItemEnter = (e, key, type) => {
    clearTimeout(timer.current)
    if (key) {
      if (submenu?.key === key) return
      const element = e.currentTarget
      timer.current = setTimeout(() => showSubmenu(key, element, type), SUBMENU_DELAY)
    } else if (submenu) {
      timer.current = setTimeout(() => setSubmenu(null), SUBMENU_DELAY)
    }
  }

  const renderItem = (item) => {
    if (item === 'separator') return null
    const isOpen = submenu?.key === item.submenu
    return (
      <div
        key={item.id}
        className={`xp-sm-item${item.bold || item.subtitle ? ' xp-sm-item--bold' : ''}${item.submenu && isOpen ? ' xp-sm-item--open' : ''}`}
        onPointerEnter={(e) => handleItemEnter(e, item.submenu, 'side')}
        onClick={(e) => {
          if (item.submenu) showSubmenu(item.submenu, e.currentTarget, 'side')
          else launch(item.id, item.windowTitle || item.title, item.component)
        }}
      >
        <img className="xp-sm-item-icon" src={item.icon} alt="" draggable={false} />
        <div className="xp-sm-item-text">
          <span className="xp-sm-item-title">{item.title}</span>
          {item.subtitle && <span className="xp-sm-item-subtitle">{item.subtitle}</span>}
        </div>
        {item.submenu && <span className="xp-sm-item-arrow" />}
      </div>
    )
  }

  return (
    <div ref={menuRef} className="xp-start-menu">
      <div className="xp-start-menu-header">
        <div className="xp-start-menu-avatar">
          <img src="/icons/user.svg" alt="" draggable={false} />
        </div>
        <span className="xp-start-menu-username">User</span>
      </div>

      <div className="xp-start-menu-body">
        <div className="xp-start-menu-left">
          {pinnedItems.map(renderItem)}
          <div className="xp-sm-separator" />
          {frequentItems.map(renderItem)}
          <div style={{ flex: 1 }} />
          <div className="xp-sm-separator" />
          <div
            className={`xp-sm-all-programs${submenu?.key === 'programs' ? ' xp-sm-item--open' : ''}`}
            onPointerEnter={(e) => handleItemEnter(e, 'programs', 'side-up')}
            onClick={(e) => showSubmenu('programs', e.currentTarget, 'side-up')}
          >
            All Programs
            <img src="/icons/all-programs.svg" alt="" draggable={false} />
          </div>
        </div>

        <div className="xp-start-menu-right">
          {placeItems.map((item, index) =>
            item === 'separator'
              ? <div key={`sep-${index}`} className="xp-sm-separator" />
              : renderItem(item)
          )}
        </div>
      </div>

      <div className="xp-start-menu-footer">
        <button className="xp-sm-footer-button" onClick={onClose}>
          <img src="/icons/log-off.svg" alt="" draggable={false} />
          Log Off
        </button>
        <button className="xp-sm-footer-button" onClick={onClose}>
          <img src="/icons/turn-off.svg" alt="" draggable={false} />
          Turn Off Computer
        </button>
      </div>

      {submenu && createPortal(
        <Menu
          key={submenu.key}
          items={submenu.key === 'programs' ? allProgramsMenu : recentDocumentsMenu()}
          anchor={submenu.anchor}
          onClose={onClose}
          className="xp-menu--start"
        />,
        document.body
      )}
    </div>
  )
}

export default StartMenu
