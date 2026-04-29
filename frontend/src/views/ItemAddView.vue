<template>
  <div class="item-add-page">
    <van-nav-bar :title="isEdit ? '编辑物品' : '添加物品'" left-arrow @click-left="router.back()">
      <template #right>
        <span class="save-btn" @click="handleSave" :class="{ disabled: saving }">{{ saving ? '保存中' : '保存' }}</span>
      </template>
    </van-nav-bar>

    <!-- Image upload -->
    <div class="section">
      <div class="image-upload-area">
        <div class="image-list">
          <div class="image-item" v-for="(img, i) in form.images" :key="i">
            <img :src="img" alt="" />
            <van-icon name="clear" class="remove-img" @click="form.images.splice(i, 1)" />
          </div>
          <div v-if="form.images.length < 5" class="image-add" @click="chooseImage">
            <van-icon name="plus" size="24" />
            <span>添加图片</span>
          </div>
        </div>
      </div>
      <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="onFileChange" />
    </div>

    <van-cell-group inset class="form-group">
      <van-field v-model="form.name" label="物品名称" placeholder="请输入名称" required />
      <van-field v-model="form.price" label="价格" type="number" placeholder="0.00" input-align="right">
        <template #left-icon>¥</template>
      </van-field>
      <van-field v-model="form.purchaseDate" label="入手时间" placeholder="请选择" readonly is-link @click="showDatePicker = true" />
      <van-field v-model="form.status" label="物品状态" placeholder="请选择" readonly is-link @click="showStatusPicker = true" />
      <van-field v-model="form.category" label="物品分类" placeholder="请选择" readonly is-link @click="showCategoryPicker = true" />
    </van-cell-group>

    <van-cell-group inset class="form-group">
      <van-cell title="更多信息" is-link @click="showMore = !showMore" />
      <template v-if="showMore">
        <van-field v-model="form.expiryDate" label="保质期" placeholder="请选择" readonly is-link @click="showExpiryPicker = true" />
        <van-field v-model="form.warrantyDate" label="保修期" placeholder="请选择" readonly is-link @click="showWarrantyPicker = true" />
        <van-field v-model="form.usageCount" label="使用次数" type="number" placeholder="0" input-align="right" />
        <van-field v-model="form.tags" label="标签" placeholder="逗号分隔" input-align="right" />
        <van-field v-model="form.quantity" label="数量" type="number" placeholder="1" input-align="right" />
        <van-field v-model="form.additionalCost" label="附加费用" type="number" placeholder="0.00" input-align="right">
          <template #left-icon>¥</template>
        </van-field>
      </template>
    </van-cell-group>

    <van-cell-group inset class="form-group">
      <van-field v-model="form.notes" label="备注" type="textarea" placeholder="添加备注" rows="2" autosize />
    </van-cell-group>

    <!-- Action sheets and pickers -->
    <van-action-sheet v-model:show="showStatusPicker" :actions="statusOptions" cancel-text="取消"
      @select="(a) => { form.status = a.name; showStatusPicker = false }" />
    <van-action-sheet v-model:show="showCategoryPicker" :actions="categoryOptions" cancel-text="取消"
      @select="(a) => { form.category = a.name; showCategoryPicker = false }" />

    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker v-model="purchaseDateArray" @confirm="(v) => { form.purchaseDate = formatDate(v); showDatePicker = false }"
        @cancel="showDatePicker = false" title="选择入手时间" />
    </van-popup>
    <van-popup v-model:show="showExpiryPicker" position="bottom" round>
      <van-date-picker v-model="expiryDateArray" @confirm="(v) => { form.expiryDate = formatDate(v); showExpiryPicker = false }"
        @cancel="showExpiryPicker = false" title="选择保质期" />
    </van-popup>
    <van-popup v-model:show="showWarrantyPicker" position="bottom" round>
      <van-date-picker v-model="warrantyDateArray" @confirm="(v) => { form.warrantyDate = formatDate(v); showWarrantyPicker = false }"
        @cancel="showWarrantyPicker = false" title="选择保修期" />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getItem, createItem, updateItem } from '../api/items'

const route = useRoute()
const router = useRouter()
const isEdit = !!route.query.id
const saving = ref(false)
const fileInput = ref(null)

const showMore = ref(false)
const showDatePicker = ref(false)
const showExpiryPicker = ref(false)
const showWarrantyPicker = ref(false)
const showStatusPicker = ref(false)
const showCategoryPicker = ref(false)

const statusOptions = [
  { name: '在用' }, { name: '闲置' }, { name: '已售' }, { name: '已丢弃' },
]
const categoryOptions = [
  { name: '数码电子' }, { name: '服饰鞋包' }, { name: '美妆护肤' },
  { name: '食品饮品' }, { name: '家居家装' }, { name: '运动户外' },
  { name: '图书文具' }, { name: '兴趣爱好' }, { name: '工具五金' },
  { name: '日用百货' }, { name: '汽车用品' }, { name: '交通出行' },
  { name: '宠物用品' }, { name: '其他' },
]

const form = ref({
  name: '', price: '', purchaseDate: '', status: '在用', category: '',
  images: [], quantity: '1', expiryDate: '', warrantyDate: '',
  usageCount: '', tags: '', additionalCost: '', notes: '',
})

function dateStrToArray(dateStr) {
  if (!dateStr) {
    const now = new Date()
    return [String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')]
  }
  const parts = dateStr.split('-')
  return parts.length === 3 ? parts : undefined
}

const purchaseDateArray = computed(() => dateStrToArray(form.value.purchaseDate))
const expiryDateArray = computed(() => dateStrToArray(form.value.expiryDate))
const warrantyDateArray = computed(() => dateStrToArray(form.value.warrantyDate))

function formatDate(result) {
  const values = result?.selectedValues || result
  if (!values || !Array.isArray(values)) return ''
  return values.join('-')
}

function chooseImage() {
  fileInput.value?.click()
}

function onFileChange(e) {
  const file = e.target.files[0]
  if (!file) return
  if (file.size > 500 * 1024) {
    showToast('图片不能超过500KB')
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    if (form.value.images.length < 5) {
      form.value.images.push(reader.result)
    }
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

async function handleSave() {
  if (!form.value.name?.trim()) {
    showToast('物品名称不能为空')
    return
  }
  saving.value = true
  try {
    const data = {
      name: form.value.name.trim(),
      price: form.value.price ? Number(form.value.price) : undefined,
      purchaseDate: form.value.purchaseDate || undefined,
      status: form.value.status,
      category: form.value.category || undefined,
      images: form.value.images.length ? form.value.images : undefined,
      quantity: form.value.quantity ? Number(form.value.quantity) : undefined,
      shelfLife: form.value.expiryDate ? { expiryDate: form.value.expiryDate } : undefined,
      warranty: form.value.warrantyDate ? { expiryDate: form.value.warrantyDate } : undefined,
      usageCount: form.value.usageCount ? Number(form.value.usageCount) : undefined,
      tags: form.value.tags ? form.value.tags.split(',').map(t => t.trim()).filter(Boolean) : undefined,
      additionalCost: form.value.additionalCost ? Number(form.value.additionalCost) : undefined,
      notes: form.value.notes || undefined,
    }
    if (isEdit) {
      await updateItem(route.query.id, data)
    } else {
      await createItem(data)
    }
    showToast(isEdit ? '已保存' : '添加成功')
    router.back()
  } catch (e) {
    showToast(e?.response?.data?.message || '保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  if (isEdit) {
    try {
      const res = await getItem(route.query.id)
      const item = res.data
      form.value = {
        name: item.name || '',
        price: item.price || '',
        purchaseDate: item.purchase_date || '',
        status: item.status || '在用',
        category: item.category || '',
        images: item.images || [],
        quantity: String(item.quantity || 1),
        expiryDate: item.shelf_life?.expiryDate || '',
        warrantyDate: item.warranty?.expiryDate || '',
        usageCount: item.usage_count || '',
        tags: item.tags?.join(',') || '',
        additionalCost: item.additional_cost || '',
        notes: item.notes || '',
      }
    } catch (e) {
      showToast('加载失败')
    }
  }
})
</script>

<style scoped>
.item-add-page {
  min-height: 100vh;
  background: var(--bg-color);
  padding-bottom: calc(24px + var(--safe-bottom));
}

.save-btn {
  color: var(--primary-color);
  font-size: 16px;
}

.save-btn.disabled {
  opacity: 0.5;
}

.section {
  background: var(--card-bg);
  margin: 8px 12px;
  border-radius: var(--radius);
}

.image-upload-area {
  padding: 16px;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.image-item {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-img {
  position: absolute;
  top: 2px;
  right: 2px;
  color: #FF3B30;
  background: #fff;
  border-radius: 50%;
}

.image-add {
  width: 80px;
  height: 80px;
  border: 2px dashed #ccc;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  font-size: 12px;
  gap: 4px;
}

.form-group {
  margin: 8px 12px;
}
</style>
