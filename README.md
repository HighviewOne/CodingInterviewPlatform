# Collaborative Coding Interview Platform

A real-time collaborative coding platform for conducting technical interviews with multiple participants.

![A Python session in the editor, with its output below](docs/screenshot.png)

## Features

- 🔗 **Shareable Session Links** - Create unique sessions and share with candidates
- ⚡ **Real-time Collaboration** - Multiple users can edit code simultaneously
- 🎨 **Syntax Highlighting** - Support for JavaScript and Python with Monaco Editor
- 🚀 **Code Execution** - JavaScript and Python run in the browser, not on the server
- 🔄 **Live Updates** - Changes sync instantly across all connected clients

## Tech Stack

- **Frontend**: React + Vite, Monaco Editor, Pyodide
- **Backend**: Express.js, WebSockets (ws)
- **Real-time**: WebSocket for bidirectional communication
- **Code Execution**: JavaScript (`eval`), Python (Pyodide/WASM, loaded from a CDN)

## Prerequisites

- Node.js 20+ and npm
- An internet connection (the Monaco editor and Pyodide load from a CDN)

## Installation

### Clone the repository

```bash
git clone https://github.com/HighviewOne/CodingInterviewPlatform.git
cd CodingInterviewPlatform
```

### Install dependencies

```bash
npm run setup
```

This installs the root, `backend/` and `frontend/` packages.

## Running the Application

### Development Mode

Run both frontend and backend concurrently:

```bash
npm run dev
```

Open http://localhost:5173. The backend runs on port 3001, and the dev server passes `/api` and `/ws` on to it.

### Production Mode

```bash
npm run build
npm start
```

Open http://localhost:3001. The backend serves the built frontend from the same port.

## Testing

### Run Integration Tests

```bash
npm test
```

Port 3001 must be free, so stop `npm run dev` first.

The tests cover:
- Session creation and retrieval
- WebSocket connections
- Real-time code synchronization
- Language switching

## Docker Deployment

### Build Docker Image

```bash
docker build -t coding-interview-platform .
```

### Run Docker Container

```bash
docker run -p 3001:3001 coding-interview-platform
```

Access the application at http://localhost:3001

## Usage

1. **Create a Session**
   - Click "Create New Session" on the homepage
   - A unique session ID will be generated

2. **Share the Link**
   - Click "Copy Link" to copy the session URL
   - Share it with other participants

3. **Collaborate**
   - All participants can edit code in real-time
   - Select language (JavaScript or Python)
   - Run code to see output

4. **Execute Code**
   - Click "Run Code" to execute in the browser
   - JavaScript uses `eval`, and `console.log` output is shown
   - Python uses Pyodide (WebAssembly), and `print` output is shown. The first run takes a few seconds to load.

## Limits

- Sessions are kept in memory. Restarting the server ends them.
- Anyone with the link can join and edit. There are no accounts.
- JavaScript runs with `eval` in the page, not in a sandbox. Only run code from people you trust.

## Project Structure

```
CodingInterviewPlatform/
├── backend/
│   ├── server.js           # Express + WebSocket server
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── src/
│   │   ├── App.jsx         # Main React component
│   │   ├── main.jsx
│   │   └── App.css
│   ├── package.json
│   └── vite.config.js
├── tests/
│   └── integration.test.js
├── docs/
│   └── screenshot.png
├── AGENTS.md               # Git prompts used for the homework
├── Dockerfile
├── package.json            # Root package with scripts
└── README.md
```

## Environment Variables

All optional. Copy `backend/.env.example` or `frontend/.env.example` to `.env` to change them.

- `PORT` (backend): server port, 3001 by default
- `VITE_API_URL`, `VITE_WS_URL` (frontend): only needed if the backend runs on a different host

## API Endpoints

### REST API

- `POST /api/sessions` - Create a new session
- `GET /api/sessions/:sessionId` - Get session details
- `GET /health` - Health check

### WebSocket Events

**Client → Server**
- `join` - Join a session
- `code_change` - Update code
- `language_change` - Change programming language

**Server → Client**
- `init` - Initial session state
- `code_update` - Code changed by another user
- `language_update` - Language changed by another user

## Libraries Used

### Syntax Highlighting
- **@monaco-editor/react** - Monaco Editor React wrapper
  - Same editor that powers VS Code
  - Built-in syntax highlighting for 100+ languages
  - IntelliSense and autocomplete

### Code Execution
- **Pyodide** - Python runtime compiled to WebAssembly
  - Runs Python directly in the browser
  - No server-side execution needed
  - Includes scientific Python packages

## Deployment

Use the Docker image on any host that supports WebSockets. Run a single instance, because sessions live in memory.

## Contributing

Feel free to open issues or submit pull requests!

## License

[MIT](LICENSE)

## Acknowledgments

Built as part of the AI Dev Tools Zoomcamp by DataTalks.Club
