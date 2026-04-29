<template>
  <div class="wish-card" @click="$emit('click')">
    <div class="wish-image">
      <img v-if="wish.image" :src="wish.image" alt="" />
      <div v-else class="wish-placeholder">💝</div>
    </div>
    <div class="wish-info">
      <div class="wish-name">{{ wish.name }}</div>
      <div class="wish-price" v-if="wish.expectedPrice">预期 ¥{{ formatPrice(wish.expectedPrice) }}</div>
      <div class="wish-note" v-if="wish.remark">{{ wish.remark }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  wish: { type: Object, required: true },
})

defineEmits(['click'])

function formatPrice(price) {
  return Number(price).toFixed(2)
}
</script>

<style scoped>
.wish-card {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  background: var(--card-bg);
  border-radius: var(--radius);
  margin: 8px 12px;
}

.wish-image {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #f5f5f5;
}

.wish-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.wish-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.wish-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.wish-name {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
}

.wish-price {
  font-size: 14px;
  color: var(--warning-color);
  font-weight: 600;
}

.wish-note {
  font-size: 12px;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
