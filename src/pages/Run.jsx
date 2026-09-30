import { useState, useEffect, useRef } from 'react'

// Start > Run... — type e.g. "notepad", "mspaint", "cmd" or "control".
const Run = ({ onRun, onClose }) => {
  const [command, setCommand] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onRun(command)) onClose()
  }

  return (
    <form className="xp-dialog" onSubmit={handleSubmit}>
      <div className="flex" style={{ gap: 13, paddingLeft: 1 }}>
        <img src="/icons/run.svg" alt="" width={32} height={32} draggable={false} />
        <p style={{ margin: '2px 0 0', lineHeight: '13px' }}>
          Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.
        </p>
      </div>

      <div className="flex items-center" style={{ marginTop: 17 }}>
        <label htmlFor="run-command" style={{ width: 45, flexShrink: 0 }}>Open:</label>
        <div className="xp-combobox" style={{ height: 21 }}>
          <input
            id="run-command"
            ref={inputRef}
            className="xp-combobox-text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
          <span className="xp-combobox-arrow" />
        </div>
      </div>

      <div className="flex justify-end" style={{ gap: 6, marginTop: 'auto' }}>
        <button type="submit" className="xp-button xp-button--default">OK</button>
        <button type="button" className="xp-button" onClick={onClose}>Cancel</button>
        <button type="button" className="xp-button">Browse...</button>
      </div>
    </form>
  )
}

export default Run
