<template>
  <div class="item-card" @click="$emit('click')">
    <div class="item-image">
      <img v-if="item.images && item.images.length" :src="item.images[0]" alt="" />
      <div v-else class="item-image-placeholder">📦</div>
    </div>
    <div class="item-info">
      <div class="item-name">{{ item.name }}</div>
      <div class="item-meta">
        <span class="item-price" v-if="item.price">¥{{ formatPrice(item.price) }}</span>
        <span class="item-daily" v-if="dailyCost">日均 ¥{{ dailyCost }}</span>
      </div>
      <div class="item-extra">
        <span v-if="companionDays">{{ companionDays }}天</span>
        <span v-if="item.usage_count">{{ item.usage_count }}次</span>
      </div>
      <div class="item-tags">
        <van-tag :color="categoryColor(item.category)" plain size="small">{{ item.category || '其他' }}</van-tag>
        <van-tag :color="statusColor(item.status)" plain size="small">{{ item.status || '在用' }}</van-tag>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  item: { type: Object, required: true },
})

defineEmits(['click'])

const statusColors = {
  '在用': '#34C759',
  '闲置': '#FF9500',
  '已售': '#8E8E93',
  '已丢弃': '#FF3B30',
}

const categoryColors = {
  '数码电子': '#007AFF',
  '服饰鞋包': '#FF2D55',
  '美妆护肤': '#AF52DE',
  '食品饮品': '#FF9500',
  '家居家装': '#34C759',
  '运动户外': '#5AC8FA',
  '图书文具': '#A2845E',
  '兴趣爱好': '#FF3B30',
  '工具五金': '#8E8E93',
  '日用百货': '#64D2FF',
  '汽车用品': '#636366',
  '交通出行': '#30D158',
  '宠物用品': '#FFD60A',
  '其他': '#8E8E93',
}

function statusColor(status) {
  return statusColors[status] || '#8E8E93'
}

function categoryColor(category) {
  return categoryColors[category] || '#8E8E93'
}

function formatPrice(price) {
  return Number(price).toFixed(2)
}

const companionDays = computed(() => {
  if (!props.item.purchase_date) return null
  const days = Math.floor((Date.now() - new Date(props.item.purchase_date).getTime()) / 86400000)
  return days > 0 ? days : null
})

const dailyCost = computed(() => {
  if (!props.item.price) return null
  const cost = props.item.dailyAvgPrice
  if (cost && cost > 0) return Number(cost).toFixed(2)
  if (!props.item.purchase_date) return null
  const days = companionDays.value || 1
  const total = Number(props.item.price) + Number(props.item.additional_cost || 0)
  return (total / days).toFixed(2)
})
</script>

<style scoped>
.item-card {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  background: var(--card-bg);
  border-radius: var(--radius);
  margin: 8px 12px;
}

.item-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #f5f5f5;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
}

.item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-price {
  font-size: 15px;
  font-weight: 600;
  color: var(--primary-color);
}

.item-daily {
  font-size: 12px;
  color: var(--text-secondary);
}

.item-extra {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: var(--text-secondary);
}

.item-tags {
  display: flex;
  gap: 6px;
}
</style>
