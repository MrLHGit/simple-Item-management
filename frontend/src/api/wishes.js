import request from './request'

export function getWishes(params) {
  return request.get('/wishes', { params })
}

export function getWish(id) {
  return request.get(`/wishes/${id}`)
}

export function createWish(data) {
  return request.post('/wishes', data)
}

export function updateWish(id, data) {
  return request.put(`/wishes/${id}`, data)
}

export function deleteWish(id) {
  return request.delete(`/wishes/${id}`)
}

export function convertWishToItem(id) {
  return request.post(`/wishes/${id}/convert`)
}
