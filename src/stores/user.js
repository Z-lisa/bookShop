import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const isLoggedIn = ref(JSON.parse(localStorage.getItem('isLoggedIn') || 'false'))
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))
  const lastUserName = ref(localStorage.getItem('lastUserName') || '')

  const isGuest = computed(() => !isLoggedIn.value)
  
  const isVIP = computed(() => userInfo.value?.isVIP || false)
  const vipDiscount = computed(() => isVIP.value ? 0.85 : 1)
  const totalSpent = computed(() => userInfo.value?.totalSpent || 0)
  const canBecomeVIP = computed(() => totalSpent.value >= 500 && !isVIP.value)

  const saveToLocalStorage = () => {
    localStorage.setItem('isLoggedIn', JSON.stringify(isLoggedIn.value))
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
  }

  const login = (userData) => {
    const currentUserName = userData.name
    
    if (lastUserName.value && lastUserName.value !== currentUserName) {
      localStorage.removeItem('orders')
      localStorage.removeItem('cart')
      localStorage.removeItem('selectedItems')
      localStorage.removeItem('favorites')
      localStorage.removeItem('addresses')
      localStorage.removeItem('userCoupons')
    }
    
    localStorage.setItem('lastUserName', currentUserName || '')
    lastUserName.value = currentUserName || ''
    
    isLoggedIn.value = true
    userInfo.value = {
      id: 'user_' + Date.now(),
      name: userData.name || '用户' + Math.floor(Math.random() * 10000),
      avatar: userData.avatar || '',
      phone: userData.phone || '',
      totalSpent: 0,
      isVIP: false,
      vipSince: null,
      ...userData
    }
    saveToLocalStorage()
    return userInfo.value
  }

  const loginAsGuest = () => {
    isLoggedIn.value = false
    userInfo.value = {
      id: 'guest_' + Date.now(),
      name: '游客',
      isGuest: true
    }
    saveToLocalStorage()
  }

  const logout = () => {
    isLoggedIn.value = false
    userInfo.value = null
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('userInfo')
  }

  const updateSpending = (amount) => {
    if (isLoggedIn.value && userInfo.value) {
      userInfo.value.totalSpent = (userInfo.value.totalSpent || 0) + amount
      
      if (userInfo.value.totalSpent >= 500 && !userInfo.value.isVIP) {
        userInfo.value.isVIP = true
        userInfo.value.vipSince = new Date().toISOString()
      }
      
      saveToLocalStorage()
    }
  }

  const upgradeToVIP = () => {
    if (isLoggedIn.value && userInfo.value) {
      userInfo.value.isVIP = true
      userInfo.value.vipSince = new Date().toISOString()
      saveToLocalStorage()
    }
  }

  if (!isLoggedIn.value && !userInfo.value) {
    loginAsGuest()
  }

  return {
    isLoggedIn,
    userInfo,
    isGuest,
    isVIP,
    vipDiscount,
    totalSpent,
    canBecomeVIP,
    login,
    loginAsGuest,
    logout,
    updateSpending,
    upgradeToVIP
  }
})
