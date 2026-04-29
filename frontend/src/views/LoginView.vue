<template>
  <div class="login-page">
    <div class="login-header">
      <div class="logo">📦</div>
      <h1>简单记物</h1>
      <p class="slogan">知我知物，让记录迸发出价值</p>
    </div>

    <div class="login-form">
      <van-field
        v-model="form.username"
        label="用户名"
        placeholder="请输入用户名"
        clearable
        left-icon="user-o"
      />
      <van-field
        v-model="form.password"
        :type="showPassword ? 'text' : 'password'"
        label="密码"
        placeholder="请输入密码"
        left-icon="lock"
        :right-icon="showPassword ? 'eye-o' : 'closed-eye'"
        @click-right-icon="showPassword = !showPassword"
      />

      <div class="login-btn-wrap">
        <van-button type="primary" block round :loading="loading" @click="handleLogin">
          登录
        </van-button>
      </div>

      <div class="login-footer">
        <span>还没有账号？</span>
        <router-link to="/register">立即注册</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({ username: '', password: '' })
const showPassword = ref(false)
const loading = ref(false)

async function handleLogin() {
  if (!form.username.trim()) {
    showToast('请输入用户名')
    return
  }
  if (!form.password) {
    showToast('请输入密码')
    return
  }
  loading.value = true
  try {
    await authStore.login(form.username, form.password)
    showToast('登录成功')
    router.replace('/')
  } catch (e) {
    console.error('登录失败:', e)
    showToast(e.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: var(--bg-color);
  display: flex;
  flex-direction: column;
  padding: 0 24px;
}

.login-header {
  padding-top: 100px;
  text-align: center;
  margin-bottom: 48px;
}

.logo {
  font-size: 72px;
  margin-bottom: 12px;
}

.login-header h1 {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.slogan {
  font-size: 14px;
  color: var(--text-secondary);
}

.login-form {
  background: var(--card-bg);
  border-radius: var(--radius);
  padding: 16px;
  margin-bottom: 24px;
}

.login-form .van-cell:first-child {
  border-radius: var(--radius) var(--radius) 0 0;
}

.login-form .van-cell:last-of-type {
  border-radius: 0 0 var(--radius) var(--radius);
}

.login-btn-wrap {
  margin-top: 24px;
}

.login-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: var(--text-secondary);
}

.login-footer a {
  color: var(--primary-color);
  font-weight: 500;
}
</style>
