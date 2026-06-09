<script setup>
import { ref, watch, onMounted } from 'vue'
import ChatHeader from './components/ChatHeader.vue'
import ChatWindow from './components/ChatWindow.vue'
import InputBar from './components/InputBar.vue'
import HistoryDrawer from './components/HistoryDrawer.vue'
import UserCard from './components/UserCard.vue'
import JobsEntryCard from './components/JobsEntryCard.vue'
import Rating from './components/Rating.vue'
import UserProfileModal from './components/UserProfileModal.vue'
import NotificationCard from './components/NotificationCard.vue'
import { useChatStream } from './composables/useChat'
import { useHistory } from './composables/useHistory'

// 当前视图：home | chat
const currentView = ref('home')

// 评分状态
const jobRating = ref(0)
const ratingLoading = ref(false)

// 弹窗状态
const modalVisible = ref(false)
const currentUser = ref({ name: '张三', username: 'zhangsan', avatar: '', initialFollowing: false })

// Chat 逻辑
const {
  messages,
  isStreaming,
  isPaused,
  skeletonVisible,
  streamingPositions,
  send,
  pause,
  resume,
  stop,
  reset: resetChat
} = useChatStream()

// History 逻辑
const {
  sessions,
  currentSessionId,
  currentSession,
  createSession,
  selectSession,
  deleteSession,
  clearAllSessions,
  updateCurrentSession,
  getOrCreateCurrentSession
} = useHistory()

const drawerVisible = ref(false)

// 初始化
onMounted(() => {
  if (currentSessionId.value && currentSession.value) {
    const savedMessages = currentSession.value.messages
    if (savedMessages.length > 0) {
      savedMessages.forEach(msg => messages.value.push(msg))
    }
  } else {
    getOrCreateCurrentSession()
  }
})

// 切换会话
watch(currentSessionId, (newId) => {
  if (newId && currentSession.value) {
    messages.value = [...currentSession.value.messages]
  } else {
    messages.value = []
  }
})

// 保存消息
watch(messages, (newMessages) => {
  if (newMessages.length > 0) {
    updateCurrentSession(newMessages)
  }
}, { deep: true })

// 进入聊天
const handleEnterChat = () => {
  currentView.value = 'chat'
}

// 返回首页
const handleBackHome = () => {
  currentView.value = 'home'
  createSession()
  resetChat()
}

const handleNewChat = () => {
  createSession()
  resetChat()
}

const handleOpenHistory = () => {
  drawerVisible.value = true
}

const handleSelectSession = (session) => {
  selectSession(session.id)
  currentView.value = 'chat'
}

const handleDeleteSession = (sessionId) => {
  deleteSession(sessionId)
}

const handleClearAllSessions = () => {
  clearAllSessions()
  resetChat()
}

const handlePause = () => {
  pause()
}

const handleResume = () => {
  resume()
}

const handleStop = () => {
  stop()
}

const handleCollect = (position, isCollected) => {
  console.log('收藏职位:', position.title, isCollected ? '已收藏' : '取消收藏')
}

const handleApply = (position) => {
  console.log('投递职位:', position.title)
}
</script>

<template>
  <div class="app-container">
    <!-- ==================== 首页 ==================== -->
    <template v-if="currentView === 'home'">
      <header class="home-header">
        <h1 class="home-title">职位助手</h1>
      </header>

      <main class="home-content">
        <!-- 求职入口卡片 -->
        <JobsEntryCard
          title="AI 智能求职助手"
          description="告诉我你想找什么工作，AI 帮你精准推荐"
          @click="handleEnterChat"
        />

        <!-- 用户信息卡片 -->
        <UserCard
          name="张三"
          username="zhangsan"
          avatar=""
          @follow="(u) => console.log('关注', u)"
          @more="() => console.log('更多操作')"
          @show-profile="modalVisible = true"
        />

        <!-- 评分组件 -->
        <div class="rating-section">
          <h3 class="rating-title">满意度评分</h3>
          <Rating v-model="jobRating" :id="1" :loading="ratingLoading" />
          <p class="rating-hint">点击星星评分</p>
        </div>

        <!-- 通知卡片 -->
        <NotificationCard
          name="Jerome Bell"
          username="whitefish664"
          time="2 hours ago"
          @follow="() => console.log('Follow clicked')"
        />
      </main>
    </template>

    <!-- ==================== 聊天页 ==================== -->
    <template v-else>
      <ChatHeader
        :is-loading="isStreaming"
        :is-paused="isPaused"
        :show-back="true"
        @back="handleBackHome"
        @new-chat="handleNewChat"
        @open-history="handleOpenHistory"
        @pause="handlePause"
        @resume="handleResume"
        @stop="handleStop"
      />
      <ChatWindow
        :messages="messages"
        :is-loading="isStreaming"
        :skeleton-visible="skeletonVisible"
        :streaming-positions="streamingPositions"
        @send="send"
        @collect="handleCollect"
        @apply="handleApply"
      />
      <InputBar :disabled="isStreaming" @send="send" />
    </template>

    <HistoryDrawer
      :visible="drawerVisible"
      :sessions="sessions"
      :current-session-id="currentSessionId"
      @close="drawerVisible = false"
      @select="handleSelectSession"
      @delete="handleDeleteSession"
      @clear-all="handleClearAllSessions"
    />

    <UserProfileModal
      :visible="modalVisible"
      :name="currentUser.name"
      :username="currentUser.username"
      :avatar="currentUser.avatar"
      :initial-following="currentUser.initialFollowing"
      @close="modalVisible = false"
      @follow="(u) => console.log('弹窗关注', u)"
      @unfollow="(u) => console.log('弹窗取消关注', u)"
    />
  </div>
</template>

<style lang="scss">
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: #f5f7fa;
}

.app-container {
  width: 100%;
  max-width: 800px;
  height: 100vh;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  background: #fff;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.05);
  position: relative;
}

// ==================== 首页样式 ====================

.home-header {
  padding: 24px 20px 16px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}

.home-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.home-content {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.rating-section {
  padding: 16px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  text-align: center;
}

.rating-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px;
}

.rating-hint {
  font-size: 12px;
  color: #999;
  margin: 8px 0 0;
}
</style>