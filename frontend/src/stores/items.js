import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as itemsApi from '../api/items'

export const useItemsStore = defineStore('items', () => {
  const items = ref([])
  const total = ref(0)
  const loading = ref(false)
  const finished = ref(false)
  const page = ref(1)
  const pageSize = 20
  const currentFilter = ref('all')
  const sortField = ref('date')
  const sortOrder = ref('asc')

  function getApiSort() {
    if (sortField.value === 'date') {
      return sortOrder.value === 'asc' ? 'date_old' : 'date_new'
    }
    if (sortField.value === 'price') {
      return sortOrder.value === 'asc' ? 'price_low' : 'price_high'
    }
    return sortOrder.value === 'asc' ? 'date_old' : 'date_new'
  }

  function sortByDaily(list) {
    if (sortField.value !== 'daily') return list
    return [...list].sort((a, b) => {
      const aVal = a.dailyAvgPrice || 0
      const bVal = b.dailyAvgPrice || 0
      return sortOrder.value === 'asc' ? aVal - bVal : bVal - aVal
    })
  }

  async function fetchItems(reset = false) {
    if (reset) {
      page.value = 1
      items.value = []
      finished.value = false
    }
    if (loading.value) return
    if (!reset && finished.value) return
    loading.value = true
    try {
      const params = { page: page.value, pageSize, sort: getApiSort() }
      if (currentFilter.value !== 'all') {
        params.status = currentFilter.value
      }
      const res = await itemsApi.getItems(params)
      let list = res.data?.list || res.data || []
      list = sortByDaily(list)
      items.value = reset ? list : [...items.value, ...list]
      total.value = res.data?.total || items.value.length
      // 用 total 判断是否还有更多，而不是用当前页返回数量
      if (items.value.length >= total.value) {
        finished.value = true
      } else {
        page.value++
      }
    } catch (e) {
      console.error('获取物品列表失败:', e)
      // 出错时也允许重试
      finished.value = false
    } finally {
      loading.value = false
    }
  }

  function setFilter(filter) {
    currentFilter.value = filter
    fetchItems(true)
  }

  function setSort(field, order) {
    sortField.value = field
    sortOrder.value = order
    fetchItems(true)
  }

  async function removeItem(id) {
    await itemsApi.deleteItem(id)
    items.value = items.value.filter(i => i.id !== id)
    total.value--
  }

  return { items, total, loading, finished, currentFilter, sortField, sortOrder, fetchItems, setFilter, setSort, removeItem }
})
