import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { useUserStore } from './user'

export const useAddressStore = defineStore('address', () => {
  const userStore = useUserStore()

  // 根据用户ID获取存储key
  const getStorageKey = () => {
    const userId = userStore.userInfo?.id || 'guest'
    return `addresses_${userId}`
  }

  const addresses = ref([])

  // 加载地址数据
  const loadAddresses = () => {
    const key = getStorageKey()
    const stored = localStorage.getItem(key)
    if (stored) {
      addresses.value = JSON.parse(stored)
    } else {
      // 默认地址只给已登录用户
      if (!userStore.isGuest && addresses.value.length === 0) {
        addresses.value = [
          {
            id: 'addr_default',
            name: '张三',
            phone: '13800138000',
            province: '北京市',
            city: '北京市',
            district: '朝阳区',
            detail: '建国路88号SOHO现代城A座1201室',
            isDefault: true
          }
        ]
        saveToLocalStorage()
      } else {
        addresses.value = []
      }
    }
  }

  // 初始化加载
  loadAddresses()

  // 监听用户变化，重新加载地址
  watch(() => userStore.userInfo?.id, () => {
    loadAddresses()
  })

  const saveToLocalStorage = () => {
    const key = getStorageKey()
    localStorage.setItem(key, JSON.stringify(addresses.value))
  }

  const defaultAddress = () => {
    return addresses.value.find(a => a.isDefault) || addresses.value[0] || null
  }

  const addAddress = (address) => {
    if (addresses.value.length === 0) {
      address.isDefault = true
    }
    addresses.value.push({
      id: 'addr_' + Date.now(),
      ...address
    })
    saveToLocalStorage()
  }

  const updateAddress = (id, newAddress) => {
    const index = addresses.value.findIndex(a => a.id === id)
    if (index > -1) {
      addresses.value[index] = { ...addresses.value[index], ...newAddress }
      saveToLocalStorage()
    }
  }

  const deleteAddress = (id) => {
    const index = addresses.value.findIndex(a => a.id === id)
    if (index > -1) {
      addresses.value.splice(index, 1)
      if (addresses.value.length > 0 && !addresses.value.some(a => a.isDefault)) {
        addresses.value[0].isDefault = true
      }
      saveToLocalStorage()
    }
  }

  const setDefault = (id) => {
    addresses.value.forEach(a => {
      a.isDefault = a.id === id
    })
    saveToLocalStorage()
  }

  const getAddressById = (id) => {
    return addresses.value.find(a => a.id === id)
  }

  return {
    addresses,
    defaultAddress,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefault,
    getAddressById
  }
})
