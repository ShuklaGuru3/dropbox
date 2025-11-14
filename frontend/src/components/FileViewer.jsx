import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  CircularProgress,
  Alert,
  IconButton,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Download as DownloadIcon,
  Image as ImageIcon,
  Description as DescriptionIcon,
} from '@mui/icons-material'
import { fileService } from '../services/api'

function FileViewer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [fileMeta, setFileMeta] = useState(null)
  const [fileContent, setFileContent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadFile()
  }, [id])

  const loadFile = async () => {
    try {
      setLoading(true)
      setError(null)
      const meta = await fileService.getFileMeta(id)
      setFileMeta(meta)

      // Load file content based on type
      if (meta.contentType?.startsWith('image/')) {
        const blob = await fileService.downloadFile(id)
        const url = URL.createObjectURL(blob)
        setFileContent({ type: 'image', url })
      } else if (meta.contentType === 'application/json' || meta.contentType?.startsWith('text/')) {
        const blob = await fileService.downloadFile(id)
        const text = await blob.text()
        setFileContent({ type: 'text', content: text })
      } else if (meta.contentType === 'application/pdf') {
        const blob = await fileService.downloadFile(id)
        const url = URL.createObjectURL(blob)
        setFileContent({ type: 'pdf', url })
      } else {
        setFileContent({ type: 'unsupported' })
      }
    } catch (err) {
      setError('Failed to load file')
      console.error('Error loading file:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    try {
      const blob = await fileService.downloadFile(id)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileMeta.originalName
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError('Failed to download file')
      console.error('Error downloading file:', err)
    }
  }

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  if (error || !fileMeta) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">{error || 'File not found'}</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          sx={{ mt: 2 }}
        >
          Back to Files
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <IconButton onClick={() => navigate('/')} color="primary">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" component="h1" flex={1}>
          {fileMeta.originalName}
        </Typography>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={handleDownload}
        >
          Download
        </Button>
      </Box>

      <Paper sx={{ p: 3, minHeight: '400px' }}>
        {fileContent?.type === 'image' && (
          <Box sx={{ textAlign: 'center' }}>
            <img
              src={fileContent.url}
              alt={fileMeta.originalName}
              style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }}
            />
          </Box>
        )}

        {fileContent?.type === 'text' && (
          <Box>
            <Typography variant="h6" gutterBottom>
              File Contents:
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: '#f5f5f5',
                maxHeight: '70vh',
                overflow: 'auto',
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {fileContent.content}
            </Paper>
          </Box>
        )}

        {fileContent?.type === 'pdf' && (
          <Box sx={{ height: '70vh' }}>
            <iframe
              src={fileContent.url}
              title={fileMeta.originalName}
              style={{ width: '100%', height: '100%', border: 'none' }}
            />
          </Box>
        )}

        {fileContent?.type === 'unsupported' && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <DescriptionIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              Preview not available for this file type
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Click Download to view the file
            </Typography>
          </Box>
        )}

        {!fileContent && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}
      </Paper>

      <Paper sx={{ p: 2, mt: 2, bgcolor: '#f5f5f5' }}>
        <Typography variant="body2" color="text.secondary">
          <strong>Type:</strong> {fileMeta.contentType} |{' '}
          <strong>Size:</strong> {(fileMeta.size / 1024).toFixed(2)} KB |{' '}
          <strong>Uploaded:</strong> {new Date(fileMeta.createdAt).toLocaleString()}
        </Typography>
      </Paper>
    </Container>
  )
}

export default FileViewer

