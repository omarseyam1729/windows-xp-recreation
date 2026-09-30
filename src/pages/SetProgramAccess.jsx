import { useState } from 'react'

const sections = [
  { icon: '/Disk storage.ico', label: 'Change or Remove Programs' },
  { icon: '/CD-ROM.ico', label: 'Add New Programs' },
  { icon: '/icons/my-computer.svg', label: 'Add/Remove Windows Components' },
  { icon: '/All Programs.ico', label: 'Set Program Access and Defaults', selected: true }
]

const configurations = [
  {
    id: 'microsoft',
    label: 'Microsoft Windows',
    description: 'Uses Microsoft Windows programs as the defaults: Internet Explorer, Outlook Express, Windows Media Player and Windows Messenger.'
  },
  {
    id: 'non-microsoft',
    label: 'Non-Microsoft',
    description: 'Uses your currently installed programs as the defaults, and removes access to Microsoft Windows programs where alternatives exist.'
  },
  {
    id: 'custom',
    label: 'Custom',
    description: 'Lets you choose a default program for each activity, and whether to allow access to it.'
  }
]

// Add or Remove Programs, opened on "Set Program Access and Defaults".
const SetProgramAccess = ({ onClose }) => {
  const [config, setConfig] = useState('microsoft')

  return (
    <div className="xp-arp">
      <div className="xp-arp-sidebar">
        {sections.map(section => (
          <div
            key={section.label}
            className={`xp-arp-section${section.selected ? ' xp-arp-section--selected' : ''}`}
          >
            <img src={section.icon} alt="" draggable={false} />
            <span>{section.label}</span>
          </div>
        ))}
      </div>

      <div className="xp-arp-main">
        <div className="xp-arp-list">
          <p className="xp-arp-intro">
            A program configuration specifies default programs for certain activities, such as Web
            browsing or sending e-mail, and which programs are accessible from the Start menu,
            desktop, and other locations.
          </p>
          <div className="xp-arp-heading">Choose a configuration:</div>
          {configurations.map(item => (
            <label
              key={item.id}
              className={`xp-arp-config${config === item.id ? ' xp-arp-config--selected' : ''}`}
            >
              <input
                type="radio"
                className="xp-radio"
                name="program-configuration"
                checked={config === item.id}
                onChange={() => setConfig(item.id)}
              />
              <span>
                <b>{item.label}</b>
                <span className="xp-arp-description">{item.description}</span>
              </span>
            </label>
          ))}
        </div>

        <div className="flex justify-end" style={{ gap: 6, padding: '10px 0 0' }}>
          <button className="xp-button xp-button--default" onClick={onClose}>OK</button>
          <button className="xp-button" onClick={onClose}>Cancel</button>
          <button className="xp-button">Help</button>
        </div>
      </div>
    </div>
  )
}

export default SetProgramAccess
