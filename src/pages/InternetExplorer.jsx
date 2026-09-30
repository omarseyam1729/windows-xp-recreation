import MenuBar from '../components/MenuBar'

const ieMenus = (onClose) => [
  {
    label: 'File',
    items: [
      { label: 'New', submenu: [{ label: 'Window', shortcut: 'Ctrl+N' }] },
      { label: 'Open...', shortcut: 'Ctrl+O' },
      { label: 'Save', shortcut: 'Ctrl+S', disabled: true },
      { label: 'Save As...' },
      'separator',
      { label: 'Page Setup...' },
      { label: 'Print...', shortcut: 'Ctrl+P' },
      'separator',
      { label: 'Properties' },
      { label: 'Close', onClick: onClose }
    ]
  },
  {
    label: 'Edit',
    items: [
      { label: 'Cut', shortcut: 'Ctrl+X', disabled: true },
      { label: 'Copy', shortcut: 'Ctrl+C', disabled: true },
      { label: 'Paste', shortcut: 'Ctrl+V', disabled: true },
      'separator',
      { label: 'Select All', shortcut: 'Ctrl+A' },
      'separator',
      { label: 'Find (on This Page)...', shortcut: 'Ctrl+F' }
    ]
  },
  {
    label: 'View',
    items: [
      { label: 'Toolbars', submenu: [
        { label: 'Standard Buttons', checked: true },
        { label: 'Address Bar', checked: true },
        { label: 'Links' }
      ] },
      { label: 'Status Bar', checked: true },
      'separator',
      { label: 'Stop', shortcut: 'Esc' },
      { label: 'Refresh', shortcut: 'F5' },
      'separator',
      { label: 'Source' },
      { label: 'Full Screen', shortcut: 'F11' }
    ]
  },
  {
    label: 'Favorites',
    items: [
      { label: 'Add to Favorites...' },
      { label: 'Organize Favorites...' },
      'separator',
      { label: 'Links', icon: '/Closed folder.ico', submenu: [{ label: '(Empty)', disabled: true }] }
    ]
  },
  {
    label: 'Tools',
    items: [
      { label: 'Mail and News', submenu: [{ label: 'Read Mail' }, { label: 'New Message...' }] },
      { label: 'Pop-up Blocker', submenu: [{ label: 'Turn Off Pop-up Blocker' }] },
      { label: 'Manage Add-ons...' },
      'separator',
      { label: 'Windows Update' },
      'separator',
      { label: 'Internet Options...' }
    ]
  },
  {
    label: 'Help',
    items: [
      { label: 'Contents and Index' },
      { label: 'Tip of the Day' },
      'separator',
      { label: 'About Internet Explorer' }
    ]
  }
]

const InternetExplorer = ({ onClose }) => {
  return (
    <div className="xp-explorer">
      <div className="xp-rebar">
        <MenuBar menus={ieMenus(onClose)} flag />

        {/* Standard Buttons */}
        <div className="xp-toolbar">
          <button className="xp-toolbar-button" disabled>
            <img src="/icons/back.svg" alt="" draggable={false} />
            <span>Back</span>
            <i className="xp-toolbar-dropdown" />
          </button>
          <button className="xp-toolbar-button" disabled>
            <img src="/icons/forward.svg" alt="" draggable={false} />
            <i className="xp-toolbar-dropdown" />
          </button>
          <button className="xp-toolbar-button" title="Stop">
            <img src="/icons/stop.svg" alt="" draggable={false} />
          </button>
          <button className="xp-toolbar-button" title="Refresh">
            <img src="/icons/refresh.svg" alt="" draggable={false} />
          </button>
          <button className="xp-toolbar-button" title="Home">
            <img src="/icons/home.svg" alt="" draggable={false} />
          </button>
          <div className="xp-toolbar-separator" />
          <button className="xp-toolbar-button">
            <img src="/icons/search.svg" alt="" draggable={false} />
            <span>Search</span>
          </button>
          <button className="xp-toolbar-button">
            <img src="/icons/favorites.svg" alt="" draggable={false} />
            <span>Favorites</span>
          </button>
          <div className="xp-toolbar-separator" />
          <button className="xp-toolbar-button" title="Print">
            <img src="/icons/printer.svg" alt="" draggable={false} />
          </button>
        </div>

        <div className="xp-addressbar">
          <span className="xp-addressbar-label">Address</span>
          <div className="xp-combobox">
            <img src="/icons/ie.svg" alt="" draggable={false} />
            <input
              type="text"
              className="xp-combobox-text"
              defaultValue="http://www.google.com/"
              readOnly
            />
            <span className="xp-combobox-arrow" />
          </div>
          <button className="xp-go-button">
            <img src="/icons/go.svg" alt="" draggable={false} />
            Go
          </button>
          <span className="xp-addressbar-links">Links <b>»</b></span>
        </div>
      </div>

      {/* Google Page Content */}
      <div className="ie-content">
        <div className="google-page">
          <div className="google-container">
            <div className="google-logo">
              <span className="google-g">G</span>
              <span className="google-o1">o</span>
              <span className="google-o2">o</span>
              <span className="google-g2">g</span>
              <span className="google-l">l</span>
              <span className="google-e">e</span>
            </div>

            <div className="google-search-box">
              <input
                type="text"
                className="google-search-input"
                defaultValue=""
                placeholder="Search Google or type a URL"
              />
              <div className="google-search-buttons">
                <button className="google-btn">Google Search</button>
                <button className="google-btn">I'm Feeling Lucky</button>
              </div>
            </div>

            <div className="google-links">
              <a href="#" className="google-link">Gmail</a>
              <a href="#" className="google-link">Images</a>
              <a href="#" className="google-link">Maps</a>
              <a href="#" className="google-link">YouTube</a>
              <a href="#" className="google-link">News</a>
              <a href="#" className="google-link">Shopping</a>
            </div>
          </div>

          <div className="google-footer">
            <div className="google-footer-left">
              <a href="#">About</a>
              <a href="#">Advertising</a>
              <a href="#">Business</a>
              <a href="#">How Search works</a>
            </div>
            <div className="google-footer-right">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Settings</a>
            </div>
          </div>
        </div>
      </div>

      {/* IE Status Bar */}
      <div className="xp-statusbar">
        <div className="xp-statusbar-field">
          <img src="/icons/ie.svg" alt="" width={16} height={16} draggable={false} />
          Done
        </div>
        <div className="xp-statusbar-field" style={{ width: 22 }} />
        <div className="xp-statusbar-field" style={{ width: 22 }} />
        <div className="xp-statusbar-field" style={{ width: 150 }}>
          <img src="/Entire Network.ico" alt="" width={16} height={16} draggable={false} />
          Internet
        </div>
      </div>
    </div>
  )
}

export default InternetExplorer
