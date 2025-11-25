import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:3030' })

api.interceptors.request.use((config) => {
  const skip = config?.headers && (config.headers['X-Skip-Auth'] === '1' || config.headers['x-skip-auth'] === '1')
  if (skip) {
    delete config.headers['X-Skip-Auth']
    delete config.headers['x-skip-auth']
  } else {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

export default api
