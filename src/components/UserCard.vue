<template>
  <div class="user-card">
    <div class="card-avatar" @click="$emit('showProfile')">
      <img v-if="avatar" :src="avatar" :alt="name" />
      <span v-else class="avatar-placeholder">{{ name?.charAt(0) || 'U' }}</span>
    </div>

    <div class="card-info">
      <h3 class="card-name">{{ name }}</h3>
      <p class="card-username">@{{ username }}</p>
    </div>

    <div class="card-actions">
      <button
        v-if="showFollow"
        class="btn btn-follow"
        :class="{ following: isFollowing }"
        @click="toggleFollow"
      >
        {{ isFollowing ? '已关注' : '关注' }}
      </button>

      <button class="btn btn-more" @click="$emit('more')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="6" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="18" r="2" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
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
  showFollow: {
    type: Boolean,
    default: true
  },
  initialFollowing: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['follow', 'unfollow', 'more', 'showProfile'])

const isFollowing = ref(props.initialFollowing)

const toggleFollow = () => {
  isFollowing.value = !isFollowing.value
  emit(isFollowing.value ? 'follow' : 'unfollow', props)
}
</script>

<style lang="scss" scoped>
// Design tokens from Figma Card-UI-Kit (node 36-81)
$color-violet: #7949ff;
$color-gray-7: #2a282f;
$color-white: #ffffff;
$color-gray-1: #f5f5f5;
$border-radius: 12px;
$spacing-inner: 16px;

.user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: $spacing-inner;
  background: $color-violet;
  border-radius: $border-radius;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  transition: box-shadow 0.2s ease;

  &:hover {
    box-shadow: 0 4px 16px rgba(121, 73, 255, 0.25);
  }
}

.card-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid rgba(255, 255, 255, 0.3);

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
    background: rgba(255, 255, 255, 0.2);
    color: $color-white;
    font-size: 18px;
    font-weight: 600;
  }
}

.card-info {
  flex: 1;
  min-width: 0;
}

.card-name {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 15px;
  font-weight: 600;
  color: $color-white;
  margin: 0 0 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-username {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.btn {
  border: none;
  border-radius: 20px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &.btn-follow {
    padding: 8px 16px;
    background: $color-white;
    color: $color-violet;

    &:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    &.following {
      background: rgba(255, 255, 255, 0.2);
      color: $color-white;
    }
  }

  &.btn-more {
    width: 32px;
    height: 32px;
    padding: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.7);
    border-radius: 50%;

    &:hover {
      background: rgba(255, 255, 255, 0.15);
      color: $color-white;
    }
  }
}
</style>