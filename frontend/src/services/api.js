import axios from 'axios'

const API_BASE_URL = '/api/files'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const fileService = {
  getAllFiles: async () => {
    try {
      const response = await axios.get(API_BASE_URL)
      return response.data
    } catch (error) {
      console.error('Error fetching files:', error)
      throw error
    }
  },

  uploadFile: async (file) => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await axios.post(API_BASE_URL, formData)
      return response.data
    } catch (error) {
      console.error('Error uploading file:', error)
      throw error
    }
  },

  getFileMeta: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${id}`)
      return response.data
    } catch (error) {
      console.error('Error fetching file metadata:', error)
      throw error
    }
  },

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

