
import { useEffect, useState } from 'react'
import socket from './socket'

function App() {
  const [message, setMessage] = useState('')
  const [username, setUsername] = useState('')
  const [messages, setMessages] = useState([])

  useEffect(() => {
    socket.on('receive_message', (data) => {
      setMessages((prevMessages) => [...prevMessages, data])
    })

    return () => {
      socket.off('receive_message')
    }
  }, [])

  const handleSendMessage = () => {
    if (message.trim() !== '' && username.trim() !== '') {
      const data = { username, message }

      socket.emit('send_message', data)
      setMessage('')
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">

      <div className="w-full max-w-2xl bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 overflow-hidden">

        {/* Header */}
        <div className="bg-indigo-600 p-5 text-white">
          <h1 className="text-2xl font-bold text-center">
            Chat Application
          </h1>
          <p className="text-center text-indigo-100 text-sm mt-1">
            Real-time Chat using Socket.IO
          </p>
        </div>

        {/* Input Section */}
        <div className="p-5 border-b border-slate-700 space-y-3">

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-3 rounded-lg bg-slate-800 text-white border border-slate-700 outline-none focus:border-indigo-500"
          />

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter your message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 min-w-0 p-3 rounded-lg bg-slate-800 text-white border border-slate-700 outline-none focus:border-indigo-500"
            />

            <button
              onClick={handleSendMessage}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 rounded-lg font-semibold transition"
            >
              Send
            </button>
          </div>
        </div>

        {/* Messages Section */}
        <div className="p-5">

          <h2 className="text-lg font-semibold text-white mb-4">
            Messages ({messages.length})
          </h2>

          <div className="h-80 overflow-y-auto space-y-3">

            {messages.length === 0 ? (
              <p className="text-center text-slate-500 mt-20">
                No messages yet. Start chatting!
              </p>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={index}
                  className="bg-slate-800 p-3 rounded-xl border border-slate-700"
                >
                  <strong className="text-indigo-400">
                    {msg.username}
                  </strong>

                  <p className="text-slate-200 mt-1 break-words">
                    {msg.message}
                  </p>
                </div>
              ))
            )}

          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-800 p-3 text-center">
          <p className="text-slate-400 text-sm">
            Powered by React & Socket.IO
          </p>
        </div>

      </div>
    </div>
  )
}

export default App
