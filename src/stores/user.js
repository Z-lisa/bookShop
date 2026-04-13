import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 从 localStorage 读取登录状态
  const isLoggedIn = ref(JSON.parse(localStorage.getItem('isLoggedIn') || 'false'))
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))

  const isGuest = computed(() => !isLoggedIn.value)
  
  // VIP会员相关计算属性
  const isVIP = computed(() => userInfo.value?.isVIP || false)
  const vipDiscount = computed(() => isVIP.value ? 0.85 : 1) // 会员85折
  const totalSpent = computed(() => userInfo.value?.totalSpent || 0)
  const canBecomeVIP = computed(() => totalSpent.value >= 500 && !isVIP.value)

  // 获取用户数据存储前缀（用于隔离不同用户的数据）
  const getUserStoragePrefix = () => {
    if (isGuest.value) return 'guest_'
    return userInfo.value ? `user_${userInfo.value.id}_` : 'guest_'
  }

  const saveToLocalStorage = () => {
    localStorage.setItem('isLoggedIn', JSON.stringify(isLoggedIn.value))
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
  }

  // 登录 - 相同用户名使用相同ID以保持数据关联
  const login = (userData) => {
    const userName = userData.name || 'user'
    // 根据用户名生成固定ID，确保同一用户登录数据不丢失
    const userId = btoa(userName).slice(0, 8)
    
    // 尝试从localStorage读取该用户历史数据
    const savedUserInfo = localStorage.getItem(`user_profile_${userId}`)
    
    if (savedUserInfo) {
      userInfo.value = JSON.parse(savedUserInfo)
    } else {
      userInfo.value = {
        id: userId,
        name: userName,
        avatar: userData.avatar || '',
        phone: userData.phone || '',
        totalSpent: 0,
        isVIP: false,
        vipSince: null,
        ...userData
      }
    }
    
    isLoggedIn.value = true
    saveToLocalStorage()
    // 保存用户档案
    localStorage.setItem(`user_profile_${userId}`, JSON.stringify(userInfo.value))
    return userInfo.value
  }

  // 游客登录
  const loginAsGuest = () => {
    isLoggedIn.value = false
    userInfo.value = {
      id: 'guest',
      name: '游客',
      isGuest: true
    }
    saveToLocalStorage()
  }

  // 退出登录 - 不清空用户数据，只清除登录状态
  const logout = () => {
    // 保存当前用户数据后再登出
    if (userInfo.value && !isGuest.value) {
      localStorage.setItem(`user_profile_${userInfo.value.id}`, JSON.stringify(userInfo.value))
    }
    isLoggedIn.value = false
    userInfo.value = null
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('userInfo')
  }

  // 更新消费金额
  const updateSpending = (amount) => {
    if (isLoggedIn.value && userInfo.value) {
      userInfo.value.totalSpent = (userInfo.value.totalSpent || 0) + amount
      
      // 检查是否满足VIP条件
      if (userInfo.value.totalSpent >= 500 && !userInfo.value.isVIP) {
        userInfo.value.isVIP = true
        userInfo.value.vipSince = new Date().toISOString()
      }
      
      saveToLocalStorage()
    }
  }

  // 手动升级为VIP（用于测试）
  const upgradeToVIP = () => {
    if (isLoggedIn.value && userInfo.value) {
      userInfo.value.isVIP = true
      userInfo.value.vipSince = new Date().toISOString()
      saveToLocalStorage()
    }
  }

  // 初始化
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
    upgradeToVIP,
    getUserStoragePrefix
  }
})
