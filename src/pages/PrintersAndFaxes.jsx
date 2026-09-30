import ExplorerShell, {
  TaskPane,
  TaskGroup,
  TaskLink,
  DetailsGroup,
  Tile,
  useSelection
} from '../components/Explorer'

const devices = [
  { key: 'hp', icon: '/icons/printer.svg', name: 'HP LaserJet Printer', details: ['0', 'Ready'] },
  { key: 'canon', icon: '/icons/printer.svg', name: 'Canon Inkjet Printer', details: ['0', 'Ready'] },
  { key: 'fax', icon: '/icons/printer.svg', name: 'Fax', details: ['0', 'Ready'] }
]

const PrintersAndFaxes = ({ openWindow, onClose }) => {
  const { selected, select, clear } = useSelection()
  const current = devices.find(d => d.key === selected)

  const taskPane = (
    <TaskPane>
      <TaskGroup title="Printer Tasks">
        <TaskLink icon="/icons/printer.svg">Add a printer</TaskLink>
        <TaskLink icon="/icons/printer.svg">Set up faxing</TaskLink>
      </TaskGroup>
      <TaskGroup title="See Also">
        <TaskLink icon="/icons/help.svg">Troubleshoot printing</TaskLink>
        <TaskLink icon="/icons/help.svg">Get help with printing</TaskLink>
      </TaskGroup>
      <TaskGroup title="Other Places">
        <TaskLink icon="/icons/control-panel.svg" onClick={() => openWindow('control', 'Control Panel', 'ControlPanel')}>Control Panel</TaskLink>
        <TaskLink icon="/camera.ico">Scanners and Cameras</TaskLink>
        <TaskLink icon="/My Documents.ico" onClick={() => openWindow('documents', 'My Documents', 'MyDocuments')}>My Documents</TaskLink>
        <TaskLink icon="/My Pictures.ico" onClick={() => openWindow('pictures', 'My Pictures', 'MyPictures')}>My Pictures</TaskLink>
        <TaskLink icon="/icons/my-computer.svg" onClick={() => openWindow('computer', 'My Computer', 'MyComputer')}>My Computer</TaskLink>
      </TaskGroup>
      {current
        ? <DetailsGroup name={current.name} type="Printer" />
        : <DetailsGroup name="Printers and Faxes" type="System Folder" />}
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="Printers and Faxes"
      icon="/Printer Folder.ico"
      onClose={onClose}
      taskPane={taskPane}
      onViewClick={clear}
    >
      <div className="xp-view-tiles" style={{ paddingTop: 10 }}>
        {devices.map(device => (
          <Tile
            key={device.key}
            icon={device.icon}
            name={device.name}
            details={device.details}
            selected={selected === device.key}
            onSelect={select(device.key)}
          />
        ))}
      </div>
    </ExplorerShell>
  )
}

export default PrintersAndFaxes
