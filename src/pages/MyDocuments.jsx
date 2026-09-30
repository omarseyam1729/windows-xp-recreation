import ExplorerShell, {
  TaskPane,
  TaskGroup,
  TaskLink,
  DetailsGroup,
  Tile,
  useSelection
} from '../components/Explorer'

const MyDocuments = ({ openWindow, onClose }) => {
  const { selected, select, clear } = useSelection()

  const items = [
    { key: 'music', icon: '/My Music.ico', name: 'My Music', details: ['File Folder'], open: () => openWindow('music', 'My Music', 'MyMusic') },
    { key: 'pictures', icon: '/My Pictures.ico', name: 'My Pictures', details: ['File Folder'], open: () => openWindow('pictures', 'My Pictures', 'MyPictures') },
    { key: 'videos', icon: '/My Videos.ico', name: 'My Videos', details: ['File Folder'] },
    { key: 'file', icon: '/icons/text-file.svg', name: 'My File.txt', details: ['Text Document', '1 KB'] },
    { key: 'document', icon: '/icons/text-file.svg', name: 'Document.docx', details: ['Microsoft Word Document', '24 KB'] },
    { key: 'notes', icon: '/icons/text-file.svg', name: 'Notes.txt', details: ['Text Document', '2 KB'] }
  ]
  const current = items.find(item => item.key === selected)

  const taskPane = (
    <TaskPane>
      <TaskGroup title="File and Folder Tasks">
        <TaskLink icon="/New Folder.ico">Make a new folder</TaskLink>
        <TaskLink icon="/Folders with Earth.ico">Publish this folder to the Web</TaskLink>
        <TaskLink icon="/My shared Folders.ico">Share this folder</TaskLink>
      </TaskGroup>
      <TaskGroup title="Other Places">
        <TaskLink icon="/My shared Folders.ico">Shared Documents</TaskLink>
        <TaskLink icon="/icons/my-computer.svg" onClick={() => openWindow('computer', 'My Computer', 'MyComputer')}>My Computer</TaskLink>
        <TaskLink icon="/Entire Network.ico">My Network Places</TaskLink>
      </TaskGroup>
      {current
        ? <DetailsGroup name={current.name} type={current.details[0]} />
        : <DetailsGroup name="My Documents" type="System Folder" />}
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="My Documents"
      icon="/My Documents.ico"
      onClose={onClose}
      taskPane={taskPane}
      onViewClick={clear}
    >
      <div className="xp-view-tiles" style={{ paddingTop: 10 }}>
        {items.map(item => (
          <Tile
            key={item.key}
            icon={item.icon}
            name={item.name}
            details={item.details}
            selected={selected === item.key}
            onSelect={select(item.key)}
            onOpen={item.open}
          />
        ))}
      </div>
    </ExplorerShell>
  )
}

export default MyDocuments
