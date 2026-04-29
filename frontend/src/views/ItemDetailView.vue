<template>
  <div class="detail-page">
    <van-nav-bar title="物品详情" left-arrow @click-left="router.back()">
      <template #right>
        <van-icon name="edit" size="20" @click="editItem" style="margin-right: 12px" />
        <van-icon name="delete-o" size="20" @click="confirmDelete" />
      </template>
    </van-nav-bar>

    <van-loading v-if="loading" class="loading-wrap" />

    <template v-else-if="item">
      <!-- Image swiper -->
      <van-swipe v-if="item.images && item.images.length" :autoplay="3000" indicator-color="#fff" class="image-swipe">
        <van-swipe-item v-for="(img, i) in item.images" :key="i">
          <img :src="img" class="swipe-img" />
        </van-swipe-item>
      </van-swipe>
      <div v-else class="no-image">📦</div>

      <!-- Basic info -->
      <div class="info-section">
        <h2 class="item-name">{{ item.name }}</h2>
        <div class="item-price" v-if="item.price">¥{{ formatPrice(item.price) }}</div>
        <div class="item-date" v-if="item.purchase_date">
          入手于 {{ item.purchase_date }}
          <span v-if="companionDays"> · 陪伴 {{ companionDays }} 天</span>
        </div>
      </div>

      <!-- Details -->
      <van-cell-group inset class="detail-group">
        <van-cell title="分类" :value="item.category || '其他'" />
        <van-cell title="状态" :value="item.status || '在用'">
          <template #value>
            <van-tag :color="statusColor(item.status)" plain>{{ item.status || '在用' }}</van-tag>
          </template>
        </van-cell>
        <van-cell title="数量" :value="item.quantity || 1" />
        <van-cell title="渠道" :value="item.channel || '-'" />
      </van-cell-group>

      <!-- Cost info -->
      <van-cell-group inset class="detail-group" v-if="item.price">
        <van-cell title="购买价格" :value="'¥' + formatPrice(item.price)" />
        <van-cell title="附加费用" :value="'¥' + formatPrice(item.additional_cost || 0)" />
        <van-cell title="日均价" :value="'¥' + dailyCost" />
      </van-cell-group>

      <!-- Extra info -->
      <van-cell-group inset class="detail-group" v-if="item.notes">
        <van-cell title="备注" :label="item.notes" />
      </van-cell-group>

      <!-- Actions -->
      <div class="action-bar">
        <van-button type="primary" block round @click="editItem">编辑</van-button>
        <van-button type="danger" plain block round @click="confirmDelete">删除</van-button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { getItem, deleteItem } from '../api/items'

const route = useRoute()
const router = useRouter()

const item = ref(null)
const loading = ref(true)

const statusColors = {
  '在用': '#34C759',
  '闲置': '#FF9500',
  '已售': '#8E8E93',
  '已丢弃': '#FF3B30',
}

function statusColor(status) {
  return statusColors[status] || '#8E8E93'
}

function formatPrice(p) {
  return Number(p).toFixed(2)
}

const companionDays = computed(() => {
  if (!item.value?.purchase_date) return null
  return Math.max(1, Math.floor((Date.now() - new Date(item.value.purchase_date).getTime()) / 86400000))
})

const dailyCost = computed(() => {
  if (!item.value?.price || !companionDays.value) return '0.00'
  const total = Number(item.value.price) + Number(item.value.additional_cost || 0)
  return (total / companionDays.value).toFixed(2)
})

function editItem() {
  router.push(`/item/add?id=${route.params.id}`)
}

function confirmDelete() {
  showConfirmDialog({
    title: '删除确认',
    message: `确定要删除「${item.value.name}」吗？`,
  }).then(async () => {
    await deleteItem(route.params.id)
    showToast('已删除')
    router.replace('/')
  }).catch(() => {})
}

onMounted(async () => {
  try {
    const res = await getItem(route.params.id)
    item.value = res.data
  } catch (e) {
    showToast('加载失败')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: var(--bg-color);
  padding-bottom: calc(24px + var(--safe-bottom));
}

.loading-wrap {
  display: flex;
  justify-content: center;
  padding-top: 100px;
}

.image-swipe {
  height: 300px;
}

.swipe-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 64px;
  background: var(--card-bg);
}

.info-section {
  padding: 16px;
  background: var(--card-bg);
  margin-bottom: 8px;
}

.item-name {
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.item-price {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 8px;
}

.item-date {
  font-size: 14px;
  color: var(--text-secondary);
}

.detail-group {
  margin: 8px 12px;
}

.action-bar {
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
