import ExplorerShell, {
  TaskPane,
  TaskGroup,
  TaskLink,
  DetailsGroup,
  IconItem,
  useSelection
} from '../components/Explorer'
import { loadNodes } from '../utils/filesystem'

// Shortcuts to the text documents on the (localStorage) file system.
const MyRecentDocuments = ({ openWindow, onClose }) => {
  const { selected, select, clear } = useSelection()
  const docs = loadNodes().filter(n => n.type === 'file' && !n.trashed)
  const current = docs.find(d => d.id === selected)

  const openDoc = (node) =>
    openWindow(`doc-${node.id}`, `${node.name} - Notepad`, 'Notepad', { fileId: node.id })

  const taskPane = (
    <TaskPane>
      <TaskGroup title="File and Folder Tasks">
        <TaskLink icon="/New Folder.ico">Make a new folder</TaskLink>
        <TaskLink icon="/Folders with Earth.ico">Publish this folder to the Web</TaskLink>
      </TaskGroup>
      <TaskGroup title="Other Places">
        <TaskLink icon="/My Documents.ico" onClick={() => openWindow('documents', 'My Documents', 'MyDocuments')}>My Documents</TaskLink>
        <TaskLink icon="/icons/my-computer.svg" onClick={() => openWindow('computer', 'My Computer', 'MyComputer')}>My Computer</TaskLink>
      </TaskGroup>
      {current
        ? <DetailsGroup name={current.name} type="Shortcut" />
        : <DetailsGroup name="Recent" type="File Folder" />}
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="Recent"
      icon="/icons/recent-documents.svg"
      onClose={onClose}
      taskPane={taskPane}
      onViewClick={clear}
    >
      {docs.length === 0 ? (
        <div className="xp-view-empty select-none">This folder is empty.</div>
      ) : (
        <div className="xp-view-icons">
          {docs.map(node => (
            <IconItem
              key={node.id}
              icon="/icons/text-file.svg"
              name={node.name}
              selected={selected === node.id}
              onSelect={select(node.id)}
              onOpen={() => openDoc(node)}
            />
          ))}
        </div>
      )}
    </ExplorerShell>
  )
}

export default MyRecentDocuments
