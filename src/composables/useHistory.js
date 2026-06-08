import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'job-chat-sessions'

// 单例模式 - 全局共享状态
const sessions = ref([])
const currentSessionId = ref(null)

// 从 localStorage 加载
function loadFromStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const data = JSON.parse(stored)
      sessions.value = data.sessions || []
      currentSessionId.value = data.currentSessionId || null
    }
  } catch (e) {
    console.error('Failed to load sessions:', e)
  }
}

// 保存到 localStorage
function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      sessions: sessions.value,
      currentSessionId: currentSessionId.value
    }))
  } catch (e) {
    console.error('Failed to save sessions:', e)
  }
}

// 初始化
loadFromStorage()

// 监听变化自动保存
watch([sessions, currentSessionId], () => {
  saveToStorage()
}, { deep: true })

export function useHistory() {
  // 当前会话
  const currentSession = computed(() => {
    if (!currentSessionId.value) return null
    return sessions.value.find(s => s.id === currentSessionId.value) || null
  })

  // 创建新会话
  function createSession() {
    const newSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title: '',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    sessions.value.unshift(newSession)
    currentSessionId.value = newSession.id
    return newSession
  }

  // 选择会话
  function selectSession(sessionId) {
    const session = sessions.value.find(s => s.id === sessionId)
    if (session) {
      currentSessionId.value = sessionId
      return session
    }
    return null
  }

  // 删除会话
  function deleteSession(sessionId) {
    const index = sessions.value.findIndex(s => s.id === sessionId)
    if (index !== -1) {
      sessions.value.splice(index, 1)
      if (currentSessionId.value === sessionId) {
        currentSessionId.value = sessions.value[0]?.id || null
      }
    }
  }

  // 清空全部
  function clearAllSessions() {
    sessions.value = []
    currentSessionId.value = null
  }

  // 更新会话消息
  function updateCurrentSession(messages) {
    if (!currentSessionId.value) return

    const session = sessions.value.find(s => s.id === currentSessionId.value)
    if (session) {
      session.messages = messages
      session.updatedAt = Date.now()

      // 更新标题（如果还没有的话）
      if (!session.title) {
        const firstUserMsg = messages.find(m => m.role === 'user')
        if (firstUserMsg) {
          session.title = firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '')
        }
      }

      // 将当前会话移到最前面
      const index = sessions.value.findIndex(s => s.id === currentSessionId.value)
      if (index > 0) {
        const [item] = sessions.value.splice(index, 1)
        sessions.value.unshift(item)
      }
    }
  }

  // 添加单条消息到当前会话
  function addMessage(message) {
    if (!currentSessionId.value) {
      createSession()
    }

    const session = sessions.value.find(s => s.id === currentSessionId.value)
    if (session) {
      session.messages.push(message)
      session.updatedAt = Date.now()
    }
  }

  // 获取/创建当前会话
  function getOrCreateCurrentSession() {
    if (!currentSessionId.value || !sessions.value.find(s => s.id === currentSessionId.value)) {
      createSession()
    }
    return sessions.value.find(s => s.id === currentSessionId.value)
  }

  return {
    sessions,
    currentSessionId,
    currentSession,
    createSession,
    selectSession,
    deleteSession,
    clearAllSessions,
    updateCurrentSession,
    addMessage,
    getOrCreateCurrentSession
  }
}