<template>
  <div class="empty-state">
    <div class="empty-icon">{{ icon }}</div>
    <div class="empty-text">{{ text }}</div>
    <van-button v-if="actionText" type="primary" size="small" round @click="$emit('action')">
      {{ actionText }}
    </van-button>
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: '📦' },
  text: { type: String, default: '暂无数据' },
  actionText: { type: String, default: '' },
})

defineEmits(['action'])
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 24px;
}
</style>
