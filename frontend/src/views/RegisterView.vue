<template>
  <div class="register-page">
    <van-nav-bar title="注册" left-arrow @click-left="router.back()" />

    <div class="register-form">
      <van-field
        v-model="form.username"
        label="用户名"
        placeholder="请输入用户名"
        clearable
      />
      <van-field
        v-model="form.password"
        :type="showPassword ? 'text' : 'password'"
        label="密码"
        placeholder="请输入密码"
        :right-icon="showPassword ? 'eye-o' : 'closed-eye'"
        @click-right-icon="showPassword = !showPassword"
      />
      <van-field
        v-model="form.confirmPassword"
        :type="showConfirm ? 'text' : 'password'"
        label="确认密码"
        placeholder="请再次输入密码"
        :right-icon="showConfirm ? 'eye-o' : 'closed-eye'"
        @click-right-icon="showConfirm = !showConfirm"
      />

      <div class="register-btn-wrap">
        <van-button type="primary" block round :loading="loading" @click="handleRegister">
          注册
        </van-button>
      </div>

      <div class="register-footer">
        <span>已有账号？</span>
        <router-link to="/login">去登录</router-link>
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

const form = reactive({ username: '', password: '', confirmPassword: '' })
const showPassword = ref(false)
const showConfirm = ref(false)
const loading = ref(false)

async function handleRegister() {
  if (!form.username.trim()) {
    showToast('请输入用户名')
    return
  }
  if (!form.password || form.password.length < 6) {
    showToast('密码至少6位')
    return
  }
  if (form.password !== form.confirmPassword) {
    showToast('两次密码不一致')
    return
  }
  loading.value = true
  try {
    await authStore.register(form.username, form.password)
    showToast('注册成功，请登录')
    router.replace('/login')
  } catch (e) {
    // handled by interceptor
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: var(--bg-color);
}

.register-form {
  margin: 16px 12px;
  background: var(--card-bg);
  border-radius: var(--radius);
  padding: 16px;
}

.register-btn-wrap {
  margin-top: 24px;
}

.register-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: var(--text-secondary);
}

.register-footer a {
  color: var(--primary-color);
}
</style>
