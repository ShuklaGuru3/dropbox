import axios from 'axios'

// Use relative URL to work with Vite proxy in development
const API_BASE_URL = '/api/files'

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const fileService = {
  // Get list of all files
  getAllFiles: async () => {
    try {
      const response = await axios.get(API_BASE_URL)
      return response.data
    } catch (error) {
      console.error('Error fetching files:', error)
      throw error
    }
  },

  // Upload a file
  uploadFile: async (file) => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      // Use axios directly to avoid default Content-Type header
      // Browser will automatically set Content-Type with boundary for FormData
      const response = await axios.post(API_BASE_URL, formData)
      return response.data
    } catch (error) {
      console.error('Error uploading file:', error)
      throw error
    }
  },

  // Get file metadata
  getFileMeta: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${id}`)
      return response.data
    } catch (error) {
      console.error('Error fetching file metadata:', error)
      throw error
    }
  },

  // Download file
  downloadFile: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${id}/download`, {
        responseType: 'blob',
      })
      return response.data
    } catch (error) {
      console.error('Error downloading file:', error)
      throw error
    }
  },
}

export default api

