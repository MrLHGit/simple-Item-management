<template>
  <div class="wish-add-page">
    <van-nav-bar :title="isEdit ? '编辑心愿' : '添加心愿'" left-arrow @click-left="router.back()">
      <template #right>
        <span class="save-btn" @click="handleSave">{{ saving ? '保存中' : '保存' }}</span>
      </template>
    </van-nav-bar>

    <van-cell-group inset class="form-group">
      <van-field v-model="form.name" label="名称" placeholder="心愿名称" required />
      <van-field v-model="form.expectedPrice" label="预期价格" type="number" placeholder="0.00" />
      <van-field v-model="form.link" label="链接" placeholder="商品链接" />
    </van-cell-group>

    <div class="section">
      <div class="image-upload-area">
        <div v-if="form.image" class="image-preview">
          <img :src="form.image" alt="" />
          <van-icon name="clear" class="remove-img" @click="form.image = ''" />
        </div>
        <div v-else class="image-add" @click="chooseImage">
          <van-icon name="plus" size="24" />
          <span>添加图片</span>
        </div>
      </div>
      <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="onFileChange" />
    </div>

    <van-cell-group inset class="form-group">
      <van-field v-model="form.remark" label="备注" type="textarea" placeholder="添加备注..." rows="3" autosize />
    </van-cell-group>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { createWish, getWish, updateWish } from '../api/wishes'

const route = useRoute()
const router = useRouter()
const isEdit = !!route.query.id
const saving = ref(false)
const fileInput = ref(null)

const form = reactive({
  name: '',
  expectedPrice: '',
  link: '',
  image: '',
  remark: '',
})

function chooseImage() {
  fileInput.value?.click()
}

function onFileChange(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    form.image = ev.target.result
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

async function handleSave() {
  if (!form.name.trim()) {
    showToast('请输入心愿名称')
    return
  }
  saving.value = true
  try {
    const data = {
      ...form,
      expectedPrice: form.expectedPrice ? Number(form.expectedPrice) : undefined,
    }
    if (isEdit) {
      await updateWish(route.query.id, data)
      showToast('保存成功')
    } else {
      await createWish(data)
      showToast('添加成功')
    }
    router.back()
  } catch (e) {
    // handled
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  if (isEdit) {
    try {
      const res = await getWish(route.query.id)
      Object.assign(form, res.data)
    } catch (e) {
      showToast('加载失败')
    }
  }
})
</script>

<style scoped>
.wish-add-page {
  min-height: 100vh;
  background: var(--bg-color);
}

.save-btn {
  color: var(--primary-color);
  font-size: 16px;
  font-weight: 500;
}

.form-group {
  margin: 12px;
}

.section {
  margin: 12px;
}

.image-upload-area {
  background: var(--card-bg);
  border-radius: var(--radius);
  padding: 12px;
}

.image-preview {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-img {
  position: absolute;
  top: 4px;
  right: 4px;
  color: var(--error-color);
  background: rgba(255,255,255,0.8);
  border-radius: 50%;
}

.image-add {
  width: 120px;
  height: 120px;
  border: 2px dashed var(--text-secondary);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  cursor: pointer;
}

.image-add span {
  font-size: 12px;
  margin-top: 4px;
}
</style>
