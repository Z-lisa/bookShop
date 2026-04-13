<template>
  <div class="min-h-screen bg-primary flex flex-col">
    <div class="flex-1 flex flex-col items-center justify-center px-8">
      <div class="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center mb-6 shadow-xl">
        <span class="text-white text-3xl font-bold">📚</span>
      </div>
      <h1 class="text-white text-2xl font-bold mb-2">图书商城</h1>
      <p class="text-white/70 text-sm">登录后享受更多服务</p>
    </div>

    <div class="bg-white rounded-t-3xl p-6 pb-10">
      <div class="space-y-4">
        <div>
          <label class="block text-sm text-gray-600 mb-2">用户名</label>
          <input 
            v-model="form.name"
            type="text" 
            placeholder="请输入用户名"
            class="w-full h-12 px-4 border border-gray-200 rounded-lg text-sm"
          />
        </div>
        
        <div>
          <label class="block text-sm text-gray-600 mb-2">密码</label>
          <input 
            v-model="form.password"
            type="password" 
            placeholder="请输入密码"
            class="w-full h-12 px-4 border border-gray-200 rounded-lg text-sm"
          />
        </div>

        <button 
          class="w-full h-12 rounded-lg bg-primary text-white font-medium mt-4"
          :disabled="!isFormValid"
          :class="!isFormValid ? 'opacity-50' : ''"
          @click="handleLogin"
        >
          登录
        </button>

        <button 
          class="w-full h-12 rounded-lg border border-gray-300 text-gray-600 font-medium"
          @click="handleGuestLogin"
        >
          游客访问
        </button>
      </div>

      <p class="text-center text-xs text-gray-400 mt-6">
        游客模式下订单数据不会保存
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'
import { useOrderStore } from '../stores/order'
import { useCartStore } from '../stores/cart'
import { useFavoritesStore } from '../stores/favorites'
import { useAddressStore } from '../stores/address'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const orderStore = useOrderStore()
const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()
const addressStore = useAddressStore()

const form = ref({
  name: 'user',
  password: '123456'
})

const isFormValid = computed(() => {
  return form.value.name && form.value.password
})

const handleLogin = () => {
  if (!isFormValid.value) return
  
  userStore.login({
    name: form.value.name
  })
  
  // 重新加载各store的数据
  orderStore.loadOrders()
  cartStore.cartItems = JSON.parse(localStorage.getItem('cart') || '[]')
  cartStore.selectedItems = JSON.parse(localStorage.getItem('selectedItems') || '[]')
  favoritesStore.favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
  addressStore.addresses = JSON.parse(localStorage.getItem('addresses') || '[]')
  
  // 登录后跳转到原页面或首页
  const redirect = route.query.redirect || '/'
  router.replace(redirect)
}

const handleGuestLogin = () => {
  userStore.loginAsGuest()
  // 重新加载订单数据（游客订单）
  orderStore.loadOrders()
  const redirect = route.query.redirect || '/'
  router.replace(redirect)
}
</script>
