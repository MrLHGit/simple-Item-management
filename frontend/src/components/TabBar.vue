<template>
  <van-tabbar v-model="active" route fixed placeholder safe-area-inset-bottom>
    <van-tabbar-item replace to="/">
      <span>📦</span>
      <template #icon>📦</template>
      物品
    </van-tabbar-item>
    <van-tabbar-item replace to="/wishes">
      <template #icon>💝</template>
      心愿
    </van-tabbar-item>
    <van-tabbar-item replace to="/stats">
      <template #icon>📊</template>
      统计
    </van-tabbar-item>
    <van-tabbar-item replace to="/settings">
      <template #icon>⚙️</template>
      设置
    </van-tabbar-item>
  </van-tabbar>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const active = ref(0)

const tabMap = { '/': 0, '/wishes': 1, '/stats': 2, '/settings': 3 }
active.value = tabMap[route.path] ?? 0
</script>

<style scoped>
.van-tabbar-item--active {
  color: var(--primary-color);
}
</style>
