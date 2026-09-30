import { useState } from 'react'
import ContextMenu from './ContextMenu'
import ExplorerShell, { TaskPane, TaskGroup, TaskLink, DetailsGroup, IconItem } from './Explorer'
import { nodeIcon } from '../utils/appIcons'

// Lists items currently in the Recycle Bin (trashed nodes). Unlike folders,
// items here are auto-arranged and not draggable — you can only Restore them or
// delete them for good.
const RecycleBinWindow = ({ items, onRestore, onDelete, onEmpty, openWindow, onClose }) => {
  const [contextMenu, setContextMenu] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const selected = items.find(n => n.id === selectedId)

  const openItemMenu = (e, node) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedId(node.id)
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { label: 'Restore', default: true, onClick: () => onRestore(node.id) },
        'separator',
        { label: 'Cut', disabled: true },
        'separator',
        { label: 'Delete', onClick: () => onDelete(node.id) },
        'separator',
        { label: 'Properties', onClick: () => alert(`Properties for ${node.name}`) }
      ]
    })
  }

  const taskPane = (
    <TaskPane>
      <TaskGroup title="Recycle Bin Tasks">
        <TaskLink icon="/icons/recycle-bin-empty.svg" onClick={items.length ? onEmpty : undefined}>Empty the Recycle Bin</TaskLink>
        {selected
          ? <TaskLink icon="/Move Documents.ico" onClick={() => onRestore(selected.id)}>Restore this item</TaskLink>
          : <TaskLink icon="/Move Documents.ico" onClick={() => items.forEach(n => onRestore(n.id))}>Restore all items</TaskLink>}
      </TaskGroup>
      <TaskGroup title="Other Places">
        <TaskLink icon="/My Documents.ico" onClick={() => openWindow('documents', 'My Documents', 'MyDocuments')}>My Documents</TaskLink>
        <TaskLink icon="/icons/my-computer.svg" onClick={() => openWindow('computer', 'My Computer', 'MyComputer')}>My Computer</TaskLink>
        <TaskLink icon="/Entire Network.ico">My Network Places</TaskLink>
      </TaskGroup>
      {selected
        ? <DetailsGroup name={selected.name} type={selected.type === 'folder' ? 'File Folder' : 'Text Document'} />
        : <DetailsGroup name="Recycle Bin" type="System Folder" />}
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="Recycle Bin"
      icon={items.length ? '/icons/recycle-bin-full.svg' : '/icons/recycle-bin-empty.svg'}
      onClose={onClose}
      taskPane={taskPane}
      onViewClick={() => setSelectedId(null)}
    >
      {items.length === 0 ? (
        <div className="xp-view-empty select-none">The Recycle Bin is empty.</div>
      ) : (
        <div className="xp-view-icons">
          {items.map((node) => (
            <IconItem
              key={node.id}
              icon={nodeIcon(node)}
              name={node.name}
              selected={selectedId === node.id}
              onSelect={(e) => {
                e.stopPropagation()
                setSelectedId(node.id)
              }}
              onOpen={() => onRestore(node.id)}
              onContextMenu={(e) => openItemMenu(e, node)}
              title="Right-click to restore or delete"
            />
          ))}
        </div>
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={() => setContextMenu(null)}
        />
      )}
    </ExplorerShell>
  )
}

export default RecycleBinWindow
