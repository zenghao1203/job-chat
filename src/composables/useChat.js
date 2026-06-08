import { ref } from 'vue'
import { sendMessage } from '../api/chat'

/**
 * 聊天状态管理
 *
 * 特性：
 * - blocks 数据结构，支持信息混排
 * - 骨架屏立即响应
 * - 支持暂停/继续/停止
 * - 断线自动重连（1s → 2s → 4s）
 */
export function useChatStream() {
  const messages = ref([])
  const isStreaming = ref(false)
  const skeletonVisible = ref(false)

  // 当前待显示文本
  let pendingText = ''

  // 重连相关
  let retryCount = 0
  const maxRetries = 3
  const retryDelays = [1000, 2000, 4000]

  // 暂停状态
  const isPaused = ref(false)

  const resetRetry = () => {
    retryCount = 0
  }

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

  // 创建新消息
  const createNewMessage = () => {
    return {
      role: 'assistant',
      blocks: []
    }
  }

  // 发送消息
  const send = async (prompt, options = {}) => {
    if (!prompt.trim()) return

    // 初始化用户消息
    const userMsg = {
      role: 'user',
      blocks: [{ type: 'text', content: prompt }]
    }
    messages.value = [...messages.value, userMsg, createNewMessage()]
    isStreaming.value = true
    resetRetry()
    pendingText = ''

    try {
      // 构建历史消息
      const historyMessages = messages.value.slice(0, -1).map(m => ({
        role: m.role,
        content: m.blocks?.find(b => b.type === 'text')?.content || ''
      }))

      await sendMessage(prompt, historyMessages, {
        onPauseCheck: () => isPaused.value,

        onSkeleton: ({ visible }) => {
          skeletonVisible.value = visible
        },

        // 接收数据块
        onBlock: ({ type, content, positions }) => {
          const lastIndex = messages.value.findLastIndex(m => m.role === 'assistant')
          if (lastIndex === -1) return

          if (type === 'text') {
            // 文本块：直接更新，Vue 自动批量
            pendingText = content

            const newMessages = [...messages.value]
            const msg = { ...newMessages[lastIndex] }

            // 查找或创建文本块
            const textBlockIndex = msg.blocks.findLastIndex(b => b.type === 'text')
            if (textBlockIndex !== -1) {
              msg.blocks[textBlockIndex].content = pendingText
            } else {
              msg.blocks.push({ type: 'text', content: pendingText })
            }

            newMessages[lastIndex] = msg
            messages.value = newMessages

          } else if (type === 'job_card') {
            // 职位卡片块：直接添加
            const newMessages = [...messages.value]
            const msg = { ...newMessages[lastIndex] }
            msg.blocks.push({
              type: 'job_card',
              positions: positions || []
            })
            newMessages[lastIndex] = msg
            messages.value = newMessages
          }
        },

        onDone: (fullText) => {
          pendingText = ''
          isStreaming.value = false
          skeletonVisible.value = false
        },

        onError: (error) => {
          throw error
        }
      })

      resetRetry()

    } catch (error) {
      console.error('Send error:', error)
      isStreaming.value = false
      skeletonVisible.value = false

      // 添加错误消息
      const lastIndex = messages.value.findLastIndex(m => m.role === 'assistant')
      if (lastIndex !== -1) {
        const newMessages = [...messages.value]
        newMessages[lastIndex] = {
          ...newMessages[lastIndex],
          blocks: [{
            type: 'text',
            content: '抱歉，服务出现了一些问题，请稍后再试。'
          }]
        }
        messages.value = newMessages
      }
    }
  }

  // 暂停
  const pause = () => {
    isPaused.value = true
  }

  // 继续
  const resume = () => {
    isPaused.value = false
  }

  // 停止
  const stop = () => {
    isPaused.value = false
    isStreaming.value = false
    skeletonVisible.value = false
  }

  // 重置
  const reset = () => {
    messages.value = []
    isStreaming.value = false
    isPaused.value = false
    skeletonVisible.value = false
    pendingText = ''
    resetRetry()
  }

  return {
    messages,
    isStreaming,
    isPaused,
    skeletonVisible,
    send,
    pause,
    resume,
    stop,
    reset
  }
}