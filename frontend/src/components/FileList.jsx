import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  CircularProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  TextField,
  InputAdornment,
} from '@mui/material'
import {
  CloudUpload as CloudUploadIcon,
  InsertDriveFile as FileIcon,
  Image as ImageIcon,
  Description as DescriptionIcon,
  PictureAsPdf as PdfIcon,
  Code as CodeIcon,
  Download as DownloadIcon,
  Search as SearchIcon,
} from '@mui/icons-material'
import { fileService } from '../services/api'
import { debounce } from 'lodash' // Assuming lodash is still available

// --- Utility Functions (Keep unchanged) ---
// ... getFileIcon, formatFileSize, formatDate ...
const getFileIcon = (contentType) => {
  if (contentType?.startsWith('image/')) {
    return <ImageIcon color="primary" />
  } else if (contentType === 'application/pdf') {
    return <PdfIcon color="error" />
  } else if (contentType === 'application/json' || contentType?.startsWith('text/')) {
    return <CodeIcon color="info" />
  }
  return <FileIcon />
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString()
}
// ------------------------------------------

// --- NEW HELPER FUNCTION FOR HIGHLIGHTING ---
const highlightText = (text, prefix) => {
    if (!prefix) {
        return <Typography variant="body1">{text}</Typography>;
    }
    const lowerText = text.toLowerCase();
    const lowerPrefix = prefix.toLowerCase();
    
    // Check if the text starts with the prefix (case-insensitive)
    if (!lowerText.startsWith(lowerPrefix)) {
        return <Typography variant="body1">{text}</Typography>;
    }

    const prefixLength = prefix.length;
    
    // Split the text into the matching prefix part and the remaining part
    const matchingPart = text.substring(0, prefixLength);
    const remainingPart = text.substring(prefixLength);

    return (
        <Typography variant="body1" component="span">
            <span style={{ backgroundColor: '#ffeb3b', fontWeight: 'bold' }}>
                {matchingPart}
            </span>
            {remainingPart}
        </Typography>
    );
};
// ------------------------------------------


function FileList() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedFile, setSelectedFile] = useState(null)
  const [searchPrefix, setSearchPrefix] = useState('')
  const navigate = useNavigate()
  
  // State to hold the original, unfiltered list of files
  const [allFiles, setAllFiles] = useState([]); 

  // --- MODIFIED loadFiles FUNCTION ---
  // It now fetches ALL files and stores them in allFiles state.
  const loadFiles = async () => {
    try {
      setLoading(true)
      setError(null)
      // *** API CALL MODIFIED HERE: Fetch ALL files ***
      const data = await fileService.listFiles() // Call listFiles without a prefix
      // ***********************************************
      const fileArray = Array.isArray(data) ? data : []
      setAllFiles(fileArray) // Store the master list
      setFiles(fileArray) // Initialize the visible list
    } catch (err) {
      const errorMessage = err.response?.data?.message 
        || err.message 
        || 'Failed to load files. Please make sure the backend is running on port 8080.'
      setError(errorMessage)
      console.error('Error loading files:', err)
      setAllFiles([])
      setFiles([])
    } finally {
      setLoading(false)
    }
  }

  // --- MODIFIED useEffect HOOKS ---
  // Load all files only once on mount
  useEffect(() => {
    loadFiles()
  }, []) 
  
  // New useEffect hook to handle client-side filtering/highlighting
  useEffect(() => {
    if (!searchPrefix) {
        // If search is empty, show all files
        setFiles(allFiles);
        return;
    }
    
    const lowerPrefix = searchPrefix.toLowerCase();

    // Filter the files client-side to only show ones that match the prefix
    const filtered = allFiles.filter(file => 
        file.originalName && file.originalName.toLowerCase().startsWith(lowerPrefix)
    );
    setFiles(filtered);
    
  }, [searchPrefix, allFiles]) // Reruns when searchPrefix or the master list changes


  // Handler for search input change
  const handleSearchChange = (event) => {
    setSearchPrefix(event.target.value);
  }

  // ... (handleFileSelect, handleUpload, handleDownload, handleFileClick functions remain the same) ...
  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    const allowedExtensions = ['.txt', '.png', '.jpg', '.jpeg', '.json', '.pdf']
    const fileExtension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase()
    
    if (!allowedExtensions.includes(fileExtension)) {
      setError(`File type not allowed. Allowed types: ${allowedExtensions.join(', ')}`)
      setUploadDialogOpen(false)
      return
    }

    try {
      setUploading(true)
      setUploadProgress(0)
      await fileService.uploadFile(selectedFile)
      setUploadDialogOpen(false)
      setSelectedFile(null)
      setUploadProgress(100)
      
      // Reload all files after successful upload
      await loadFiles() 
      setError(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload file')
      console.error('Error uploading file:', err)
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const handleDownload = async (id, filename) => {
    try {
      const blob = await fileService.downloadFile(id)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError('Failed to download file')
      console.error('Error downloading file:', err)
    }
  }

  const handleFileClick = (id) => {
    navigate(`/file/${id}`)
  }


  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          My Files
        </Typography>
        <Button
          variant="contained"
          startIcon={<CloudUploadIcon />}
          onClick={() => setUploadDialogOpen(true)}
          size="large"
        >
          Upload File
        </Button>
      </Box>

      {/* --- Search Bar --- */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          label="Search by File Name Prefix"
          variant="outlined"
          value={searchPrefix}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>
      {/* -------------------- */}

      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : allFiles.length === 0 ? ( // Check allFiles length to determine if list is truly empty
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No files uploaded yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Click "Upload File" to get started
          </Typography>
        </Paper>
      ) : files.length === 0 && searchPrefix ? ( // If we have allFiles but filtered list is empty
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No files found starting with "{searchPrefix}"
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Try a different search term.
            </Typography>
          </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Size</TableCell>
                <TableCell>Uploaded</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {files.map((file) => (
                <TableRow
                  key={file.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => handleFileClick(file.id)}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getFileIcon(file.contentType)}
                      {/* --- HIGHLIGHTING APPLIED HERE --- */}
                      {highlightText(file.originalName, searchPrefix)} 
                      {/* ---------------------------------- */}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={file.contentType || 'Unknown'}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{formatFileSize(file.size)}</TableCell>
                  <TableCell>{formatDate(file.createdAt)}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDownload(file.id, file.originalName)
                      }}
                      color="primary"
                    >
                      <DownloadIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={uploadDialogOpen} onClose={() => !uploading && setUploadDialogOpen(false)}>
        <DialogTitle>Upload File</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <input
              accept=".txt,.png,.jpg,.jpeg,.json,.pdf"
              style={{ display: 'none' }}
              id="file-upload"
              type="file"
              onChange={handleFileSelect}
              disabled={uploading}
            />
            <label htmlFor="file-upload">
              <Button
                variant="outlined"
                component="span"
                fullWidth
                disabled={uploading}
                startIcon={<CloudUploadIcon />}
              >
                {selectedFile ? selectedFile.name : 'Choose File'}
              </Button>
            </label>
            {uploading && (
              <Box sx={{ mt: 2 }}>
                <LinearProgress variant="indeterminate" />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)} disabled={uploading}>
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            variant="contained"
            disabled={!selectedFile || uploading}
          >
            Upload
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default FileList