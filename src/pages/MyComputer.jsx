import ExplorerShell, {
  TaskPane,
  TaskGroup,
  TaskLink,
  DetailsGroup,
  ViewGroupHeader,
  Tile,
  useSelection
} from '../components/Explorer'

const MyComputer = ({ openWindow, onClose }) => {
  const { selected, select, clear } = useSelection()

  const items = {
    shared: { icon: '/My shared Folders.ico', name: 'Shared Documents', details: ['File Folder'], type: 'File Folder' },
    documents: { icon: '/My Documents.ico', name: "User's Documents", details: ['File Folder'], type: 'File Folder' },
    c: { icon: '/Local Disk (C-).ico', name: 'Local Disk (C:)', details: ['Local Disk', 'Total Size: 50 GB'], type: 'Local Disk' },
    d: { icon: '/Local Disk (D-).ico', name: 'Local Disk (D:)', details: ['Local Disk', 'Total Size: 100 GB'], type: 'Local Disk' },
    a: { icon: '/Floppy Drive.ico', name: '3½ Floppy (A:)', details: ['3½-Inch Floppy Disk'], type: '3½-Inch Floppy Disk' },
    e: { icon: '/CD-ROM.ico', name: 'CD Drive (E:)', details: ['CD Drive'], type: 'CD Drive' },
    f: { icon: '/DVD-ROM.ico', name: 'DVD Drive (F:)', details: ['DVD Drive'], type: 'DVD Drive' }
  }

  const openDocuments = () => openWindow('documents', 'My Documents', 'MyDocuments')

  const tile = (key, onOpen) => (
    <Tile
      key={key}
      {...items[key]}
      selected={selected === key}
      onSelect={select(key)}
      onOpen={onOpen}
    />
  )

  const taskPane = (
    <TaskPane>
      <TaskGroup title="System Tasks">
        <TaskLink icon="/icons/my-computer.svg">View system information</TaskLink>
        <TaskLink icon="/Control Panel Folder.ico">Add or remove programs</TaskLink>
        <TaskLink icon="/icons/control-panel.svg" onClick={() => openWindow('control', 'Control Panel', 'ControlPanel')}>
          Change a setting
        </TaskLink>
      </TaskGroup>
      <TaskGroup title="Other Places">
        <TaskLink icon="/Entire Network.ico">My Network Places</TaskLink>
        <TaskLink icon="/My Documents.ico" onClick={openDocuments}>My Documents</TaskLink>
        <TaskLink icon="/My shared Folders.ico">Shared Documents</TaskLink>
        <TaskLink icon="/icons/control-panel.svg" onClick={() => openWindow('control', 'Control Panel', 'ControlPanel')}>
          Control Panel
        </TaskLink>
      </TaskGroup>
      {selected
        ? <DetailsGroup name={items[selected].name} type={items[selected].type} />
        : <DetailsGroup name="My Computer" type="System Folder" />}
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="My Computer"
      icon="/icons/my-computer.svg"
      onClose={onClose}
      taskPane={taskPane}
      onViewClick={clear}
    >
      <ViewGroupHeader>Files Stored on This Computer</ViewGroupHeader>
      <div className="xp-view-tiles">
        {tile('shared')}
        {tile('documents', openDocuments)}
      </div>

      <ViewGroupHeader>Hard Disk Drives</ViewGroupHeader>
      <div className="xp-view-tiles">
        {tile('c')}
        {tile('d')}
      </div>

      <ViewGroupHeader>Devices with Removable Storage</ViewGroupHeader>
      <div className="xp-view-tiles">
        {tile('a')}
        {tile('e')}
        {tile('f')}
      </div>
    </ExplorerShell>
  )
}

export default MyComputer
