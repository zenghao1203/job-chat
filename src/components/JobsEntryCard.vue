<template>
  <div class="jobs-entry-card" @click="$emit('click')">
    <div class="entry-icon">
      <span>💼</span>
    </div>
    <div class="entry-content">
      <h3 class="entry-title">{{ title }}</h3>
      <p class="entry-desc">{{ description }}</p>
    </div>
    <div class="entry-arrow">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 18l6-6-6-6"/>
      </svg>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: 'AI 智能求职助手'
  },
  description: {
    type: String,
    default: '告诉我你想找什么工作，AI 帮你精准推荐'
  }
})

defineEmits(['click'])
</script>

<style lang="scss" scoped>
.jobs-entry-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4);
  }
}

.entry-icon {
  width: 56px;
  height: 56px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  span {
    font-size: 28px;
  }
}

.entry-content {
  flex: 1;
  min-width: 0;
}

.entry-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 4px;
}

.entry-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.entry-arrow {
  color: rgba(255, 255, 255, 0.8);
  flex-shrink: 0;
  transition: transform 0.2s ease;

  .jobs-entry-card:hover & {
    transform: translateX(4px);
  }
}
</style>
