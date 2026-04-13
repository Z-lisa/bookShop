import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useUserStore } from './user'

export const useFavoritesStore = defineStore('favorites', () => {
  const userStore = useUserStore()

  // 根据用户ID获取存储key
  const getStorageKey = () => {
    const userId = userStore.userInfo?.id || 'guest'
    return `favorites_${userId}`
  }

  const favorites = ref([])

  // 加载收藏数据
  const loadFavorites = () => {
    const key = getStorageKey()
    favorites.value = JSON.parse(localStorage.getItem(key) || '[]')
  }

  // 初始化加载
  loadFavorites()

  // 监听用户变化，重新加载收藏
  watch(() => userStore.userInfo?.id, () => {
    loadFavorites()
  })

  const saveToLocalStorage = () => {
    const key = getStorageKey()
    localStorage.setItem(key, JSON.stringify(favorites.value))
  }

  const isFavorite = (bookId) => {
    return favorites.value.some(item => item.id === bookId)
  }

  const addFavorite = (book) => {
    if (!isFavorite(book.id)) {
      favorites.value.push({
        id: book.id,
        name: book.name,
        author: book.author,
        price: book.price,
        cover: book.cover,
        rating: book.rating
      })
      saveToLocalStorage()
    }
  }

  const removeFavorite = (bookId) => {
    const index = favorites.value.findIndex(item => item.id === bookId)
    if (index > -1) {
      favorites.value.splice(index, 1)
      saveToLocalStorage()
    }
  }

  const toggleFavorite = (book) => {
    if (isFavorite(book.id)) {
      removeFavorite(book.id)
    } else {
      addFavorite(book)
    }
  }

  const favoritesCount = computed(() => favorites.value.length)

  return {
    favorites,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    favoritesCount
  }
})
