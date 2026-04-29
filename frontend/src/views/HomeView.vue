<template>
  <div class="home-page">
    <van-nav-bar title="简单记物" fixed placeholder>
      <template #right>
        <van-icon name="search" size="20" @click="showSearch = true" style="margin-right: 12px" />
        <van-icon name="plus" size="22" @click="router.push('/item/add')" />
      </template>
    </van-nav-bar>

    <!-- Filter tabs -->
    <div class="filter-bar">
      <van-tabs v-model:active="activeFilter" @change="onFilterChange">
        <van-tab v-for="f in filters" :key="f.key" :title="f.label" :name="f.key" />
      </van-tabs>
    </div>

    <!-- View toggle & Sort -->
    <div class="toolbar">
      <div class="sort-group">
        <van-dropdown-menu>
          <van-dropdown-item v-model="sortField" :options="sortFieldOptions" @change="onSortChange" />
          <van-dropdown-item v-model="sortOrder" :options="sortOrderOptions" @change="onSortChange" />
        </van-dropdown-menu>
      </div>
      <div class="view-toggle">
        <van-button size="mini" :type="viewMode === 'list' ? 'primary' : 'default'" @click="viewMode = 'list'">列表</van-button>
        <van-button size="mini" :type="viewMode === 'grid' ? 'primary' : 'default'" @click="viewMode = 'grid'">网格</van-button>
      </div>
    </div>

    <!-- Search popup -->
    <van-popup v-model:show="showSearch" position="top" :style="{ padding: '16px' }">
      <van-search v-model="searchText" placeholder="搜索物品" show-action @search="onSearch" @cancel="showSearch = false" />
    </van-popup>

    <!-- List view -->
    <van-list
      v-if="viewMode === 'list'"
      v-model:loading="listLoading"
      :finished="store.finished"
      finished-text="没有更多了"
      @load="loadMore"
    >
      <van-swipe-cell v-for="item in store.items" :key="item.id">
        <ItemCard :item="item" @click="router.push(`/item/${item.id}`)" />
        <template #right>
          <van-button square type="danger" text="删除" style="height: 100%" @click="confirmDelete(item)" />
        </template>
      </van-swipe-cell>
    </van-list>

    <!-- Grid view -->
    <van-pull-refresh v-if="viewMode === 'grid'" v-model="refreshing" @refresh="onRefresh">
      <div class="grid-wrap">
        <ItemGridCard
          v-for="item in store.items"
          :key="item.id"
          :item="item"
          @click="router.push(`/item/${item.id}`)"
        />
      </div>
      <van-button v-if="!store.finished" plain block size="small" @click="loadMore" :loading="store.loading" style="margin: 16px 12px">
        加载更多
      </van-button>
      <div v-if="store.finished && store.items.length" class="finished-text">没有更多了</div>
    </van-pull-refresh>

    <EmptyState v-if="!store.loading && !store.items.length" icon="📦" text="还没有物品，点击添加" action-text="添加物品" @action="router.push('/item/add')" />

    <TabBar />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { useItemsStore } from '../stores/items'
import ItemCard from '../components/ItemCard.vue'
import ItemGridCard from '../components/ItemGridCard.vue'
import EmptyState from '../components/EmptyState.vue'
import TabBar from '../components/TabBar.vue'

const router = useRouter()
const store = useItemsStore()
const listLoading = ref(false)

const viewMode = ref('list')
const showSearch = ref(false)
const searchText = ref('')
const refreshing = ref(false)

// 排序
const sortField = ref('date')
const sortOrder = ref('asc')
const sortFieldOptions = [
  { text: '入手时间', value: 'date' },
  { text: '价格', value: 'price' },
  { text: '日均价', value: 'daily' },
]
const sortOrderOptions = [
  { text: '升序', value: 'asc' },
  { text: '降序', value: 'desc' },
]

function onSortChange() {
  store.setSort(sortField.value, sortOrder.value)
}

const filters = [
  { key: 'all', label: '全部' },
  { key: '在用', label: '在用' },
  { key: '闲置', label: '闲置' },
  { key: '已售', label: '已售' },
  { key: '已丢弃', label: '已丢弃' },
]
const activeFilter = ref('all')

function onFilterChange(key) {
  store.setFilter(key)
}

function loadMore() {
  if (store.loading || store.finished) return
  listLoading.value = true
  store.fetchItems().finally(() => {
    listLoading.value = false
  })
}

function onRefresh() {
  refreshing.value = true
  store.fetchItems(true).finally(() => {
    refreshing.value = false
  })
}

function onSearch() {
  showSearch.value = false
}

function confirmDelete(item) {
  showConfirmDialog({
    title: '删除确认',
    message: `确定要删除「${item.name}」吗？`,
  }).then(async () => {
    await store.removeItem(item.id)
    showToast('已删除')
  }).catch(() => {})
}

onMounted(() => {
  store.fetchItems(true)
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: var(--bg-color);
  padding-bottom: calc(49px + var(--safe-bottom) + 16px);
}

.filter-bar {
  background: var(--card-bg);
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 12px;
  background: var(--card-bg);
}

.sort-group {
  flex: 1;
}

.sort-group :deep(.van-dropdown-menu) {
  box-shadow: none;
  height: 32px;
}

.sort-group :deep(.van-dropdown-menu__bar) {
  height: 32px;
  box-shadow: none;
}

.view-toggle {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.grid-wrap {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  padding: 8px 12px;
}

.finished-text {
  text-align: center;
  padding: 16px;
  color: var(--text-secondary);
  font-size: 14px;
}
</style>
