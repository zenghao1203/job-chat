<template>
  <header class="chat-header">
    <div class="header-left">
      <!-- 返回按钮 -->
      <button v-if="showBack" class="icon-btn" @click="$emit('back')" title="返回">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>

      <button v-else class="icon-btn" @click="$emit('open-history')" title="历史对话">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12h4l3-9 4 18 3-9h4"/>
        </svg>
      </button>

      <span class="logo-icon">💼</span>
      <h1 class="header-title">AI 智能招聘助手</h1>
    </div>

    <div class="header-center">
      <!-- 暂停/继续/停止 按钮 -->
      <div v-if="isLoading" class="streaming-controls">
        <button
          class="control-btn"
          :class="{ active: isPaused }"
          @click="$emit(isPaused ? 'resume' : 'pause')"
          :title="isPaused ? '继续' : '暂停'"
        >
          <svg v-if="!isPaused" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16"/>
            <rect x="14" y="4" width="4" height="16"/>
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5,3 19,12 5,21"/>
          </svg>
          <span>{{ isPaused ? '继续' : '暂停' }}</span>
        </button>
        <button class="control-btn stop" @click="$emit('stop')" title="停止">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <rect x="4" y="4" width="16" height="16" rx="2"/>
          </svg>
          <span>停止</span>
        </button>
      </div>
    </div>

    <div class="header-right">
      <button class="header-btn" @click="$emit('new-chat')" title="新对话">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M5 12h14"/>
        </svg>
        <span>新对话</span>
      </button>
    </div>
  </header>
</template>

<script setup>
defineProps({
  isLoading: {
    type: Boolean,
    default: false
  },
  isPaused: {
    type: Boolean,
    default: false
  },
  showBack: {
    type: Boolean,
    default: false
  }
})

defineEmits(['new-chat', 'open-history', 'pause', 'resume', 'stop', 'back'])
</script>

<style lang="scss" scoped>
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fff;
  border-bottom: 1px solid #eee;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;

  .logo-icon {
    font-size: 28px;
  }

  .header-title {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.header-right {
  display: flex;
  gap: 8px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  background: #fff;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:hover {
    background: #f5f5f5;
    border-color: #ddd;
    color: #333;
  }
}

.streaming-controls {
  display: flex;
  gap: 8px;
}

.control-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid #e8e8e8;
  border-radius: 16px;
  background: #fff;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f5f5f5;
    border-color: #ddd;
  }

  &.active {
    background: #fff7e6;
    border-color: #fa8c16;
    color: #fa8c16;
  }

  &.stop:hover {
    background: #fff1f0;
    border-color: #ff4d4f;
    color: #ff4d4f;
  }
}

.header-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  background: #fff;
  color: #666;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f5f5f5;
    border-color: #ddd;
  }
}
</style>