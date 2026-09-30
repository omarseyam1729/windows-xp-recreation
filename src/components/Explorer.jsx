import { useState } from 'react'
import MenuBar from './MenuBar'

// Building blocks for Explorer-style windows (My Computer, folders, Control
// Panel, ...): menu bar + Standard Buttons + Address bar over a task pane and
// the folder view, laid out with XP Luna's metrics.

export const explorerMenus = ({ onClose } = {}) => [
  {
    label: 'File',
    items: [
      { label: 'Create Shortcut', disabled: true },
      { label: 'Delete', disabled: true },
      { label: 'Rename', disabled: true },
      { label: 'Properties', disabled: true },
      'separator',
      { label: 'Close', onClick: onClose, disabled: !onClose }
    ]
  },
  {
    label: 'Edit',
    items: [
      { label: 'Undo', shortcut: 'Ctrl+Z', disabled: true },
      'separator',
      { label: 'Cut', shortcut: 'Ctrl+X', disabled: true },
      { label: 'Copy', shortcut: 'Ctrl+C', disabled: true },
      { label: 'Paste', shortcut: 'Ctrl+V', disabled: true },
      'separator',
      { label: 'Select All', shortcut: 'Ctrl+A' },
      { label: 'Invert Selection' }
    ]
  },
  {
    label: 'View',
    items: [
      { label: 'Toolbars', submenu: [
        { label: 'Standard Buttons', checked: true },
        { label: 'Address Bar', checked: true },
        { label: 'Links' },
        'separator',
        { label: 'Lock the Toolbars', checked: true }
      ] },
      { label: 'Status Bar' },
      { label: 'Explorer Bar', submenu: [
        { label: 'Search', shortcut: 'Ctrl+E' },
        { label: 'Favorites', shortcut: 'Ctrl+I' },
        { label: 'History', shortcut: 'Ctrl+H' },
        { label: 'Folders' }
      ] },
      'separator',
      { label: 'Thumbnails' },
      { label: 'Tiles', checked: true },
      { label: 'Icons' },
      { label: 'List' },
      { label: 'Details' },
      'separator',
      { label: 'Arrange Icons by', submenu: [
        { label: 'Name' },
        { label: 'Type' },
        { label: 'Total Size' },
        { label: 'Free Space' },
        'separator',
        { label: 'Show in Groups', checked: true }
      ] },
      'separator',
      { label: 'Go To', submenu: [
        { label: 'Back', shortcut: 'Alt+Left Arrow', disabled: true },
        { label: 'Forward', shortcut: 'Alt+Right Arrow', disabled: true },
        { label: 'Up One Level', disabled: true }
      ] },
      { label: 'Refresh' }
    ]
  },
  {
    label: 'Favorites',
    items: [
      { label: 'Add to Favorites...' },
      { label: 'Organize Favorites...' },
      'separator',
      { label: 'Links', icon: '/Closed folder.ico', submenu: [{ label: '(Empty)', disabled: true }] }
    ]
  },
  {
    label: 'Tools',
    items: [
      { label: 'Map Network Drive...' },
      { label: 'Disconnect Network Drive...' },
      { label: 'Synchronize...' },
      'separator',
      { label: 'Folder Options...' }
    ]
  },
  {
    label: 'Help',
    items: [
      { label: 'Help and Support Center' },
      'separator',
      { label: 'Is this copy of Windows legal?' },
      { label: 'About Windows' }
    ]
  }
]

export const ExplorerToolbar = ({ canGoUp = false, onUp }) => (
  <div className="xp-toolbar">
    <button className="xp-toolbar-button" disabled>
      <img src="/icons/back.svg" alt="" draggable={false} />
      <span>Back</span>
      <i className="xp-toolbar-dropdown" />
    </button>
    <button className="xp-toolbar-button" disabled>
      <img src="/icons/forward.svg" alt="" draggable={false} />
      <i className="xp-toolbar-dropdown" />
    </button>
    <button className="xp-toolbar-button" disabled={!canGoUp} onClick={onUp} title="Up">
      <img src="/icons/up.svg" alt="" draggable={false} />
    </button>
    <div className="xp-toolbar-separator" />
    <button className="xp-toolbar-button">
      <img src="/icons/search.svg" alt="" draggable={false} />
      <span>Search</span>
    </button>
    <button className="xp-toolbar-button">
      <img src="/icons/folders.svg" alt="" draggable={false} />
      <span>Folders</span>
    </button>
    <div className="xp-toolbar-separator" />
    <button className="xp-toolbar-button" title="Views">
      <img src="/icons/views.svg" alt="" draggable={false} />
      <i className="xp-toolbar-dropdown" />
    </button>
  </div>
)

export const AddressBar = ({ icon, address }) => (
  <div className="xp-addressbar">
    <span className="xp-addressbar-label">Address</span>
    <div className="xp-combobox">
      {icon && <img src={icon} alt="" draggable={false} />}
      <span className="xp-combobox-text">{address}</span>
      <span className="xp-combobox-arrow" />
    </div>
    <button className="xp-go-button">
      <img src="/icons/go.svg" alt="" draggable={false} />
      Go
    </button>
  </div>
)

// The round "collapse/expand" button on a task pane group header.
const TaskPaneToggle = ({ open, special }) => (
  <svg className="xp-taskpane-toggle" viewBox="0 0 18 18" aria-hidden="true">
    <circle cx="9" cy="9" r="8.5" fill={special ? '#4D7FEF' : '#fff'} stroke={special ? '#8FB3F5' : '#B7C6EC'} />
    <path
      d={open ? 'M6 9.5l3-3 3 3M6 12.5l3-3 3 3' : 'M6 5.5l3 3 3-3M6 8.5l3 3 3-3'}
      fill="none"
      stroke={special ? '#fff' : '#3162C6'}
      strokeWidth="1.4"
      strokeLinecap="square"
    />
  </svg>
)

export const TaskPane = ({ children }) => <div className="xp-taskpane">{children}</div>

export const TaskGroup = ({ title, special = false, children }) => {
  const [open, setOpen] = useState(true)
  return (
    <div className={`xp-taskpane-group${special ? ' xp-taskpane-group--special' : ''}`}>
      <div className="xp-taskpane-header" onClick={() => setOpen(o => !o)}>
        <span>{title}</span>
        <TaskPaneToggle open={open} special={special} />
      </div>
      {open && <div className="xp-taskpane-body">{children}</div>}
    </div>
  )
}

export const TaskLink = ({ icon, children, onClick }) => (
  <div className="xp-taskpane-link" onClick={onClick}>
    {icon && <img src={icon} alt="" draggable={false} />}
    <span>{children}</span>
  </div>
)

export const DetailsGroup = ({ name, type }) => (
  <TaskGroup title="Details">
    <div className="xp-taskpane-details-title">{name}</div>
    <div>{type}</div>
  </TaskGroup>
)

export const ViewGroupHeader = ({ children }) => (
  <div className="xp-view-group-header">{children}</div>
)

// A 48px "Tiles" view item with up to two detail lines.
export const Tile = ({ icon, name, details = [], selected, onSelect, onOpen }) => (
  <div
    className={`xp-view-tile${selected ? ' xp-view-tile--selected' : ''}`}
    onClick={onSelect}
    onDoubleClick={onOpen}
  >
    <img src={icon} alt="" draggable={false} />
    <div>
      <div className="xp-view-tile-name">{name}</div>
      {details.map(detail => (
        <div key={detail} className="xp-view-tile-detail">{detail}</div>
      ))}
    </div>
  </div>
)

// A 32px "Icons" view item.
export const IconItem = ({ icon, name, selected, onSelect, onOpen, onContextMenu, title }) => (
  <div
    className={`xp-view-icon${selected ? ' xp-view-icon--selected' : ''}`}
    onClick={onSelect}
    onDoubleClick={onOpen}
    onContextMenu={onContextMenu}
    title={title}
  >
    <img src={icon} alt="" draggable={false} />
    <span>{name}</span>
  </div>
)

// Keeps track of the one selected item in a simple folder view.
export const useSelection = () => {
  const [selected, setSelected] = useState(null)
  const select = (key) => (e) => {
    e?.stopPropagation?.()
    setSelected(key)
  }
  const clear = () => setSelected(null)
  return { selected, select, clear }
}

const ExplorerShell = ({
  address,
  icon,
  menus,
  onClose,
  canGoUp = false,
  onUp,
  taskPane,
  statusBar,
  onViewClick,
  children
}) => (
  <div className="xp-explorer">
    <div className="xp-rebar">
      <MenuBar menus={menus || explorerMenus({ onClose })} flag />
      <ExplorerToolbar canGoUp={canGoUp} onUp={onUp} />
      <AddressBar icon={icon} address={address} />
    </div>
    <div className="xp-explorer-main">
      {taskPane}
      <div className="xp-explorer-view" onClick={onViewClick}>
        {children}
      </div>
    </div>
    {statusBar}
  </div>
)

export default ExplorerShell
