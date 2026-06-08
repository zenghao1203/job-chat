<template>
  <div class="rating" :class="{ 'rating--disabled': loading }">
    <button
      v-for="star in 5"
      :key="star"
      type="button"
      class="rating-star"
      :class="{
        'rating-star--filled': star <= displayRating,
        'rating-star--hover': star <= hoverRating && !isDisabled()
      }"
      :disabled="isDisabled()"
      :aria-label="`评分 ${star} 星`"
      @click="handleClick(star)"
      @mouseenter="handleMouseEnter(star)"
      @mouseleave="handleMouseLeave"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    </button>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import axios from 'axios'

const props = defineProps({
  modelValue: {
    type: Number,
    default: 0,
    validator: (v) => v >= 0 && v <= 5
  },
  loading: {
    type: Boolean,
    default: false
  },
  id: {
    type: [String, Number],
    required: true
  }
})

const emit = defineEmits(['update:modelValue', 'rate'])

const hoverRating = ref(0)
const pending = ref(false) // API 调用期间的内部 loading 状态
let debounceTimer = null

// 是否禁用：外部 loading 或内部 pending
const isDisabled = () => props.loading || pending.value

// 显示的评分：hover 时预览，松开后显示实际值
const displayRating = ref(props.modelValue)

watch(() => props.modelValue, (newVal) => {
  displayRating.value = newVal
})

const handleClick = (star) => {
  if (isDisabled()) return

  displayRating.value = star
  emit('update:modelValue', star)
  emit('rate', star)

  // 防抖 500ms 后调用 API
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(async () => {
    pending.value = true
    try {
      await axios.put(`/api/ratings/${props.id}`, { rating: star })
    } catch (err) {
      console.error('评分失败', err)
    } finally {
      pending.value = false
    }
  }, 500)
}

const handleMouseEnter = (star) => {
  if (!isDisabled()) {
    hoverRating.value = star
  }
}

const handleMouseLeave = () => {
  hoverRating.value = 0
}
</script>

<style lang="scss" scoped>
.rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &--disabled {
    opacity: 0.5;
    pointer-events: none;
  }
}

.rating-star {
  padding: 2px;
  border: none;
  background: transparent;
  color: #ddd;
  cursor: pointer;
  transition: color 0.15s ease, transform 0.15s ease;

  &:hover {
    transform: scale(1.1);
  }

  &--filled {
    color: #ffc107;
  }

  &--hover {
    color: #ffdb70;
  }

  svg {
    display: block;
  }
}
</style>