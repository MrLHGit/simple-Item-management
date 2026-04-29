<template>
  <div class="wishes-page">
    <van-nav-bar title="心愿清单" fixed placeholder>
      <template #right>
        <van-icon name="plus" size="22" @click="router.push('/wishes/add')" />
      </template>
    </van-nav-bar>

    <van-swipe-cell v-for="wish in store.wishes" :key="wish.id">
      <WishCard :wish="wish" @click="showActions(wish)" />
      <template #right>
        <van-button square type="danger" text="删除" style="height: 100%" @click="confirmDelete(wish)" />
      </template>
    </van-swipe-cell>

    <EmptyState
      v-if="!store.loading && !store.wishes.length"
      icon="💝"
      text="还没有心愿，记录下想买的东西吧"
      action-text="添加心愿"
      @action="router.push('/wishes/add')"
    />

    <van-action-sheet
      v-model:show="showSheet"
      :actions="sheetActions"
      cancel-text="取消"
      @select="onSelect"
      @cancel="showSheet = false"
    />

    <TabBar />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { useWishesStore } from '../stores/wishes'
import { convertWishToItem } from '../api/wishes'
import WishCard from '../components/WishCard.vue'
import EmptyState from '../components/EmptyState.vue'
import TabBar from '../components/TabBar.vue'

const router = useRouter()
const store = useWishesStore()
const showSheet = ref(false)
const currentWish = ref(null)

const sheetActions = [
  { name: '转为物品', color: '#007AFF' },
  { name: '编辑' },
]

function showActions(wish) {
  currentWish.value = wish
  showSheet.value = true
}

function onSelect(action) {
  showSheet.value = false
  const wish = currentWish.value
  if (!wish) return
  if (action.name === '转为物品') {
    convertWish(wish)
  } else if (action.name === '编辑') {
    router.push(`/wishes/add?id=${wish.id}`)
  }
}

async function convertWish(wish) {
  try {
    await convertWishToItem(wish.id)
    showToast('已转为物品')
    store.removeWish(wish.id)
    router.push('/')
  } catch (e) {
    // handled
  }
}

function confirmDelete(wish) {
  showConfirmDialog({
    title: '删除确认',
    message: `确定要删除「${wish.name}」吗？`,
  }).then(async () => {
    await store.removeWish(wish.id)
    showToast('已删除')
  }).catch(() => {})
}

onMounted(() => {
  store.fetchWishes(true)
})
</script>

<style scoped>
.wishes-page {
  min-height: 100vh;
  background: var(--bg-color);
  padding-bottom: calc(49px + var(--safe-bottom) + 16px);
}
</style>
