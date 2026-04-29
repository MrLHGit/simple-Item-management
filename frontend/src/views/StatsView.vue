<template>
  <div class="stats-page">
    <van-nav-bar title="数据统计" fixed placeholder />

    <van-loading v-if="loading" class="loading-wrap" />

    <template v-else>
      <!-- Overview cards -->
      <div class="overview-cards">
        <div class="overview-card">
          <div class="overview-value">{{ stats.totalCount || 0 }}</div>
          <div class="overview-label">物品总数</div>
        </div>
        <div class="overview-card">
          <div class="overview-value">¥{{ formatPrice(stats.totalValue || 0) }}</div>
          <div class="overview-label">总价值</div>
        </div>
      </div>

      <!-- Category distribution -->
      <van-cell-group inset class="section">
        <van-cell title="分类分布" />
        <div class="category-list">
          <div v-for="(item, i) in categoryStats" :key="i" class="category-item">
            <div class="category-bar">
              <div class="category-fill" :style="{ width: item.percent + '%', background: item.color }"></div>
            </div>
            <div class="category-info">
              <span class="category-name">{{ item.name }}</span>
              <span class="category-count">{{ item.count }} 件 · ¥{{ formatPrice(item.value) }}</span>
            </div>
          </div>
        </div>
      </van-cell-group>

      <!-- Status distribution -->
      <van-cell-group inset class="section">
        <van-cell title="状态分布" />
        <div class="status-grid">
          <div v-for="(s, i) in statusStats" :key="i" class="status-item">
            <div class="status-count" :style="{ color: s.color }">{{ s.count }}</div>
            <div class="status-name">{{ s.name }}</div>
          </div>
        </div>
      </van-cell-group>

      <!-- Price ranking -->
      <van-cell-group inset class="section">
        <van-cell title="价值排行" />
        <van-cell
          v-for="(item, i) in topItems"
          :key="item.id"
          :title="item.name"
          :value="'¥' + formatPrice(item.price)"
          :label="item.category"
          @click="router.push(`/item/${item.id}`)"
        >
          <template #icon>
            <span class="rank-badge" :class="'rank-' + (i + 1)">{{ i + 1 }}</span>
          </template>
        </van-cell>
      </van-cell-group>
    </template>

    <TabBar />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getStats } from '../api/stats'
import TabBar from '../components/TabBar.vue'

const router = useRouter()
const loading = ref(true)
const stats = ref({})
const categoryData = ref([])
const statusData = ref([])
const topItems = ref([])

const categoryColorMap = {
  '电子产品': '#007AFF',
  '服饰鞋包': '#FF2D55',
  '美妆护肤': '#AF52DE',
  '食品饮料': '#FF9500',
  '家居家装': '#34C759',
  '运动户外': '#5AC8FA',
  '其他': '#8E8E93',
}

const statusColorMap = {
  '在用': '#34C759',
  '闲置': '#FF9500',
  '已售': '#8E8E93',
  '已丢弃': '#FF3B30',
}

function formatPrice(p) {
  return Number(p).toFixed(2)
}

const categoryStats = computed(() => {
  if (!categoryData.value.length) return []
  const maxCount = Math.max(...categoryData.value.map(c => c.count), 1)
  return categoryData.value.map(c => ({
    ...c,
    color: categoryColorMap[c.name] || '#8E8E93',
    percent: (c.count / maxCount) * 100,
  }))
})

const statusStats = computed(() => {
  return ['在用', '闲置', '已售', '已丢弃'].map(name => {
    const found = statusData.value.find(s => s.name === name)
    return { name, count: found?.count || 0, color: statusColorMap[name] }
  })
})

onMounted(async () => {
  try {
    const res = await getStats()
    const data = res.data || {}
    stats.value = data
    categoryData.value = data.categories || []
    statusData.value = data.statusCounts || []
    topItems.value = data.topItems || []
  } catch (e) {
    // Use empty data
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.stats-page {
  min-height: 100vh;
  background: var(--bg-color);
  padding-bottom: calc(49px + var(--safe-bottom) + 16px);
}

.loading-wrap {
  display: flex;
  justify-content: center;
  padding-top: 100px;
}

.overview-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 16px 12px;
}

.overview-card {
  background: var(--card-bg);
  border-radius: var(--radius);
  padding: 20px 16px;
  text-align: center;
}

.overview-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 4px;
}

.overview-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.section {
  margin: 8px 12px;
}

.category-list {
  padding: 0 16px 16px;
}

.category-item {
  margin-bottom: 12px;
}

.category-bar {
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 4px;
}

.category-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s;
}

.category-info {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.category-name {
  color: var(--text-primary);
}

.category-count {
  color: var(--text-secondary);
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  padding: 0 16px 16px;
}

.status-item {
  text-align: center;
  padding: 12px 8px;
  background: #f5f5f5;
  border-radius: 8px;
}

.status-count {
  font-size: 24px;
  font-weight: 700;
}

.status-name {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  background: #c0c0c0;
  margin-right: 8px;
}

.rank-1 { background: #FFD700; }
.rank-2 { background: #C0C0C0; }
.rank-3 { background: #CD7F32; }
</style>
