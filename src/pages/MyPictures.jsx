import ExplorerShell, {
  TaskPane,
  TaskGroup,
  TaskLink,
  DetailsGroup,
  useSelection
} from '../components/Explorer'

const pictures = [
  { key: 'bliss', name: 'Bliss.jpg', src: '/bliss.jpg' },
  { key: 'photo1', name: 'Photo 1.jpg' },
  { key: 'photo2', name: 'Photo 2.png' },
  { key: 'photo3', name: 'Photo 3.jpg' }
]

const MyPictures = ({ openWindow, onClose }) => {
  const { selected, select, clear } = useSelection()
  const current = pictures.find(p => p.key === selected)

  const taskPane = (
    <TaskPane>
      <TaskGroup title="Picture Tasks">
        <TaskLink icon="/camera.ico">Get pictures from camera or scanner</TaskLink>
        <TaskLink icon="/My Pictures.ico">View as a slide show</TaskLink>
        <TaskLink icon="/Folders with Earth.ico">Order prints online</TaskLink>
        <TaskLink icon="/icons/printer.svg">Print pictures</TaskLink>
      </TaskGroup>
      <TaskGroup title="File and Folder Tasks">
        <TaskLink icon="/New Folder.ico">Make a new folder</TaskLink>
        <TaskLink icon="/Folders with Earth.ico">Publish this folder to the Web</TaskLink>
        <TaskLink icon="/My shared Folders.ico">Share this folder</TaskLink>
      </TaskGroup>
      <TaskGroup title="Other Places">
        <TaskLink icon="/My Documents.ico" onClick={() => openWindow('documents', 'My Documents', 'MyDocuments')}>My Documents</TaskLink>
        <TaskLink icon="/My shared Folders.ico">Shared Pictures</TaskLink>
        <TaskLink icon="/icons/my-computer.svg" onClick={() => openWindow('computer', 'My Computer', 'MyComputer')}>My Computer</TaskLink>
      </TaskGroup>
      {current
        ? <DetailsGroup name={current.name} type="JPEG Image" />
        : <DetailsGroup name="My Pictures" type="System Folder" />}
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="My Pictures"
      icon="/My Pictures.ico"
      onClose={onClose}
      taskPane={taskPane}
      onViewClick={clear}
    >
      {/* Thumbnails view */}
      <div className="xp-view-thumbs">
        {pictures.map(picture => (
          <div
            key={picture.key}
            className={`xp-view-thumb${selected === picture.key ? ' xp-view-thumb--selected' : ''}`}
            onClick={select(picture.key)}
          >
            <div className="xp-view-thumb-frame">
              {picture.src
                ? <img src={picture.src} alt="" draggable={false} />
                : <img src="/camera.ico" alt="" width={48} height={48} draggable={false} />}
            </div>
            <span>{picture.name}</span>
          </div>
        ))}
      </div>
    </ExplorerShell>
  )
}

export default MyPictures
