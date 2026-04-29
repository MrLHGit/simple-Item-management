import request from './request'

export function exportData() {
  return request.get('/data/export')
}

export function importData(data) {
  return request.post('/data/import', data)
}
