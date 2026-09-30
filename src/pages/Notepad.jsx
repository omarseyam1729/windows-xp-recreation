import { useState, useEffect, useRef } from 'react'
import MenuBar from '../components/MenuBar'
import { getNode, updateContent } from '../utils/filesystem'

// Notepad's F5 "Time/Date" stamp, e.g. "10:23 PM 9/30/2026".
const timeDateStamp = () => {
  const now = new Date()
  return `${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} ${now.toLocaleDateString('en-US')}`
}

const Notepad = ({ fileId = null, onClose }) => {
  // When opened from a desktop text file, load its saved content.
  const [text, setText] = useState(() =>
    fileId ? getNode(fileId)?.content ?? '' : ''
  )
  const [wordWrap, setWordWrap] = useState(false)
  const editorRef = useRef(null)

  // Persist edits back to the file in localStorage.
  useEffect(() => {
    if (fileId) {
      updateContent(fileId, text)
    }
  }, [text, fileId])

  // Like the real thing, the caret is ready in the edit control on launch.
  useEffect(() => {
    editorRef.current?.focus()
  }, [])

  const handleDownload = () => {
    if (!text.trim()) {
      alert('No text to download')
      return
    }

    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `notepad-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleNew = () => {
    if (text.trim() && !confirm('Are you sure you want to create a new document? Unsaved changes will be lost.')) {
      return
    }
    setText('')
  }

  // Replace the current selection (or insert at the caret).
  const insertText = (value) => {
    const editor = editorRef.current
    if (!editor) return
    const { selectionStart, selectionEnd } = editor
    setText(text.slice(0, selectionStart) + value + text.slice(selectionEnd))
    requestAnimationFrame(() => {
      editor.focus()
      editor.selectionStart = editor.selectionEnd = selectionStart + value.length
    })
  }

  const editCommand = (command) => () => {
    editorRef.current?.focus()
    document.execCommand(command)
  }

  const handlePaste = async () => {
    try {
      insertText(await navigator.clipboard.readText())
    } catch {
      /* clipboard access denied — nothing to paste */
    }
  }

  const handleKeyDown = (e) => {
    // F5 stamps the time/date (and must not reload the page).
    if (e.key === 'F5') {
      e.preventDefault()
      insertText(timeDateStamp())
    }
  }

  const menus = [
    {
      label: 'File',
      items: [
        { label: 'New', shortcut: 'Ctrl+N', onClick: handleNew },
        { label: 'Open...', shortcut: 'Ctrl+O', disabled: true },
        { label: 'Save', shortcut: 'Ctrl+S', onClick: handleDownload },
        { label: 'Save As...', onClick: handleDownload },
        'separator',
        { label: 'Page Setup...', disabled: true },
        { label: 'Print...', shortcut: 'Ctrl+P', disabled: true },
        'separator',
        { label: 'Exit', onClick: onClose }
      ]
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z', onClick: editCommand('undo') },
        'separator',
        { label: 'Cut', shortcut: 'Ctrl+X', onClick: editCommand('cut') },
        { label: 'Copy', shortcut: 'Ctrl+C', onClick: editCommand('copy') },
        { label: 'Paste', shortcut: 'Ctrl+V', onClick: handlePaste },
        { label: 'Delete', shortcut: 'Del', onClick: () => insertText('') },
        'separator',
        { label: 'Find...', shortcut: 'Ctrl+F', disabled: true },
        { label: 'Find Next', shortcut: 'F3', disabled: true },
        { label: 'Replace...', shortcut: 'Ctrl+H', disabled: true },
        { label: 'Go To...', shortcut: 'Ctrl+G', disabled: true },
        'separator',
        { label: 'Select All', shortcut: 'Ctrl+A', onClick: () => editorRef.current?.select() },
        { label: 'Time/Date', shortcut: 'F5', onClick: () => insertText(timeDateStamp()) }
      ]
    },
    {
      label: 'Format',
      items: [
        { label: 'Word Wrap', checked: wordWrap, onClick: () => setWordWrap(wrap => !wrap) },
        { label: 'Font...', disabled: true }
      ]
    },
    {
      label: 'View',
      items: [
        { label: 'Status Bar', disabled: true }
      ]
    },
    {
      label: 'Help',
      items: [
        { label: 'Help Topics', disabled: true },
        'separator',
        { label: 'About Notepad', onClick: () => alert('Microsoft Windows\nVersion 5.1 (Build 2600.xpsp_sp2_rtm.040803-2158 : Service Pack 2)') }
      ]
    }
  ]

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <MenuBar menus={menus} />
      <textarea
        ref={editorRef}
        className={`xp-notepad-edit${wordWrap ? ' xp-notepad-edit--wrap' : ''}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        autoComplete="off"
      />
    </div>
  )
}

export default Notepad
