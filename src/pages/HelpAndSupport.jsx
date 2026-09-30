const helpTopics = [
  { icon: '/Windows Update.ico', label: "What's new in Windows XP" },
  { icon: '/Music Disk.ico', label: 'Music, video, games, and photos' },
  { icon: '/icons/my-computer.svg', label: 'Windows basics' },
  { icon: '/Entire Network.ico', label: 'Networking and the Web' },
  { icon: '/Network Connections.ico', label: 'Working remotely' },
  { icon: '/icons/control-panel.svg', label: 'Security and Administration' },
  { icon: '/Folder Options.ico', label: 'Customizing your computer' },
  { icon: '/icons/printer.svg', label: 'Printing and faxing' },
  { icon: '/Local Disk (C-).ico', label: 'Performance and maintenance' },
  { icon: '/Disk storage.ico', label: 'Hardware' },
  { icon: '/icons/help.svg', label: 'Fixing a problem' }
]

const assistance = [
  { icon: '/Remote Control.ico', label: 'Invite a friend to connect to your computer with Remote Assistance' },
  { icon: '/icons/help.svg', label: 'Get support, or find information in Windows XP newsgroups' }
]

const tasks = [
  { icon: '/Windows Update.ico', label: 'Keep your computer up-to-date with Windows Update' },
  { icon: '/Disk storage.ico', label: 'Find compatible hardware and software for Windows XP' },
  { icon: '/Folder Options.ico', label: 'Undo changes to your computer with System Restore' },
  { icon: '/icons/my-computer.svg', label: 'Use Tools to view your computer information and diagnose problems' }
]

const HelpLinks = ({ items }) => (
  <ul className="xp-help-links">
    {items.map(item => (
      <li key={item.label}>
        <img src={item.icon} alt="" draggable={false} />
        <span>{item.label}</span>
      </li>
    ))}
  </ul>
)

// Help and Support Center's home page.
const HelpAndSupport = () => {
  return (
    <div className="xp-help">
      <div className="xp-help-banner">
        <img src="/icons/help.svg" alt="" width={36} height={36} draggable={false} />
        <div>
          <div className="xp-help-banner-title">Help and Support Center</div>
          <div className="xp-help-banner-subtitle">Windows XP Professional</div>
        </div>
        <img className="xp-help-banner-flag" src="/icons/windows-flag.svg" alt="" draggable={false} />
      </div>

      <div className="xp-help-search">
        <span>Search</span>
        <input className="xp-input" type="text" aria-label="Search Help" />
        <img src="/icons/go.svg" alt="Start searching" width={18} height={18} draggable={false} />
      </div>

      <div className="xp-help-body">
        <div className="xp-help-column">
          <h3>Pick a Help topic</h3>
          <HelpLinks items={helpTopics} />
        </div>
        <div className="xp-help-column">
          <h3>Ask for assistance</h3>
          <HelpLinks items={assistance} />
          <h3>Pick a task</h3>
          <HelpLinks items={tasks} />
          <h3>Did you know?</h3>
          <p className="xp-help-tip">
            You can press F5 in Notepad to stamp the current time and date into your document.
          </p>
        </div>
      </div>
    </div>
  )
}

export default HelpAndSupport
