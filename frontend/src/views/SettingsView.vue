<template>
  <div class="settings-page">
    <van-nav-bar title="设置" fixed placeholder />

    <!-- User info -->
    <van-cell-group inset class="section">
      <van-cell center>
        <template #icon>
          <div class="user-avatar">{{ userInitial }}</div>
        </template>
        <template #title>
          <div class="user-name">{{ user?.username || '用户' }}</div>
        </template>
      </van-cell>
    </van-cell-group>

    <!-- Data operations -->
    <van-cell-group inset class="section">
      <van-cell title="数据导出" is-link @click="handleExport">
        <template #icon><span class="cell-icon">📤</span></template>
      </van-cell>
      <van-cell title="下载导入模板" is-link @click="handleDownloadTemplate">
        <template #icon><span class="cell-icon">📋</span></template>
      </van-cell>
      <van-cell title="数据导入" is-link @click="chooseImportFile">
        <template #icon><span class="cell-icon">📥</span></template>
      </van-cell>
      <input ref="importInput" type="file" accept=".json,.csv" style="display: none" @change="handleImport" />
    </van-cell-group>

    <!-- About -->
    <van-cell-group inset class="section">
      <van-cell title="关于" value="简单记物 v1.0.0" />
    </van-cell-group>

    <!-- Logout -->
    <div class="logout-wrap">
      <van-button type="danger" plain block round @click="handleLogout">退出登录</van-button>
    </div>

    <TabBar />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { useAuthStore } from '../stores/auth'
import { exportData, importData } from '../api/data'
import TabBar from '../components/TabBar.vue'

const router = useRouter()
const authStore = useAuthStore()
const importInput = ref(null)

const user = computed(() => authStore.user)
const userInitial = computed(() => (user.value?.username || 'U')[0].toUpperCase())

function handleDownloadTemplate() {
  const template = {
    items: [{ name: '示例物品', price: 100, purchase_date: '2024-01-15', status: '在用', category: '数码电子', quantity: 1 }],
    wishes: [{ name: '示例心愿', expected_price: 200 }],
    userTags: [],
  }
  const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'jiwu-import-template.json'
  a.click()
  URL.revokeObjectURL(url)
  showToast('模板已下载')
}

async function handleExport() {
  try {
    const res = await exportData()
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `jiwu-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('导出成功')
  } catch (e) {
    showToast('导出失败')
  }
}

function chooseImportFile() {
  importInput.value?.click()
}

async function handleImport(e) {
  const file = e.target.files[0]
  if (!file) return
  try {
    const text = await file.text()
    const data = JSON.parse(text)
    await importData(data)
    showToast('导入成功')
  } catch (err) {
    showToast('导入失败: ' + (err.message || '文件格式错误'))
  }
  e.target.value = ''
}

function handleLogout() {
  showConfirmDialog({ title: '退出登录', message: '确定要退出登录吗？' }).then(() => {
    authStore.logout()
    router.replace('/login')
    showToast('已退出')
  }).catch(() => {})
}
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  background: var(--bg-color);
  padding-bottom: calc(49px + var(--safe-bottom) + 16px);
}

.section {
  margin: 16px 12px;
}

.user-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--primary-color);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  margin-right: 12px;
}

.user-name {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
}

.cell-icon {
  margin-right: 8px;
  font-size: 18px;
}

.logout-wrap {
  padding: 24px 12px;
}
</style>
