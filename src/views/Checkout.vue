<template>
  <div class="min-h-screen bg-gray-50 pb-36">
    <div class="bg-primary px-4 py-3">
      <div class="flex items-center gap-3">
        <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" @click="goBack">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        <h1 class="text-white text-lg font-bold">确认订单</h1>
      </div>
    </div>

    <div class="address-section bg-white px-4 py-4 mt-2" @click="showAddressModal = true">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3 flex-1">
          <span class="text-xl">📍</span>
          <div class="flex-1">
            <p class="text-sm font-medium text-gray-800">{{ selectedAddress?.name }} {{ selectedAddress?.phone }}</p>
            <p class="text-xs text-gray-500 mt-1">{{ selectedAddress?.province }}{{ selectedAddress?.city }}{{ selectedAddress?.district }} {{ selectedAddress?.detail }}</p>
          </div>
        </div>
        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>

    <div class="order-items bg-white px-4 py-4 mt-2">
      <h2 class="text-sm font-bold text-gray-800 mb-3">商品清单</h2>
      <div 
        v-for="item in editableItems" 
        :key="item.id"
        class="order-item flex items-center gap-3 py-3 border-b border-gray-100 last:border-0"
      >
        <img :src="item.cover" :alt="item.name" class="w-16 h-20 object-cover rounded" />
        <div class="flex-1">
          <h3 class="text-sm font-medium text-gray-800 truncate">{{ item.name }}</h3>
          <p class="text-xs text-gray-500 mt-1">{{ item.author }}</p>
          <div class="flex items-center justify-between mt-2">
            <span class="text-sm text-primary font-bold">¥{{ item.price }}</span>
            <div class="flex items-center border rounded-lg">
              <button 
                class="w-8 h-8 flex items-center justify-center text-gray-600"
                @click="decreaseQty(item)"
              >-</button>
              <span class="w-8 text-center text-sm text-gray-800">{{ item.quantity }}</span>
              <button 
                class="w-8 h-8 flex items-center justify-center text-gray-600"
                @click="increaseQty(item)"
              >+</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="coupon-section bg-white px-4 py-4 mt-2" @click="showCouponModal = true">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="text-xl">🎫</span>
          <span class="text-sm text-gray-700">优惠券</span>
        </div>
        <div class="flex items-center gap-2">
          <span v-if="selectedCoupon" class="text-sm text-primary">{{ selectedCoupon.name }}</span>
          <span v-else class="text-sm text-gray-400">{{ couponStore.availableUserCoupons.length }}张可用</span>
          <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </div>

    <div class="order-notes bg-white px-4 py-4 mt-2">
      <h2 class="text-sm font-bold text-gray-800 mb-3">订单备注</h2>
      <textarea 
        v-model="orderNote" 
        class="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none" 
        placeholder="请输入订单备注（如：配送时间要求、包装要求等）"
        rows="3"
        maxlength="200"
      ></textarea>
      <div class="flex justify-between text-xs text-gray-400 mt-1">
        <span>最多200字</span>
        <span>{{ orderNote.length }}/200</span>
      </div>
    </div>

    <div class="order-summary bg-white px-4 py-4 mt-2">
      <h2 class="text-sm font-bold text-gray-800 mb-3">订单金额</h2>
      <div class="space-y-2">
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">商品金额</span>
          <span class="text-gray-800">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">运费</span>
          <span class="text-gray-800">¥0.00</span>
        </div>
        <div v-if="userStore.isVIP" class="flex justify-between text-sm">
          <span class="text-gray-500">VIP会员折扣 (85折)</span>
          <span class="text-price-orange">-¥{{ vipDiscountAmount.toFixed(2) }}</span>
        </div>
        <div v-if="discount > 0" class="flex justify-between text-sm pt-2 border-t">
          <span class="text-gray-500">优惠券</span>
          <span class="text-price-orange">-¥{{ discount.toFixed(2) }}</span>
        </div>
        <div class="flex justify-between text-base pt-2 border-t">
          <span class="font-medium text-gray-800">实付金额</span>
          <span class="text-primary font-bold">¥{{ finalPrice.toFixed(2) }}</span>
        </div>
        <div v-if="userStore.canBecomeVIP" class="text-xs text-orange-500 bg-orange-50 p-2 rounded mt-2">
          💎 您已消费¥{{ userStore.totalSpent.toFixed(2) }}，再消费¥{{ (500 - userStore.totalSpent).toFixed(2) }}即可成为VIP会员享受85折优惠！
        </div>
      </div>
    </div>

    <div class="fixed bottom-14 left-0 right-0 bg-white border-t px-4 py-3 z-40" style="padding-bottom: calc(3rem + env(safe-area-inset-bottom));">
      <button 
        class="w-full h-11 rounded-lg bg-primary text-white font-medium"
        @click="handleSubmitOrder"
      >
        提交订单
      </button>
    </div>

    <transition name="fade">
      <div v-if="showAddressModal" class="fixed inset-0 bg-black/50 z-100" @click.self="showAddressModal = false">
        <div class="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[70vh] overflow-y-auto">
          <div class="sticky top-0 bg-white px-4 py-3 border-b flex items-center justify-between">
            <h3 class="font-bold text-gray-800">选择收货地址</h3>
            <button @click="showAddressModal = false" class="text-gray-400">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div class="p-4 space-y-3">
            <div 
              v-for="addr in addressStore.addresses" 
              :key="addr.id"
              class="p-3 border rounded-lg"
              :class="selectedAddressId === addr.id ? 'border-primary bg-blue-50' : 'border-gray-200'"
              @click="selectAddress(addr.id)"
            >
              <div class="flex justify-between items-start">
                <div>
                  <p class="text-sm font-medium text-gray-800">{{ addr.name }} {{ addr.phone }}</p>
                  <p class="text-xs text-gray-500 mt-1">{{ addr.province }}{{ addr.city }}{{ addr.district }} {{ addr.detail }}</p>
                </div>
                <span v-if="addr.isDefault" class="text-xs text-primary">默认</span>
              </div>
            </div>
            <button class="w-full p-3 border border-dashed border-gray-300 rounded-lg text-primary text-sm" @click="addNewAddress">
              + 新增收货地址
            </button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="showAddAddress" class="fixed inset-0 bg-black/50 z-100" @click.self="showAddAddress = false">
        <div class="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[80vh] overflow-y-auto">
          <div class="sticky top-0 bg-white px-4 py-3 border-b flex items-center justify-between">
            <h3 class="font-bold text-gray-800">新增收货地址</h3>
            <button @click="showAddAddress = false" class="text-gray-400">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div class="p-4 space-y-3">
            <div>
              <label class="text-xs text-gray-500">收货人</label>
              <input v-model="newAddress.name" type="text" class="w-full mt-1 p-3 border rounded-lg text-sm" placeholder="请输入收货人姓名" />
            </div>
            <div>
              <label class="text-xs text-gray-500">手机号</label>
              <input v-model="newAddress.phone" type="tel" class="w-full mt-1 p-3 border rounded-lg text-sm" placeholder="请输入手机号" />
            </div>
            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="text-xs text-gray-500">省份</label>
                <input v-model="newAddress.province" type="text" class="w-full mt-1 p-3 border rounded-lg text-sm" placeholder="省" />
              </div>
              <div>
                <label class="text-xs text-gray-500">城市</label>
                <input v-model="newAddress.city" type="text" class="w-full mt-1 p-3 border rounded-lg text-sm" placeholder="市" />
              </div>
              <div>
                <label class="text-xs text-gray-500">区县</label>
                <input v-model="newAddress.district" type="text" class="w-full mt-1 p-3 border rounded-lg text-sm" placeholder="区" />
              </div>
            </div>
            <div>
              <label class="text-xs text-gray-500">详细地址</label>
              <input v-model="newAddress.detail" type="text" class="w-full mt-1 p-3 border rounded-lg text-sm" placeholder="街道、楼栋、门牌号" />
            </div>
            <button class="w-full h-11 rounded-lg bg-primary text-white font-medium mt-4" @click="saveNewAddress">
              保存地址
            </button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="showCouponModal" class="fixed inset-0 bg-black/50 z-100" @click.self="showCouponModal = false">
        <div class="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[70vh] overflow-y-auto">
          <div class="sticky top-0 bg-white px-4 py-3 border-b flex items-center justify-between">
            <h3 class="font-bold text-gray-800">选择优惠券</h3>
            <button @click="showCouponModal = false" class="text-gray-400">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div class="p-4">
            <div 
              class="flex items-center justify-between p-4 border rounded-lg mb-3 cursor-pointer"
              :class="!selectedCoupon ? 'border-primary bg-blue-50' : 'border-gray-200'"
              @click="selectCoupon(null)"
            >
              <span class="text-sm text-gray-700">不使用优惠券</span>
              <svg v-if="!selectedCoupon" class="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            </div>
            <div v-if="couponStore.availableUserCoupons.length > 0" class="space-y-3">
              <div 
                v-for="coupon in couponStore.availableUserCoupons" 
                :key="coupon.id"
                class="flex rounded-lg overflow-hidden shadow-sm cursor-pointer"
                :class="selectedCoupon?.id === coupon.id ? 'ring-2 ring-primary' : ''"
                @click="selectCoupon(coupon)"
              >
                <div class="w-24 bg-gradient-to-br from-primary to-blue-600 flex flex-col items-center justify-center text-white p-2">
                  <span class="text-xs">¥</span>
                  <span class="text-2xl font-bold">{{ coupon.discount }}</span>
                  <span class="text-xs opacity-80">{{ coupon.type === 'percentage' ? '折' : '' }}</span>
                </div>
                <div class="flex-1 bg-white p-3 flex items-center justify-between">
                  <div>
                    <h4 class="text-sm font-medium text-gray-800">{{ coupon.name }}</h4>
                    <p class="text-xs text-gray-500 mt-1">{{ coupon.description }}</p>
                    <p class="text-xs text-gray-400 mt-1">有效期至 {{ coupon.expireDate }}</p>
                  </div>
                  <svg v-if="selectedCoupon?.id === coupon.id" class="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-10 text-gray-400">
              暂无可用优惠券
              <button class="mt-2 text-primary text-sm" @click="router.push('/coupons')">去领取</button>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <PayModal 
      :show="showPayModal" 
      :total-price="finalPrice"
      :order-id="createdOrderId"
      @close="showPayModal = false"
      @success="handlePaySuccess"
    />

    <transition name="fade">
      <div v-if="showToast" class="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 text-white px-6 py-3 rounded-lg text-sm z-100">
        {{ toastMessage }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useAddressStore } from '../stores/address'
import { useOrderStore } from '../stores/order'
import { useCouponStore } from '../stores/coupon'
import { useUserStore } from '../stores/user'
import PayModal from '../components/PayModal.vue'

const router = useRouter()
const cartStore = useCartStore()
const addressStore = useAddressStore()
const orderStore = useOrderStore()
const couponStore = useCouponStore()
const userStore = useUserStore()

const showAddressModal = ref(false)
const showAddAddress = ref(false)
const showPayModal = ref(false)
const showCouponModal = ref(false)
const showToast = ref(false)
const toastMessage = ref('')
const createdOrderId = ref('')
const selectedAddressId = ref('')
const selectedCoupon = ref(null)
const orderNote = ref('')
const itemsToRemoveAfterPayment = ref([])

const newAddress = ref({
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: ''
})

const selectedAddress = computed(() => {
  return addressStore.addresses.find(a => a.id === selectedAddressId.value) || addressStore.defaultAddress()
})

const editableItems = computed(() => {
  return cartStore.cartItems.filter(item => cartStore.selectedItems.includes(item.id))
})

const totalPrice = computed(() => {
  return editableItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const vipDiscountAmount = computed(() => {
  if (!userStore.isVIP) return 0
  return totalPrice.value * (1 - userStore.vipDiscount)
})

const priceAfterVipDiscount = computed(() => {
  return userStore.isVIP ? totalPrice.value * userStore.vipDiscount : totalPrice.value
})

const discount = computed(() => {
  if (!selectedCoupon.value) return 0
  return couponStore.calculateDiscount(selectedCoupon.value, priceAfterVipDiscount.value)
})

const finalPrice = computed(() => {
  return Math.max(0, priceAfterVipDiscount.value - discount.value)
})

const decreaseQty = (item) => {
  if (item.quantity > 1) {
    item.quantity--
    cartStore.updateQuantity(item.id, item.quantity)
  }
}

const increaseQty = (item) => {
  if (item.quantity < 99) {
    item.quantity++
    cartStore.updateQuantity(item.id, item.quantity)
  }
}

const selectAddress = (id) => {
  selectedAddressId.value = id
  showAddressModal.value = false
}

const addNewAddress = () => {
  showAddressModal.value = false
  showAddAddress.value = true
}

const saveNewAddress = () => {
  if (!newAddress.value.name || !newAddress.value.phone || !newAddress.value.detail) {
    showToastMessage('请填写完整信息')
    return
  }
  addressStore.addAddress(newAddress.value)
  selectedAddressId.value = addressStore.addresses[addressStore.addresses.length - 1].id
  showAddAddress.value = false
  newAddress.value = { name: '', phone: '', province: '', city: '', district: '', detail: '' }
}

const goBack = () => {
  router.back()
}

const selectCoupon = (coupon) => {
  selectedCoupon.value = coupon
  showCouponModal.value = false
}

const handleSubmitOrder = () => {
  if (!selectedAddress.value) {
    showToastMessage('请选择收货地址')
    return
  }
  if (editableItems.value.length === 0) {
    showToastMessage('请选择商品')
    return
  }

  if (selectedCoupon.value) {
    couponStore.useCoupon(selectedCoupon.value.id)
  }

  // 先保存选中的商品ID，用于支付成功后移除
  const selectedItemIds = editableItems.value.map(item => item.id)

  createdOrderId.value = orderStore.createOrder({
    items: [...editableItems.value],
    totalPrice: totalPrice.value, // 传入原价，订单存储会应用VIP折扣
    address: selectedAddress.value,
    coupon: selectedCoupon.value,
    note: orderNote.value
  })

  // 支付成功后再移除购物车商品
  // 保存要移除的商品ID到ref，在handlePaySuccess中使用
  itemsToRemoveAfterPayment.value = selectedItemIds

  showPayModal.value = true
}

const handlePaySuccess = (data) => {
  orderStore.payOrder(data.orderId, data.method)

  // 支付成功后移除购物车商品
  itemsToRemoveAfterPayment.value.forEach(itemId => {
    cartStore.removeFromCart(itemId)
  })
  itemsToRemoveAfterPayment.value = []

  router.replace('/order-success')
}

const showToastMessage = (message) => {
  toastMessage.value = message
  showToast.value = true
  setTimeout(() => {
    showToast.value = false
  }, 1500)
}

onMounted(() => {
  const defaultAddr = addressStore.defaultAddress()
  if (defaultAddr) {
    selectedAddressId.value = defaultAddr.id
  }
  
  if (editableItems.value.length === 0) {
    router.replace('/cart')
  }
})
</script>
