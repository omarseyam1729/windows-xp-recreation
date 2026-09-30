import ExplorerShell, { TaskPane, TaskGroup, TaskLink } from '../components/Explorer'

// Search Results with the Search Companion in the left pane.
const Search = ({ openWindow, onClose }) => {
  const taskPane = (
    <TaskPane>
      <TaskGroup title="Search Companion" special>
        <div style={{ marginBottom: 8 }}>What do you want to search for?</div>
        <TaskLink icon="/icons/go.svg" onClick={() => openWindow('pictures', 'My Pictures', 'MyPictures')}>Pictures, music, or video</TaskLink>
        <TaskLink icon="/icons/go.svg" onClick={() => openWindow('documents', 'My Documents', 'MyDocuments')}>Documents (word processing, spreadsheet, etc.)</TaskLink>
        <TaskLink icon="/icons/go.svg">All files and folders</TaskLink>
        <TaskLink icon="/icons/go.svg">Computers or people</TaskLink>
        <TaskLink icon="/icons/go.svg" onClick={() => openWindow('help', 'Help and Support Center', 'HelpAndSupport')}>Information in Help and Support Center</TaskLink>
      </TaskGroup>
      <TaskGroup title="You may also want to...">
        <TaskLink icon="/icons/go.svg" onClick={() => openWindow('internet', 'Google - Microsoft Internet Explorer', 'InternetExplorer')}>Search the Internet</TaskLink>
        <TaskLink icon="/icons/go.svg">Change preferences</TaskLink>
      </TaskGroup>
    </TaskPane>
  )

  return (
    <ExplorerShell
      address="Search Results"
      icon="/icons/search.svg"
      onClose={onClose}
      taskPane={taskPane}
    >
      <div className="xp-view-empty">
        To start your search, follow the instructions in the left pane.
      </div>
    </ExplorerShell>
  )
}

export default Search
