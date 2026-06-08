<template>
  <div class="user-card">
    <div class="card-avatar">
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

const emit = defineEmits(['follow', 'unfollow', 'more'])

const isFollowing = ref(props.initialFollowing)

const toggleFollow = () => {
  isFollowing.value = !isFollowing.value
  emit(isFollowing.value ? 'follow' : 'unfollow', props)
}
</script>

<style lang="scss" scoped>
.user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.2s ease;

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  }
}

.card-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;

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
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    font-size: 18px;
    font-weight: 600;
  }
}

.card-info {
  flex: 1;
  min-width: 0;
}

.card-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin: 0 0 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-username {
  font-size: 13px;
  color: #999;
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
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &.btn-follow {
    padding: 8px 16px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;

    &:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    &.following {
      background: #f5f5f5;
      color: #666;
    }
  }

  &.btn-more {
    width: 32px;
    height: 32px;
    padding: 0;
    background: transparent;
    color: #999;
    border-radius: 50%;

    &:hover {
      background: #f5f5f5;
      color: #666;
    }
  }
}
</style>
