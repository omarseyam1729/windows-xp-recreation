// Icons for each "app" - shown in title bars, taskbar buttons and menus.
export const APP_ICONS = {
  Notepad: '/icons/notepad.svg',
  Paint: '/icons/paint.svg',
  CommandPrompt: '/cmd.svg',
  InternetExplorer: '/icons/ie.svg',
  MyComputer: '/icons/my-computer.svg',
  MyDocuments: '/My Documents.ico',
  MyRecentDocuments: '/icons/recent-documents.svg',
  MyPictures: '/My Pictures.ico',
  MyMusic: '/My Music.ico',
  ControlPanel: '/icons/control-panel.svg',
  SetProgramAccess: '/All Programs.ico',
  PrintersAndFaxes: '/Printer Folder.ico',
  HelpAndSupport: '/icons/help.svg',
  Search: '/icons/search.svg',
  Run: '/icons/run.svg',
  Challenge: '/Computer Folder.ico',
  Folder: '/Closed folder.ico',
  RecycleBin: '/icons/recycle-bin-empty.svg'
}

export const appIcon = (component) => APP_ICONS[component] || null

// Filesystem nodes (user files and folders).
export const nodeIcon = (node) =>
  node.type === 'folder' ? '/Closed folder.ico' : '/icons/text-file.svg'
