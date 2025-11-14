import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import FileList from './components/FileList'
import FileViewer from './components/FileViewer'

const theme = createTheme({
  palette: {
    primary: {
      main: '#0066ff',
    },
    secondary: {
      main: '#ff6b6b',
    },
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<FileList />} />
          <Route path="/file/:id" element={<FileViewer />} />
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App

