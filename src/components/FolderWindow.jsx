import { useRef, useState } from 'react'
import DesktopIcon from './DesktopIcon'
import ContextMenu from './ContextMenu'
import ExplorerShell, { TaskPane, TaskGroup, TaskLink, DetailsGroup } from './Explorer'
import { nodeIcon } from '../utils/appIcons'
import useLongPress from '../hooks/useLongPress'

// A free-drag canvas scoped to a single folder — conceptually a mini desktop.
// All filesystem state lives in Desktop; this component just renders this
// folder's children and forwards interactions back up through handlers.
const FolderWindow = ({
  folderId,
  nodes,
  onOpenNode,
  onCreateFile,
  onCreateFolder,
  onPositionChange,
  onRename,
  onDelete,
  onDropMove,
  openWindow,
  onClose
}) => {
  const canvasRef = useRef(null)
  const [contextMenu, setContextMenu] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

  const folder = nodes.find((n) => n.id === folderId)
  const parent = folder?.parentId ? nodes.find((n) => n.id === folder.parentId) : null
  const children = nodes.filter((n) => n.parentId === folderId && !n.trashed)
  const selected = children.find((n) => n.id === selectedId)

  const handleContextMenu = (e) => {
    // Icons stop propagation for their own menu, so this only fires on the
    // empty canvas.
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }

  // Touch long-press on the empty canvas = right-click.
  const canvasLongPress = useLongPress(
    (x, y) => setContextMenu({ x, y }),
    { filter: (e) => e.target === e.currentTarget }
  )

  // Create the new item where the user right-clicked (canvas-local coords).
  const createAt = (create) => () => {
    const rect = canvasRef.current?.getBoundingClientRect()
    const position =
      rect && contextMenu
        ? {
            x: Math.max(4, contextMenu.x - rect.left - 38),
            y: Math.max(4, contextMenu.y - rect.top - 18)
          }
        : null
    create(folderId, position)
  }

  const menuItems = [
    {
      label: 'View',
      submenu: [
        { label: 'Thumbnails' },
        { label: 'Tiles' },
        { label: 'Icons', checked: true },
        { label: 'List' },
        { label: 'Details' }
      ]
    },
    {
      label: 'Arrange Icons By',
      submenu: [
        { label: 'Name' },
        { label: 'Size' },
        { label: 'Type' },
        { label: 'Modified' }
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
        { label: 'Folder', icon: '/Closed folder.ico', onClick: createAt(onCreateFolder) },
        'separator',
        { label: 'Text Document', icon: '/icons/text-file.svg', onClick: createAt(onCreateFile) }
      ]
    },
    'separator',
    { label: 'Properties', onClick: () => alert(`Properties for ${folder?.name || 'Folder'}`) }
  ]

  const openParent = () => {
    if (parent) onOpenNode(parent)
  }

  const taskPane = (
    <TaskPane>
      <TaskGroup title="File and Folder Tasks">
        <TaskLink icon="/New Folder.ico" onClick={() => onCreateFolder(folderId)}>Make a new folder</TaskLink>
        <TaskLink icon="/Folders with Earth.ico">Publish this folder to the Web</TaskLink>
        <TaskLink icon="/My shared Folders.ico">Share this folder</TaskLink>
      </TaskGroup>
      <TaskGroup title="Other Places">
        {parent && (
          <TaskLink icon="/Closed folder.ico" onClick={openParent}>{parent.name}</TaskLink>
        )}
        <TaskLink icon="/My Documents.ico" onClick={() => openWindow('documents', 'My Documents', 'MyDocuments')}>My Documents</TaskLink>
        <TaskLink icon="/My shared Folders.ico">Shared Documents</TaskLink>
        <TaskLink icon="/icons/my-computer.svg" onClick={() => openWindow('computer', 'My Computer', 'MyComputer')}>My Computer</TaskLink>
        <TaskLink icon="/Entire Network.ico">My Network Places</TaskLink>
      </TaskGroup>
      {selected
        ? <DetailsGroup name={selected.name} type={selected.type === 'folder' ? 'File Folder' : 'Text Document'} />
        : <DetailsGroup name={folder?.name || 'Folder'} type="File Folder" />}
    </TaskPane>
  )

  return (
    <ExplorerShell
      address={folder?.name || 'Folder'}
      icon="/Closed folder.ico"
      onClose={onClose}
      canGoUp={!!parent}
      onUp={openParent}
      taskPane={taskPane}
    >
      {/* Free-drag canvas */}
      <div
        ref={canvasRef}
        className="absolute inset-0 overflow-hidden"
        onContextMenu={handleContextMenu}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) setSelectedId(null)
          canvasLongPress.onPointerDown(e)
        }}
        onPointerMove={canvasLongPress.onPointerMove}
        onPointerUp={canvasLongPress.onPointerUp}
        onPointerCancel={canvasLongPress.onPointerCancel}
      >
        {children.map((node) => (
          <DesktopIcon
            key={node.id}
            id={node.id}
            icon={nodeIcon(node)}
            label={node.name}
            position={node.position || { x: 24, y: 20 }}
            variant="window"
            isFolder={node.type === 'folder'}
            selected={selectedId === node.id}
            onSelect={setSelectedId}
            containerRef={canvasRef}
            onPositionChange={(x, y) => onPositionChange(node.id, x, y)}
            onClick={() => onOpenNode(node)}
            onRename={onRename}
            onDelete={onDelete}
            onDragEnd={onDropMove}
          />
        ))}

        {children.length === 0 && (
          <div className="xp-view-empty select-none pointer-events-none">
            This folder is empty.
          </div>
        )}

        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            items={menuItems}
            onClose={() => setContextMenu(null)}
          />
        )}
      </div>
    </ExplorerShell>
  )
}

export default FolderWindow
