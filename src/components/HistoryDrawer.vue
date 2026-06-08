<template>
  <Teleport to="body">
    <!-- 遮罩层 -->
    <Transition name="fade">
      <div v-if="visible" class="drawer-overlay" @click="$emit('close')"></div>
    </Transition>

    <!-- 抽屉 -->
    <Transition name="slide">
      <div v-if="visible" class="history-drawer">
        <div class="drawer-header">
          <h2 class="drawer-title">历史对话</h2>
          <button class="close-btn" @click="$emit('close')">×</button>
        </div>

        <div class="drawer-search">
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索历史记录..."
            class="search-input"
          />
        </div>

        <div class="drawer-content" ref="listRef">
          <div v-if="filteredSessions.length === 0" class="empty-state">
            <span v-if="searchKeyword">没有找到匹配的历史</span>
            <span v-else>暂无历史对话</span>
          </div>

          <!-- 虚拟列表 -->
          <RecycleScroller
            v-else
            class="session-list"
            :items="filteredSessions"
            :item-size="72"
            key-field="id"
            v-slot="{ item }"
          >
            <div
              class="session-item"
              :class="{ active: item.id === currentSessionId }"
              @click="selectSession(item)"
            >
              <div class="session-icon">💬</div>
              <div class="session-info">
                <div class="session-title">{{ getSessionTitle(item) }}</div>
                <div class="session-time">{{ formatTime(item.updatedAt) }}</div>
              </div>
              <button class="delete-btn" @click.stop="deleteSession(item.id)">×</button>
            </div>
          </RecycleScroller>
        </div>

        <div class="drawer-footer">
          <button class="clear-all-btn" @click="clearAllSessions">清空全部</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { RecycleScroller } from 'vue-virtual-scroller'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  sessions: {
    type: Array,
    default: () => []
  },
  currentSessionId: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['close', 'select', 'delete', 'clear-all'])

const searchKeyword = ref('')
const listRef = ref(null)

const filteredSessions = computed(() => {
  if (!searchKeyword.value.trim()) {
    return props.sessions
  }
  const keyword = searchKeyword.value.toLowerCase()
  return props.sessions.filter(session => {
    const title = getSessionTitle(session).toLowerCase()
    return title.includes(keyword)
  })
})

function getSessionTitle(session) {
  if (session.title) return session.title
  // 从第一条用户消息提取标题
  const firstUserMsg = session.messages.find(m => m.role === 'user')
  if (firstUserMsg) {
    return firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '')
  }
  return '新对话'
}

function formatTime(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)} 天前`

  return `${date.getMonth() + 1}/${date.getDate()}`
}

function selectSession(session) {
  emit('select', session)
}

function deleteSession(id) {
  emit('delete', id)
}

function clearAllSessions() {
  if (confirm('确定要清空全部历史对话吗？')) {
    emit('clear-all')
  }
}
</script>

<style lang="scss" scoped>
.history-drawer {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: 300px;
  background: #fff;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 20px rgba(0, 0, 0, 0.1);
}

.drawer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 1000;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;

  .drawer-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  .close-btn {
    width: 28px;
    height: 28px;
    border: none;
    background: #f5f5f5;
    border-radius: 50%;
    font-size: 18px;
    color: #666;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      background: #e8e8e8;
    }
  }
}

.drawer-search {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;

  .search-input {
    width: 100%;
    padding: 10px 14px;
    border: 1px solid #e8e8e8;
    border-radius: 8px;
    font-size: 13px;
    outline: none;
    transition: border-color 0.2s;

    &:focus {
      border-color: #667eea;
    }

    &::placeholder {
      color: #bbb;
    }
  }
}

.drawer-content {
  flex: 1;
  overflow: hidden;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
  color: #999;
  font-size: 14px;
}

.session-list {
  height: 100%;
}

.session-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s;
  height: 72px;

  &:hover {
    background: #f8f8f8;

    .delete-btn {
      opacity: 1;
    }
  }

  &.active {
    background: #f0f5ff;

    .session-title {
      color: #667eea;
    }
  }

  .session-icon {
    font-size: 24px;
    flex-shrink: 0;
  }

  .session-info {
    flex: 1;
    min-width: 0;

    .session-title {
      font-size: 14px;
      color: #333;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-bottom: 4px;
    }

    .session-time {
      font-size: 12px;
      color: #999;
    }
  }

  .delete-btn {
    width: 24px;
    height: 24px;
    border: none;
    background: transparent;
    color: #999;
    font-size: 16px;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.2s;
    flex-shrink: 0;

    &:hover {
      color: #ff4d4f;
    }
  }
}

.drawer-footer {
  padding: 12px 16px;
  border-top: 1px solid #eee;

  .clear-all-btn {
    width: 100%;
    padding: 10px;
    border: 1px solid #ff4d4f;
    background: transparent;
    color: #ff4d4f;
    border-radius: 8px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: #fff1f0;
    }
  }
}

// 过渡动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}
</style>