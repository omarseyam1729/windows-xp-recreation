import ExplorerShell, { TaskPane, TaskGroup, TaskLink } from '../components/Explorer'

const categoryItems = [
  { icon: '/icons/my-computer.svg', name: 'Appearance and Themes' },
  { icon: '/Printer Folder.ico', name: 'Printers and Other Hardware', component: ['printers', 'Printers and Faxes', 'PrintersAndFaxes'] },
  { icon: '/Network Connections.ico', name: 'Network and Internet Connections' },
  { icon: '/icons/user.svg', name: 'User Accounts' },
  { icon: '/Disk storage.ico', name: 'Add or Remove Programs' },
  { icon: '/Entire Network.ico', name: 'Date, Time, Language, and Regional Options' },
  { icon: '/Music Disk.ico', name: 'Sounds, Speech, and Audio Devices' },
  { icon: '/icons/help.svg', name: 'Accessibility Options' },
  { icon: '/Computer Folder.ico', name: 'Performance and Maintenance' },
  { icon: '/Windows Update.ico', name: 'Security Center' }
]

const ControlPanel = ({ openWindow, onClose }) => {
  const taskPane = (
    <TaskPane>
      <TaskGroup title="Control Panel" special>
        <TaskLink icon="/icons/control-panel.svg">Switch to Classic View</TaskLink>
      </TaskGroup>
      <TaskGroup title="See Also">
        <TaskLink icon="/Windows Update.ico" onClick={() => openWindow('internet', 'Google - Microsoft Internet Explorer', 'InternetExplorer')}>Windows Update</TaskLink>
        <TaskLink icon="/icons/help.svg" onClick={() => openWindow('help', 'Help and Support Center', 'HelpAndSupport')}>Help and Support</TaskLink>
      </TaskGroup>
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="Control Panel"
      icon="/icons/control-panel.svg"
      onClose={onClose}
      taskPane={taskPane}
    >
      <div className="xp-cpanel">
        <h2 className="xp-cpanel-title">Pick a category</h2>
        <div className="xp-cpanel-grid">
          {categoryItems.map(item => (
            <div
              key={item.name}
              className="xp-cpanel-category"
              onClick={() => item.component && openWindow(...item.component)}
            >
              <img src={item.icon} alt="" draggable={false} />
              <span>{item.name}</span>
            </div>
          ))}
        </div>
        <img className="xp-cpanel-watermark" src="/icons/control-panel.svg" alt="" draggable={false} />
      </div>
    </ExplorerShell>
  )
}

export default ControlPanel
