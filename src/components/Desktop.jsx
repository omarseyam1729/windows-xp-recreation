import { useState, useEffect, useRef, useMemo } from 'react'
import DesktopIcon from './DesktopIcon'
import Window from './Window'
import ContextMenu from './ContextMenu'
import Notepad from '../pages/Notepad'
import Paint from '../pages/Paint'
import MyDocuments from '../pages/MyDocuments'
import MyRecentDocuments from '../pages/MyRecentDocuments'
import MyPictures from '../pages/MyPictures'
import MyMusic from '../pages/MyMusic'
import MyComputer from '../pages/MyComputer'
import ControlPanel from '../pages/ControlPanel'
import SetProgramAccess from '../pages/SetProgramAccess'
import PrintersAndFaxes from '../pages/PrintersAndFaxes'
import HelpAndSupport from '../pages/HelpAndSupport'
import Search from '../pages/Search'
import Run from '../pages/Run'
import InternetExplorer from '../pages/InternetExplorer'
import Challenge from '../pages/Challenge'
import CommandPrompt from '../pages/CommandPrompt'
import FolderWindow from './FolderWindow'
import RecycleBinWindow from './RecycleBinWindow'
import {
  loadNodes,
  createFile,
  createFolder,
  updatePosition,
  renameNode,
  deleteNode,
  trashNode,
  restoreNode,
  emptyTrash,
  moveNode
} from '../utils/filesystem'
import { nodeIcon } from '../utils/appIcons'
import { getTaskbarHeight } from '../utils/layout'
import useIsMobile from '../hooks/useIsMobile'
import useLongPress from '../hooks/useLongPress'

// Order of the left-hand desktop icons, top to bottom.
const DESKTOP_ICON_ORDER = ['notepad', 'paint', 'challenge', 'cmd']

// XP's default desktop grid: 75px cells running down the left edge.
const GRID_LEFT = 2
const GRID_TOP = 4
const CELL_WIDTH = 76
const CELL_HEIGHT = 75

// Lay the left-column icons out so they wrap into extra columns instead of
// sliding under the taskbar on shorter viewports, and park the Recycle Bin in
// the bottom-right corner like XP. Recomputed on mount and on every resize.
const computeDefaultIconPositions = (vw, vh) => {
  const usableHeight = vh - getTaskbarHeight() - GRID_TOP
  const perColumn = Math.max(1, Math.floor(usableHeight / CELL_HEIGHT))

  const positions = {}
  DESKTOP_ICON_ORDER.forEach((id, i) => {
    const col = Math.floor(i / perColumn)
    const row = i % perColumn
    positions[id] = { x: GRID_LEFT + col * CELL_WIDTH, y: GRID_TOP + row * CELL_HEIGHT }
  })

  positions.recyclebin = {
    x: Math.max(GRID_LEFT, vw - CELL_WIDTH - GRID_LEFT),
    y: Math.max(GRID_TOP, vh - getTaskbarHeight() - CELL_HEIGHT + 4)
  }

  return positions
}

const getViewport = () => ({
  vw: typeof window !== 'undefined' ? window.innerWidth : 1280,
  vh: typeof window !== 'undefined' ? window.innerHeight : 720
})

// Default (outer) window sizes, clamped to the viewport when opened.
const EXPLORER_SIZE = { width: 700, height: 520 }
const WINDOW_SIZES = {
  Notepad: { width: 560, height: 400 },
  Paint: { width: 900, height: 700 },
  CommandPrompt: { width: 665, height: 370 },
  InternetExplorer: { width: 800, height: 560 },
  Folder: EXPLORER_SIZE,
  RecycleBin: EXPLORER_SIZE,
  MyComputer: EXPLORER_SIZE,
  MyDocuments: EXPLORER_SIZE,
  MyRecentDocuments: EXPLORER_SIZE,
  MyPictures: EXPLORER_SIZE,
  MyMusic: EXPLORER_SIZE,
  PrintersAndFaxes: EXPLORER_SIZE,
  ControlPanel: EXPLORER_SIZE,
  Search: EXPLORER_SIZE,
  HelpAndSupport: { width: 660, height: 480 },
  SetProgramAccess: { width: 560, height: 440 },
  Run: { width: 347, height: 179 },
  Challenge: { width: 760, height: 560 }
}

const getWindowSize = (component) => {
  const size = WINDOW_SIZES[component] || { width: 600, height: 420 }
  const { vw, vh } = getViewport()
  return {
    width: Math.min(size.width, vw - 8),
    height: Math.min(size.height, vh - getTaskbarHeight() - 8)
  }
}

// Things you can type into Start > Run.
const RUN_COMMANDS = {
  notepad: ['notepad', 'Untitled - Notepad', 'Notepad'],
  mspaint: ['paint', 'untitled - Paint', 'Paint'],
  pbrush: ['paint', 'untitled - Paint', 'Paint'],
  cmd: ['cmd', 'Command Prompt', 'CommandPrompt'],
  command: ['cmd', 'Command Prompt', 'CommandPrompt'],
  iexplore: ['internet', 'Google - Microsoft Internet Explorer', 'InternetExplorer'],
  control: ['control', 'Control Panel', 'ControlPanel'],
  explorer: ['computer', 'My Computer', 'MyComputer'],
  winver: ['help', 'Help and Support Center', 'HelpAndSupport']
}

const Desktop = ({
  openWindow,
  openWindows,
  activeWindowId,
  focusWindow,
  deactivateWindows,
  closeWindow,
  minimizeWindow,
  maximizeWindow
}) => {
  const [windowPositions, setWindowPositions] = useState({})
  const [desktopContextMenu, setDesktopContextMenu] = useState(null)
  const [selectedIcon, setSelectedIcon] = useState(null)
  const [iconPositions, setIconPositions] = useState(() => {
    const { vw, vh } = getViewport()
    return computeDefaultIconPositions(vw, vh)
  })
  // Icons the user has manually dragged — these are exempt from layout reflow.
  const movedIcons = useRef(new Set())
  // User-created filesystem nodes (files + folders), persisted in localStorage.
  const [nodes, setNodes] = useState(loadNodes)

  const isMobile = useIsMobile()
  // Touch long-press on empty desktop = right-click (only on the background,
  // not on an icon).
  const desktopLongPress = useLongPress(
    (x, y) => setDesktopContextMenu({ x, y }),
    { filter: (e) => e.target === e.currentTarget }
  )

  // Keep the default icon layout responsive to the viewport size.
  useEffect(() => {
    const applyResponsiveLayout = () => {
      const { vw, vh } = getViewport()
      const defaults = computeDefaultIconPositions(vw, vh)
      setIconPositions(prev => {
        const next = { ...prev }
        Object.keys(defaults).forEach(id => {
          if (!movedIcons.current.has(id)) {
            next[id] = defaults[id]
          }
        })
        return next
      })
    }

    applyResponsiveLayout()
    window.addEventListener('resize', applyResponsiveLayout)
    return () => window.removeEventListener('resize', applyResponsiveLayout)
  }, [])

  // Initialize positions for new windows: cascade them, keeping them on screen.
  useEffect(() => {
    openWindows.forEach(window => {
      if (!windowPositions[window.id]) {
        const windowCount = Object.keys(windowPositions).length
        const { width, height } = getWindowSize(window.component)
        const { vw, vh } = getViewport()
        const cascade = 60 + (windowCount % 8) * 26
        setWindowPositions(prev => ({
          ...prev,
          [window.id]: {
            x: Math.max(0, Math.min(cascade + 40, vw - width)),
            y: Math.max(0, Math.min(cascade - 20, vh - getTaskbarHeight() - height))
          }
        }))
      }
    })
  }, [openWindows])

  // Stacking order: rank each window by its z counter.
  const zIndexById = useMemo(() => {
    const ranks = {}
    ;[...openWindows]
      .sort((a, b) => a.z - b.z)
      .forEach((w, i) => { ranks[w.id] = 10 + i })
    return ranks
  }, [openWindows])

  const handleIconClick = (id, title, component) => {
    openWindow(id, title, component)
  }

  // Clicking an icon gives the desktop focus, so windows draw inactive.
  const selectDesktopIcon = (id) => {
    setSelectedIcon(id)
    deactivateWindows()
  }

  const updateWindowPosition = (id, x, y) => {
    setWindowPositions(prev => ({
      ...prev,
      [id]: { x, y }
    }))
  }

  const updateIconPosition = (id, x, y) => {
    movedIcons.current.add(id)
    setIconPositions(prev => ({
      ...prev,
      [id]: { x, y }
    }))
  }

  // --- Filesystem (files + folders) ------------------------------------------
  const handleNewFile = (parentId = null, position = null) => {
    setNodes(createFile(parentId, position))
  }

  const handleNewFolder = (parentId = null, position = null) => {
    setNodes(createFolder(parentId, position))
  }

  const openFile = (node) => {
    openWindow(`doc-${node.id}`, `${node.name} - Notepad`, 'Notepad', { fileId: node.id })
  }

  const openFolder = (node) => {
    openWindow(`folder-${node.id}`, node.name, 'Folder', { folderId: node.id })
  }

  const openNode = (node) => {
    if (node.type === 'folder') {
      openFolder(node)
    } else {
      openFile(node)
    }
  }

  const handleNodePositionChange = (id, x, y) => {
    setNodes(updatePosition(id, x, y))
  }

  const handleNodeRename = (id, currentName) => {
    const newName = prompt('Enter new name:', currentName)
    if (newName && newName.trim()) {
      setNodes(renameNode(id, newName.trim()))
    }
  }

  // Deleting moves the item to the Recycle Bin (recoverable).
  const handleNodeDelete = (id) => {
    setNodes(trashNode(id))
    // Close any window showing this node (or, for folders, its contents).
    closeWindow(`doc-${id}`)
    closeWindow(`folder-${id}`)
  }

  const handleRestoreNode = (id) => {
    setNodes(restoreNode(id))
  }

  const handlePermanentlyDelete = (id) => {
    if (confirm('Permanently delete this item? This cannot be undone.')) {
      setNodes(deleteNode(id))
    }
  }

  const handleEmptyRecycleBin = () => {
    if (confirm('Permanently delete all items in the Recycle Bin? This cannot be undone.')) {
      setNodes(emptyTrash())
    }
  }

  const handleRecycleBinOpen = () => {
    openWindow('recyclebin', 'Recycle Bin', 'RecycleBin')
  }

  const handleRun = (raw) => {
    const command = raw.trim()
    if (!command) return true
    const key = command.toLowerCase().replace(/\.exe$/, '')
    if (RUN_COMMANDS[key]) {
      openWindow(...RUN_COMMANDS[key])
      return true
    }
    if (/^(https?:\/\/|www\.)/i.test(command)) {
      openWindow('internet', 'Google - Microsoft Internet Explorer', 'InternetExplorer')
      return true
    }
    alert(`Windows cannot find '${command}'. Make sure you typed the name correctly, and then try again. To search for a file, click the Start button, and then click Search.`)
    return false
  }

  // Where a desktop right-click "New" item should be created — under the cursor,
  // offset so the icon centers there, clamped above the taskbar.
  const desktopNewItemPosition = () => {
    if (!desktopContextMenu) return null
    const maxY = window.innerHeight - getTaskbarHeight() - 70
    return {
      x: Math.max(2, desktopContextMenu.x - 38),
      y: Math.max(2, Math.min(desktopContextMenu.y - 18, maxY))
    }
  }

  // On drop, if the icon was released over a folder icon, move it inside.
  const handleNodeDropToMove = (id, clientX, clientY) => {
    const target = document.elementFromPoint(clientX, clientY)
    const folderEl = target?.closest?.('[data-folder-id]')
    const targetFolderId = folderEl?.getAttribute('data-folder-id')
    if (targetFolderId && targetFolderId !== id) {
      setNodes(moveNode(id, targetFolderId))
    }
  }

  const handleDesktopPointerDown = (e) => {
    // A click on the bare desktop clears the selection and focuses the desktop.
    if (e.target === e.currentTarget) {
      setSelectedIcon(null)
      deactivateWindows()
    }
    desktopLongPress.onPointerDown(e)
  }

  const handleDesktopContextMenu = (e) => {
    // Only show context menu if clicking on desktop background, not on icons
    if (e.target === e.currentTarget) {
      e.preventDefault()
      setDesktopContextMenu({
        x: e.clientX,
        y: e.clientY
      })
    }
  }

  const handleIconRename = (id, currentLabel) => {
    const newLabel = prompt('Enter new name:', currentLabel)
    if (newLabel && newLabel.trim()) {
      // In a real app, you'd update the icon label here
      console.log(`Renaming ${id} to ${newLabel}`)
    }
  }

  const handleIconDelete = (id) => {
    if (confirm('Are you sure you want to delete this icon?')) {
      // In a real app, you'd remove the icon here
      console.log(`Deleting icon ${id}`)
    }
  }

  const trashCount = nodes.filter(n => n.trashed).length

  const desktopContextMenuItems = [
    {
      label: 'Arrange Icons By',
      submenu: [
        { label: 'Name', onClick: () => {} },
        { label: 'Size', onClick: () => {} },
        { label: 'Type', onClick: () => {} },
        { label: 'Modified', onClick: () => {} },
        'separator',
        { label: 'Show in Groups', disabled: true },
        { label: 'Auto Arrange', onClick: () => {} },
        { label: 'Align to Grid', checked: true, onClick: () => {} },
        'separator',
        { label: 'Show Desktop Icons', checked: true, onClick: () => {} },
        { label: 'Lock Web Items on Desktop', onClick: () => {} },
        { label: 'Run Desktop Cleanup Wizard', onClick: () => {} }
      ]
    },
    { label: 'Refresh', onClick: () => {} },
    'separator',
    { label: 'Paste', disabled: true },
    { label: 'Paste Shortcut', disabled: true },
    'separator',
    {
      label: 'New',
      submenu: [
        { label: 'Folder', icon: '/Closed folder.ico', onClick: () => handleNewFolder(null, desktopNewItemPosition()) },
        { label: 'Shortcut', icon: '/icons/shortcut.svg', onClick: () => {} },
        'separator',
        { label: 'Bitmap Image', icon: '/icons/paint.svg', onClick: () => {} },
        { label: 'Text Document', icon: '/icons/text-file.svg', onClick: () => handleNewFile(null, desktopNewItemPosition()) },
        { label: 'Wave Sound', icon: '/Music Disk.ico', onClick: () => {} }
      ]
    },
    'separator',
    { label: 'Properties', onClick: () => alert('Desktop Properties') }
  ]

  const renderWindowContent = (window) => {
    const { component, props } = window
    const close = () => closeWindow(window.id)
    switch(component) {
      case 'Notepad':
        return <Notepad fileId={props?.fileId} onClose={close} />
      case 'Folder':
        return (
          <FolderWindow
            folderId={props?.folderId}
            nodes={nodes}
            onOpenNode={openNode}
            onCreateFile={handleNewFile}
            onCreateFolder={handleNewFolder}
            onPositionChange={handleNodePositionChange}
            onRename={handleNodeRename}
            onDelete={handleNodeDelete}
            onDropMove={handleNodeDropToMove}
            openWindow={openWindow}
            onClose={close}
          />
        )
      case 'RecycleBin':
        return (
          <RecycleBinWindow
            items={nodes.filter(n => n.trashed)}
            onRestore={handleRestoreNode}
            onDelete={handlePermanentlyDelete}
            onEmpty={handleEmptyRecycleBin}
            openWindow={openWindow}
            onClose={close}
          />
        )
      case 'CommandPrompt':
        return (
          <CommandPrompt
            nodes={nodes}
            onCreateFolder={handleNewFolder}
            onCreateFile={handleNewFile}
            onDelete={handleNodeDelete}
            onOpen={openNode}
            onClose={() => closeWindow('cmd')}
          />
        )
      case 'Paint':
        return <Paint onClose={close} />
      case 'MyDocuments':
        return <MyDocuments openWindow={openWindow} onClose={close} />
      case 'MyRecentDocuments':
        return <MyRecentDocuments openWindow={openWindow} onClose={close} />
      case 'MyPictures':
        return <MyPictures openWindow={openWindow} onClose={close} />
      case 'MyMusic':
        return <MyMusic openWindow={openWindow} onClose={close} />
      case 'MyComputer':
        return <MyComputer openWindow={openWindow} onClose={close} />
      case 'ControlPanel':
        return <ControlPanel openWindow={openWindow} onClose={close} />
      case 'SetProgramAccess':
        return <SetProgramAccess onClose={close} />
      case 'PrintersAndFaxes':
        return <PrintersAndFaxes openWindow={openWindow} onClose={close} />
      case 'HelpAndSupport':
        return <HelpAndSupport />
      case 'Search':
        return <Search openWindow={openWindow} onClose={close} />
      case 'Run':
        return <Run onRun={handleRun} onClose={close} />
      case 'InternetExplorer':
        return <InternetExplorer onClose={close} />
      case 'Challenge':
        return <Challenge />
      default:
        return null
    }
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden desktop-background xp-desktop-background"
      onContextMenu={handleDesktopContextMenu}
      onPointerDown={handleDesktopPointerDown}
      onPointerMove={desktopLongPress.onPointerMove}
      onPointerUp={desktopLongPress.onPointerUp}
      onPointerCancel={desktopLongPress.onPointerCancel}
    >
      {/* Desktop Icons */}
      <DesktopIcon
        id="notepad"
        icon="/icons/notepad.svg"
        label="Notepad"
        isShortcut
        selected={selectedIcon === 'notepad'}
        focused={activeWindowId === null}
        onSelect={selectDesktopIcon}
        position={iconPositions['notepad'] || { x: GRID_LEFT, y: GRID_TOP }}
        onPositionChange={(x, y) => updateIconPosition('notepad', x, y)}
        onClick={() => handleIconClick('notepad', 'Untitled - Notepad', 'Notepad')}
        onRename={handleIconRename}
        onDelete={handleIconDelete}
      />
      <DesktopIcon
        id="paint"
        icon="/icons/paint.svg"
        label="Paint"
        isShortcut
        selected={selectedIcon === 'paint'}
        focused={activeWindowId === null}
        onSelect={selectDesktopIcon}
        position={iconPositions['paint'] || { x: GRID_LEFT, y: GRID_TOP + CELL_HEIGHT }}
        onPositionChange={(x, y) => updateIconPosition('paint', x, y)}
        onClick={() => handleIconClick('paint', 'untitled - Paint', 'Paint')}
        onRename={handleIconRename}
        onDelete={handleIconDelete}
      />
      <DesktopIcon
        id="challenge"
        icon="/Computer Folder.ico"
        label="Challenge"
        isShortcut
        selected={selectedIcon === 'challenge'}
        focused={activeWindowId === null}
        onSelect={selectDesktopIcon}
        position={iconPositions['challenge'] || { x: GRID_LEFT, y: GRID_TOP + CELL_HEIGHT * 2 }}
        onPositionChange={(x, y) => updateIconPosition('challenge', x, y)}
        onClick={() => handleIconClick('challenge', 'Challenge', 'Challenge')}
        onRename={handleIconRename}
        onDelete={handleIconDelete}
      />
      <DesktopIcon
        id="cmd"
        icon="/cmd.svg"
        label="Command Prompt"
        isShortcut
        selected={selectedIcon === 'cmd'}
        focused={activeWindowId === null}
        onSelect={selectDesktopIcon}
        position={iconPositions['cmd'] || { x: GRID_LEFT, y: GRID_TOP + CELL_HEIGHT * 3 }}
        onPositionChange={(x, y) => updateIconPosition('cmd', x, y)}
        onClick={() => handleIconClick('cmd', 'Command Prompt', 'CommandPrompt')}
        onRename={handleIconRename}
        onDelete={handleIconDelete}
      />
      <DesktopIcon
        id="recyclebin"
        icon={trashCount > 0 ? '/icons/recycle-bin-full.svg' : '/icons/recycle-bin-empty.svg'}
        label="Recycle Bin"
        selected={selectedIcon === 'recyclebin'}
        focused={activeWindowId === null}
        onSelect={selectDesktopIcon}
        position={iconPositions['recyclebin'] || { x: 1200, y: 600 }}
        onPositionChange={(x, y) => updateIconPosition('recyclebin', x, y)}
        onClick={handleRecycleBinOpen}
        onRename={handleIconRename}
        onDelete={handleIconDelete}
        customContextMenu={[
          { label: 'Open', default: true, onClick: handleRecycleBinOpen },
          { label: 'Explore', onClick: handleRecycleBinOpen },
          { label: 'Empty Recycle Bin', disabled: trashCount === 0, onClick: handleEmptyRecycleBin },
          'separator',
          { label: 'Create Shortcut', disabled: true },
          'separator',
          { label: 'Properties', onClick: () => alert('Recycle Bin Properties') }
        ]}
      />

      {/* User-created files and folders that live on the desktop */}
      {nodes.filter(n => n.parentId === null && !n.trashed).map(node => (
        <DesktopIcon
          key={node.id}
          id={node.id}
          icon={nodeIcon(node)}
          label={node.name}
          position={node.position || { x: 130, y: 20 }}
          isFolder={node.type === 'folder'}
          selected={selectedIcon === node.id}
          focused={activeWindowId === null}
          onSelect={selectDesktopIcon}
          onPositionChange={(x, y) => handleNodePositionChange(node.id, x, y)}
          onClick={() => openNode(node)}
          onRename={handleNodeRename}
          onDelete={handleNodeDelete}
          onDragEnd={handleNodeDropToMove}
        />
      ))}

      {/* Windows */}
      {openWindows.map(window => {
        if (window.minimized) return null
        const size = getWindowSize(window.component)
        return (
          <Window
            key={window.id}
            id={window.id}
            title={window.title}
            icon={window.icon}
            zIndex={zIndexById[window.id]}
            isActive={window.id === activeWindowId}
            onFocus={() => focusWindow(window.id)}
            position={windowPositions[window.id] || { x: 100, y: 100 }}
            onClose={() => {
              const { [window.id]: removed, ...rest } = windowPositions
              setWindowPositions(rest)
              closeWindow(window.id)
            }}
            onMinimize={() => {
              minimizeWindow(window.id)
            }}
            onMaximize={() => {
              maximizeWindow(window.id)
            }}
            isMaximized={window.maximized}
            forceFullscreen={isMobile}
            canMaximize={window.component !== 'Challenge'}
            showMinMax={window.component !== 'Run'}
            onPositionChange={updateWindowPosition}
            width={`${size.width}px`}
            height={`${size.height}px`}
          >
            {renderWindowContent(window)}
          </Window>
        )
      })}

      {/* Desktop Context Menu */}
      {desktopContextMenu && (
        <ContextMenu
          x={desktopContextMenu.x}
          y={desktopContextMenu.y}
          items={desktopContextMenuItems}
          onClose={() => setDesktopContextMenu(null)}
        />
      )}
    </div>
  )
}

export default Desktop
