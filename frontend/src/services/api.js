import axios from 'axios'
// REMOVE THIS LINE: import { fileService } from '../services/api' 

const API_BASE_URL = '/api/files'
// Define the V2 endpoint path for clarity
const API_V2_PATH = `${API_BASE_URL}/v2`

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const fileService = {
  /**
   * Fetches a list of files, optionally filtered by a prefix in the original name.
   * * @param {string | undefined} prefix - The prefix to search by originalName.
   * @returns {Promise<FileMeta[]>} - The list of files.
   */
  listFiles: async (prefix) => {
    try {
      // Use the V2 endpoint for filtering/listing
      let url = API_V2_PATH;
      
      const searchPrefix = prefix === undefined || prefix === null ? '' : prefix;

      // Add the prefix as a query parameter
      const response = await axios.get(url, {
        params: {
          prefix: searchPrefix
        }
      });
      
      return response.data;
      
    } catch (error) {
      console.error('Error fetching files with prefix:', prefix, error);
      throw error;
    }
  },

  // --- Existing Methods Remain Unchanged ---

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