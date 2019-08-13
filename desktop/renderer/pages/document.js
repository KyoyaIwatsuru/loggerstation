import { useState, useEffect } from 'react'
import axios from 'axios'

const Document = () => {
  const [docs, setDocs] = useState({})

  useEffect(async () => {
    const res = await axios.get('http://localhost:8765/')
    const d = {}
    for (const [key, value] of Object.entries(res.data.docs)) {
      d[key] = {
        request: value.request,
        web_socket: value.web_socket,
        description: value.description,
      }
    }
    setDocs(d)

    return () => {}
  }, [])

  const request = async (url) => {
    const res = await axios.get(url)
    console.log(JSON.stringify(res.data))
  }

  const websocket = (url) => {
    let ws = new WebSocket(url)
    ws.onmessage = (e) => {
      console.log(e.data)
    }
  }

  return (
    <div>
      <h1>Document</h1>
      <ul>
        <li>
          <span
            className="doc-link"
            onClick={() => {
              request('http://localhost:8765/recording/start')
            }}
          >
            http://localhost:8765/recording/start
          </span>
        </li>
        <li>
          <span
            className="doc-link"
            onClick={() => {
              request('http://localhost:8765/recording/stop')
            }}
          >
            http://localhost:8765/recording/stop
          </span>
        </li>
        <li>
          <span
            className="doc-link"
            onClick={() => {
              request('http://localhost:8765/recording/capture')
            }}
          >
            http://localhost:8765/recording/capture
          </span>
        </li>
        <li>
          <span
            className="doc-link"
            onClick={() => {
              request('http://localhost:8765/recording/artifact?label=1')
            }}
          >
            http://localhost:8765/recording/artifact?label=1
          </span>
        </li>
        <li>
          <span
            className="doc-link"
            onClick={() => {
              request('http://localhost:8765/recording/status')
            }}
          >
            http://localhost:8765/recording/status
          </span>
        </li>
      </ul>
      {Object.keys(docs).map((docKey) => (
        <div key={docKey}>
          <h2>{docKey}</h2>
          <p>{docs[docKey].description}</p>
          <ul>
            {docs[docKey].request.map((url) => (
              <li key={url}>
                <span
                  class="doc-link"
                  onClick={() => {
                    request(url)
                  }}
                >
                  {url}
                </span>
              </li>
            ))}
            {docs[docKey].web_socket.map((url) => (
              <li key={url}>
                <span
                  class="doc-link"
                  onClick={() => {
                    websocket(url)
                  }}
                >
                  {url}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default Document
