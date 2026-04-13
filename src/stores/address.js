import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { useUserStore } from './user'

export const useAddressStore = defineStore('address', () => {
  const userStore = useUserStore()
  
  const getStorageKey = () => {
    return `${userStore.getUserStoragePrefix()}addresses`
  }
  
  const addresses = ref([])

  const loadAddresses = () => {
    addresses.value = JSON.parse(localStorage.getItem(getStorageKey()) || '[]')
    // 如果没有地址，添加默认地址（仅限登录用户）
    if (addresses.value.length === 0 && !userStore.isGuest) {
      addresses.value = [
        {
          id: 'addr_default',
          name: '张三',
          phone: '138****8888',
          province: '北京市',
          city: '北京市',
          district: '朝阳区',
          detail: '建国路xx号xx小区xx号楼xx单元xx室',
          isDefault: true
        }
      ]
      saveToLocalStorage()
    }
  }

  loadAddresses()

  // 监听用户变化，重新加载数据
  watch(() => userStore.userInfo?.id, () => {
    loadAddresses()
  })

  const saveToLocalStorage = () => {
    localStorage.setItem(getStorageKey(), JSON.stringify(addresses.value))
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
    getAddressById,
    loadAddresses
  }
})
