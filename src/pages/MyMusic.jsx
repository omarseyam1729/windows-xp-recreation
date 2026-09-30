import ExplorerShell, {
  TaskPane,
  TaskGroup,
  TaskLink,
  DetailsGroup,
  Tile,
  useSelection
} from '../components/Explorer'

const tracks = [
  { key: 'album', icon: '/Closed folder.ico', name: 'Album Folder', details: ['File Folder'] },
  { key: 'song1', icon: '/Music Disk.ico', name: 'Song 1.mp3', details: ['MP3 Format Sound', '3.4 MB'] },
  { key: 'song2', icon: '/Music Disk.ico', name: 'Song 2.mp3', details: ['MP3 Format Sound', '4.1 MB'] },
  { key: 'song3', icon: '/Music Disk.ico', name: 'Song 3.mp3', details: ['MP3 Format Sound', '2.8 MB'] }
]

const MyMusic = ({ openWindow, onClose }) => {
  const { selected, select, clear } = useSelection()
  const current = tracks.find(t => t.key === selected)

  const taskPane = (
    <TaskPane>
      <TaskGroup title="Music Tasks">
        <TaskLink icon="/Music Disk.ico">Play all</TaskLink>
        <TaskLink icon="/Folders with Earth.ico">Shop for music online</TaskLink>
      </TaskGroup>
      <TaskGroup title="File and Folder Tasks">
        <TaskLink icon="/New Folder.ico">Make a new folder</TaskLink>
        <TaskLink icon="/Folders with Earth.ico">Publish this folder to the Web</TaskLink>
        <TaskLink icon="/My shared Folders.ico">Share this folder</TaskLink>
      </TaskGroup>
      <TaskGroup title="Other Places">
        <TaskLink icon="/My Documents.ico" onClick={() => openWindow('documents', 'My Documents', 'MyDocuments')}>My Documents</TaskLink>
        <TaskLink icon="/My shared Folders.ico">Shared Music</TaskLink>
        <TaskLink icon="/icons/my-computer.svg" onClick={() => openWindow('computer', 'My Computer', 'MyComputer')}>My Computer</TaskLink>
      </TaskGroup>
      {current
        ? <DetailsGroup name={current.name} type={current.details[0]} />
        : <DetailsGroup name="My Music" type="System Folder" />}
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="My Music"
      icon="/My Music.ico"
      onClose={onClose}
      taskPane={taskPane}
      onViewClick={clear}
    >
      <div className="xp-view-tiles" style={{ paddingTop: 10 }}>
        {tracks.map(track => (
          <Tile
            key={track.key}
            icon={track.icon}
            name={track.name}
            details={track.details}
            selected={selected === track.key}
            onSelect={select(track.key)}
          />
        ))}
      </div>
    </ExplorerShell>
  )
}

export default MyMusic
