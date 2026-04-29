<template>
  <div class="grid-card" @click="$emit('click')">
    <div class="grid-image">
      <img v-if="item.images && item.images.length" :src="item.images[0]" alt="" />
      <div v-else class="grid-placeholder">📦</div>
    </div>
    <div class="grid-info">
      <div class="grid-name">{{ item.name }}</div>
      <div class="grid-price" v-if="item.price">¥{{ formatPrice(item.price) }}</div>
      <div class="grid-extra">
        <span v-if="dailyCost">日均 ¥{{ dailyCost }}</span>
        <span v-if="companionDays">{{ companionDays }}天</span>
        <span v-if="item.usage_count">{{ item.usage_count }}次</span>
      </div>
      <div class="grid-bottom">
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
.grid-card {
  background: var(--card-bg);
  border-radius: var(--radius);
  overflow: hidden;
  cursor: pointer;
}

.grid-image {
  width: 100%;
  aspect-ratio: 1;
  background: #f5f5f5;
}

.grid-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.grid-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
}

.grid-info {
  padding: 8px;
}

.grid-name {
  font-size: 14px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.grid-price {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary-color);
  margin-bottom: 2px;
}

.grid-extra {
  display: flex;
  gap: 8px;
  font-size: 11px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.grid-bottom {
  display: flex;
  gap: 4px;
}
</style>
