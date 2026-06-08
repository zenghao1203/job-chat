<template>
  <div class="chat-window">
    <!-- 欢迎消息 -->
    <div v-if="messages.length === 0" class="welcome-area">
      <div class="welcome-icon">💼</div>
      <h2 class="welcome-title">AI 智能招聘助手</h2>
      <p class="welcome-desc">告诉我想找什么工作，我来帮你推荐</p>
      <div class="quick-questions">
        <p class="quick-title">试试这样问：</p>
        <div class="quick-list">
          <button
            v-for="q in quickQuestions"
            :key="q"
            class="quick-btn"
            @click="$emit('send', q)"
          >
            {{ q }}
          </button>
        </div>
      </div>
    </div>

    <!-- 消息列表 -->
    <div v-else class="messages-container" ref="containerRef">
      <div class="messages-list" ref="listRef">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          class="message-item"
          :class="msg.role"
        >
          <div class="message-avatar">
            <span v-if="msg.role === 'user'">👤</span>
            <span v-else>🤖</span>
          </div>
          <div class="message-content">
            <!-- 渲染 blocks -->
            <template v-for="(block, blockIndex) in msg.blocks" :key="blockIndex">

              <!-- 骨架屏 -->
              <div
                v-if="isLoading && index === messages.length - 1 && skeletonVisible && block.type === 'text'"
                class="skeleton-wrapper"
              >
                <SkeletonCard v-for="i in 2" :key="i" />
              </div>

              <!-- 文本块 -->
              <div
                v-if="block.type === 'text' && block.content"
                class="message-text"
                v-html="formatMessage(block.content)"
              ></div>

              <!-- 职位卡片块 -->
              <div v-if="block.type === 'job_card' && block.positions?.length > 0" class="positions-wrapper">
                <PositionCard
                  v-for="pos in block.positions"
                  :key="pos.id"
                  :position="pos"
                  @collect="handleCollect"
                  @apply="handleApply"
                />
              </div>

            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onUpdated } from 'vue'
import PositionCard from './PositionCard.vue'
import SkeletonCard from './SkeletonCard.vue'

const props = defineProps({
  messages: {
    type: Array,
    default: () => []
  },
  isLoading: {
    type: Boolean,
    default: false
  },
  skeletonVisible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['send', 'collect', 'apply'])

const containerRef = ref(null)
const listRef = ref(null)

const quickQuestions = [
  '帮我找北京的前端开发',
  '杭州的产品经理有什么',
  'Java开发薪资怎么样',
  '推荐上海的算法岗位'
]

// 滚动到底部
const doScroll = () => {
  if (containerRef.value && listRef.value) {
    containerRef.value.scrollTop = listRef.value.scrollHeight
  }
}

const forceScroll = () => {
  nextTick(() => {
    doScroll()
    setTimeout(doScroll, 50)
    setTimeout(doScroll, 100)
  })
}

watch(() => props.messages.length, () => {
  forceScroll()
})

watch(() => props.skeletonVisible, (visible) => {
  if (!visible) {
    forceScroll()
  }
})

onUpdated(() => {
  doScroll()
})

const formatMessage = (text) => {
  if (!text) return ''
  return text.replace(/\n/g, '<br>')
}

const handleCollect = (position, isCollected) => {
  emit('collect', position, isCollected)
}

const handleApply = (position) => {
  emit('apply', position)
}
</script>

<style lang="scss" scoped>
.chat-window {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.welcome-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;

  .welcome-icon {
    font-size: 64px;
    margin-bottom: 20px;
  }

  .welcome-title {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    margin: 0 0 8px;
  }

  .welcome-desc {
    font-size: 14px;
    color: #999;
    margin: 0 0 32px;
  }

  .quick-questions {
    text-align: center;

    .quick-title {
      font-size: 13px;
      color: #999;
      margin: 0 0 12px;
    }

    .quick-list {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      justify-content: center;
      max-width: 500px;
    }

    .quick-btn {
      background: #f5f5f5;
      border: 1px solid #e8e8e8;
      border-radius: 20px;
      padding: 10px 18px;
      font-size: 13px;
      color: #666;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: #e8f4ff;
        border-color: #1890ff;
        color: #1890ff;
      }
    }
  }
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  scroll-behavior: smooth;
}

.messages-list {
  padding: 20px;
}

.message-item {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;

  &.user {
    flex-direction: row-reverse;

    .message-content {
      align-items: flex-end;
    }

    .message-text {
      background: #667eea;
      color: #fff;
      border-radius: 16px 16px 4px 16px;
    }
  }

  &.assistant {
    .message-content {
      align-items: flex-start;
    }

    .message-text {
      background: #f5f5f5;
      color: #333;
      border-radius: 16px 16px 16px 4px;
      text-align: left;
    }
  }
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  padding-top: 2px;
}

.message-content {
  display: flex;
  flex-direction: column;
  max-width: 75%;
}

.message-text {
  padding: 12px 16px;
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

.skeleton-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 500px;
}

.positions-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 500px;
  margin-top: 12px;
}
</style>