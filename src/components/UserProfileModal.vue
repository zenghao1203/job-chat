<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
        <div class="modal-card" role="dialog" aria-modal="true">
          <!-- Close button -->
          <button class="btn-close" @click="$emit('close')" aria-label="关闭">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
              <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>

          <!-- Content -->
          <div class="modal-content">
            <div class="modal-avatar">
              <img v-if="avatar" :src="avatar" :alt="name" />
              <span v-else class="avatar-placeholder">{{ name?.charAt(0) || 'U' }}</span>
            </div>
            <h3 class="modal-name">{{ name }}</h3>
            <p class="modal-username">@{{ username }}</p>
          </div>

          <!-- Follow button -->
          <div class="modal-btn-wrapper">
          <button
            class="modal-follow-btn"
            :class="{ following: isFollowing }"
            @click="handleFollow"
          >
            {{ isFollowing ? '已关注' : 'Follow' }}
          </button>
        </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  name: {
    type: String,
    default: '用户名'
  },
  username: {
    type: String,
    default: 'username'
  },
  avatar: {
    type: String,
    default: ''
  },
  initialFollowing: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'follow', 'unfollow'])

const isFollowing = ref(props.initialFollowing)

watch(() => props.initialFollowing, (v) => { isFollowing.value = v })
watch(() => props.visible, (v) => {
  if (!v) isFollowing.value = props.initialFollowing
})

const handleFollow = () => {
  isFollowing.value = !isFollowing.value
  emit(isFollowing.value ? 'follow' : 'unfollow')
}
</script>

<style lang="scss" scoped>
$color-violet: #7949ff;
$color-gray-7: #2a282f;
$color-gray-5: #a8a6ac;
$color-gray-4: #e2dee9;
$color-gray-2: #f7f6fa;

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-card {
  position: relative;
  width: 200px;
  background: $color-gray-2;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  box-shadow: 0 8px 32px rgba(121, 73, 255, 0.2);
}

.btn-close {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: $color-gray-4;
  border-radius: 50%;
  color: $color-gray-7;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }
}

.modal-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.modal-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .avatar-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $color-violet;
    color: #fff;
    font-size: 24px;
    font-weight: 600;
  }
}

.modal-name {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: $color-gray-7;
  margin: 0;
  letter-spacing: -0.64px;
  text-align: center;
  min-width: max-content;
}

.modal-username {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: $color-gray-5;
  margin: 0;
  letter-spacing: -0.56px;
  text-align: center;
  min-width: max-content;
}

.modal-btn-wrapper {
  width: 100%;
  display: flex;
}

.modal-follow-btn {
  width: 100%;
  height: 41px;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: $color-violet;
  color: #fff;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.56px;
  cursor: pointer;
  transition: opacity 0.2s;
  box-sizing: border-box;

  &:hover {
    opacity: 0.9;
  }

  &.following {
    background: $color-gray-4;
    color: $color-gray-7;
  }
}

// Transition
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;

  .modal-card {
    transition: transform 0.2s ease, opacity 0.2s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .modal-card {
    transform: scale(0.95);
    opacity: 0;
  }
}
</style>