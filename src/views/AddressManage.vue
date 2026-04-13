<template>
  <div class="min-h-screen bg-gray-50 pb-20">
    <div class="bg-primary px-4 pt-10 pb-3">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" @click="goBack">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          <h1 class="text-white text-lg font-bold">地址管理</h1>
        </div>
        <button class="flex items-center gap-1 px-4 py-2 bg-white text-primary rounded-full text-sm font-medium" @click="showAddModal = true">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          新增地址
        </button>
      </div>
    </div>

    <div class="address-list px-4 py-4 space-y-3">
      <div 
        v-for="address in addressStore.addresses" 
        :key="address.id"
        class="bg-white rounded-lg p-4 shadow-sm"
        :class="address.isDefault ? 'border-2 border-primary' : ''"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-medium text-gray-800">{{ address.name }}</span>
              <span class="text-gray-500">{{ address.phone }}</span>
              <span v-if="address.isDefault" class="px-2 py-0.5 bg-primary text-white text-xs rounded">默认</span>
            </div>
            <p class="text-sm text-gray-600">{{ address.province }}{{ address.city }}{{ address.district }}</p>
            <p class="text-sm text-gray-600">{{ address.detail }}</p>
          </div>
        </div>
        
        <div class="flex items-center justify-between mt-4 pt-3 border-t">
          <div class="flex items-center gap-2" @click="setDefault(address.id)">
            <div 
              class="w-5 h-5 rounded-full border-2 flex items-center justify-center"
              :class="address.isDefault ? 'border-primary bg-primary' : 'border-gray-300'"
            >
              <svg v-if="address.isDefault" class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
            </div>
            <span class="text-sm text-gray-600">设为默认</span>
          </div>
          
          <div class="flex items-center gap-4">
            <button class="flex items-center gap-1 text-sm text-gray-500" @click="editAddress(address)">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              编辑
            </button>
            <button class="flex items-center gap-1 text-sm text-gray-500" @click="deleteAddress(address.id)">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              删除
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="addressStore.addresses.length === 0" class="empty-state flex flex-col items-center justify-center py-20">
      <svg class="w-20 h-20 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <p class="text-gray-400 mt-4">暂无收货地址</p>
      <button class="mt-4 px-6 py-2 bg-primary text-white rounded-full text-sm" @click="showAddModal = true">
        + 新增地址
      </button>
    </div>

    <!-- 新增/编辑地址弹窗 -->
    <div v-if="showAddModal" class="fixed inset-0 bg-black/50 z-50 flex items-end" @click.self="closeModal">
      <div class="bg-white w-full rounded-t-2xl p-4 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-bold text-gray-800">{{ editingAddress ? '编辑地址' : '新增地址' }}</h3>
          <button @click="closeModal" class="text-gray-400">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-600 mb-2">收货人</label>
            <input 
              v-model="form.name"
              type="text" 
              placeholder="请输入收货人姓名"
              class="w-full h-11 px-4 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          
          <div>
            <label class="block text-sm text-gray-600 mb-2">手机号码</label>
            <input 
              v-model="form.phone"
              type="tel" 
              placeholder="请输入手机号码"
              class="w-full h-11 px-4 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          
          <div>
            <label class="block text-sm text-gray-600 mb-2">所在地区</label>
            <div class="flex gap-2">
              <input 
                v-model="form.province"
                type="text" 
                placeholder="省"
                class="w-1/3 h-11 px-3 border border-gray-200 rounded-lg text-sm"
              />
              <input 
                v-model="form.city"
                type="text" 
                placeholder="市"
                class="w-1/3 h-11 px-3 border border-gray-200 rounded-lg text-sm"
              />
              <input 
                v-model="form.district"
                type="text" 
                placeholder="区"
                class="w-1/3 h-11 px-3 border border-gray-200 rounded-lg text-sm"
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm text-gray-600 mb-2">详细地址</label>
            <textarea 
              v-model="form.detail"
              placeholder="请输入详细地址，如街道、门牌号等"
              rows="3"
              class="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm resize-none"
            ></textarea>
          </div>
          
          <div class="flex items-center gap-2 py-2">
            <div 
              class="w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer"
              :class="form.isDefault ? 'border-primary bg-primary' : 'border-gray-300'"
              @click="form.isDefault = !form.isDefault"
            >
              <svg v-if="form.isDefault" class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
            </div>
            <span class="text-sm text-gray-600">设为默认地址</span>
          </div>
        </div>

        <button 
          class="w-full h-12 rounded-lg bg-primary text-white font-medium mt-6 mb-8"
          :disabled="!isFormValid"
          :class="!isFormValid ? 'opacity-50' : ''"
          @click="saveAddress"
        >
          {{ editingAddress ? '保存修改' : '确认添加' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAddressStore } from '../stores/address'

const router = useRouter()
const addressStore = useAddressStore()

const showAddModal = ref(false)
const editingAddress = ref(null)

const form = ref({
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  isDefault: false
})

const isFormValid = computed(() => {
  return form.value.name && 
         form.value.phone && 
         form.value.province && 
         form.value.city && 
         form.value.district && 
         form.value.detail
})

const goBack = () => {
  router.back()
}

const closeModal = () => {
  showAddModal.value = false
  editingAddress.value = null
  resetForm()
}

const resetForm = () => {
  form.value = {
    name: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail: '',
    isDefault: false
  }
}

const editAddress = (address) => {
  editingAddress.value = address
  form.value = { ...address }
  showAddModal.value = true
}

const saveAddress = () => {
  if (!isFormValid.value) return
  
  if (editingAddress.value) {
    addressStore.updateAddress(editingAddress.value.id, form.value)
  } else {
    addressStore.addAddress(form.value)
  }
  
  closeModal()
}

const deleteAddress = (id) => {
  if (confirm('确定要删除这个地址吗？')) {
    addressStore.deleteAddress(id)
  }
}

const setDefault = (id) => {
  addressStore.setDefault(id)
}
</script>

<style scoped>
.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}

.animate-slide-up {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
</style>
