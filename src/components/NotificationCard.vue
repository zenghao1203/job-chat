<template>
  <div class="notification-card">
    <div class="card-content">
      <p class="card-time">{{ time }}</p>
      <div class="card-user">
        <h3 class="card-name">{{ name }}</h3>
        <p class="card-handle">@{{ username }}</p>
      </div>
      <button class="card-btn" @click="$emit('follow')">Follow</button>
    </div>
    <div class="card-avatar">
      <img v-if="avatar" :src="avatar" :alt="name" />
      <span v-else class="avatar-placeholder">{{ name?.charAt(0) || 'U' }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  name: { type: String, default: '用户名' },
  username: { type: String, default: 'username' },
  avatar: { type: String, default: '' },
  time: { type: String, default: '2 hours ago' }
})

defineEmits(['follow'])
</script>

<style lang="scss" scoped>
$color-violet: #7949ff;
$color-gray-7: #2a282f;
$color-gray-5: #a8a6ac;
$color-gray-2: #f7f6fa;

.notification-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: $color-gray-2;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-time {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12px;
  font-weight: 400;
  color: $color-gray-5;
  margin: 0;
}

.card-user {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.card-name {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: $color-gray-7;
  margin: 0;
  letter-spacing: -0.56px;
}

.card-handle {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: $color-gray-5;
  margin: 0;
  letter-spacing: -0.56px;
}

.card-btn {
  align-self: flex-start;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background: $color-violet;
  color: #fff;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.52px;
  cursor: pointer;
  transition: opacity 0.2s;
  margin-top: 4px;

  &:hover {
    opacity: 0.9;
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
    background: $color-violet;
    color: #fff;
    font-size: 18px;
    font-weight: 600;
  }
}
</style>