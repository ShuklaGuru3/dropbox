# Dropbox Clone - Frontend

A modern React frontend for the Dropbox-like file storage application.

## Features

- 📁 **File List View**: Display all uploaded files with metadata
- ⬆️ **File Upload**: Easy file upload with type validation
- 👁️ **File Viewer**: View file contents (images, text, PDFs) in a new page
- ⬇️ **File Download**: Download files directly from the interface
- 🎨 **Modern UI**: Built with Material UI for a clean, professional look
- 📱 **Responsive**: Works on desktop and mobile devices

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend server running on `http://localhost:8080`

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Building for Production

To create a production build:
```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── FileList.jsx      # Home page with file listing
│   │   └── FileViewer.jsx     # File detail/viewer page
│   ├── services/
│   │   └── api.js            # API service for backend communication
│   ├── App.jsx              # Main app component with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── index.html
├── package.json
└── vite.config.js
```

## Supported File Types

- Images: `.png`, `.jpg`, `.jpeg`
- Text: `.txt`
- Data: `.json`
- Documents: `.pdf`

## API Endpoints Used

- `GET /api/files` - Get all files
- `POST /api/files` - Upload a file
- `GET /api/files/{id}` - Get file metadata
- `GET /api/files/{id}/download` - Download file

