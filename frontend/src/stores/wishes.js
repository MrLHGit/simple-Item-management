import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as wishesApi from '../api/wishes'

export const useWishesStore = defineStore('wishes', () => {
  const wishes = ref([])
  const loading = ref(false)
  const finished = ref(false)
  const page = ref(1)
  const pageSize = 20

  async function fetchWishes(reset = false) {
    if (reset) {
      page.value = 1
      wishes.value = []
      finished.value = false
    }
    if (loading.value || finished.value) return
    loading.value = true
    try {
      const res = await wishesApi.getWishes({ page: page.value, pageSize })
      const list = res.data?.list || res.data || []
      wishes.value = reset ? list : [...wishes.value, ...list]
      if (list.length < pageSize) {
        finished.value = true
      } else {
        page.value++
      }
    } finally {
      loading.value = false
    }
  }

  async function removeWish(id) {
    await wishesApi.deleteWish(id)
    wishes.value = wishes.value.filter(w => w.id !== id)
  }

  return { wishes, loading, finished, fetchWishes, removeWish }
})
