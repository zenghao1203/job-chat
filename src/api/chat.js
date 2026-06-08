import axios from 'axios'
import positionsData from '../data/positions.json'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000
})

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

class SSEBuffer {
  constructor() {
    this.buffer = ''
    this.frames = []
  }

  push(chunk) {
    this.buffer += chunk
    const lines = this.buffer.split('\n')
    this.buffer = lines.pop() || ''
    for (const line of lines) {
      const frame = this.parseLine(line)
      if (frame) {
        this.frames.push(frame)
      }
    }
  }

  parseLine(line) {
    const match = line.match(/^data:\s*(.*)$/)
    if (!match) return null
    const data = match[1].trim()
    if (!data || data === '[DONE]') return null
    try {
      return JSON.parse(data)
    } catch (e) {
      return null
    }
  }

  drain() {
    const frames = [...this.frames]
    this.frames = []
    return frames
  }

  flush() {
    if (this.buffer) {
      const frame = this.parseLine(`data: ${this.buffer}`)
      if (frame) {
        this.frames.push(frame)
      }
      this.buffer = ''
    }
    return this.drain()
  }
}

function extractQueryFromMessage(message) {
  const query = {
    keyword: '',
    city: '',
    salaryMin: null,
    salaryMax: null
  }

  const cities = ['北京', '上海', '广州', '深圳', '杭州', '南京', '成都', '武汉', '西安', '苏州', '天津', '重庆', '长沙', '郑州', '东莞', '佛山', '青岛', '沈阳', '大连', '厦门']
  for (const city of cities) {
    if (message.includes(city)) {
      query.city = city
      break
    }
  }

  const salaryRangeMatch = message.match(/(\d+)[kK]?(?:到|-|~)?(\d+)?[kK]?/)
  if (salaryRangeMatch) {
    query.salaryMin = parseInt(salaryRangeMatch[1])
    query.salaryMax = salaryRangeMatch[2] ? parseInt(salaryRangeMatch[2]) : null
  }

  if (message.includes('以上') && salaryRangeMatch) {
    query.salaryMin = parseInt(salaryRangeMatch[1])
    query.salaryMax = null
  }
  if (message.includes('以下') && salaryRangeMatch) {
    query.salaryMax = parseInt(salaryRangeMatch[1])
    query.salaryMin = null
  }

  const jobKeywords = [
    '前端', '后端', 'Java', 'Python', 'Go', 'C++', '算法', '测试', '运维',
    '产品经理', '产品运营', 'UI', '设计师', '数据分析师', '数据工程师',
    '架构师', '技术经理', '项目经理', '运营', '策划', '编辑', '客服'
  ]

  for (const keyword of jobKeywords) {
    if (message.includes(keyword)) {
      query.keyword = keyword
      break
    }
  }

  const companies = ['字节跳动', '阿里巴巴', '腾讯', '美团', '网易', '京东', '快手', '滴滴', '小米', 'B站', '抖音']
  for (const company of companies) {
    if (message.includes(company)) {
      query.keyword = company
      break
    }
  }

  return query
}

function filterPositions(query) {
  let filtered = positionsData.positions

  if (query.city) {
    filtered = filtered.filter(p => p.city === query.city)
  }

  if (query.keyword) {
    const keyword = query.keyword
    filtered = filtered.filter(p =>
      p.title.includes(keyword) ||
      p.skills.some(s => s.includes(keyword)) ||
      p.company.includes(keyword)
    )
  }

  if (query.salaryMin !== null) {
    filtered = filtered.filter(p => p.salaryMax >= query.salaryMin)
  }
  if (query.salaryMax !== null) {
    filtered = filtered.filter(p => p.salaryMin <= query.salaryMax)
  }

  return filtered
}

function generateResponseText(query, positions, message) {
  const isJobQuery = query.keyword || query.city || query.salaryMin || query.salaryMax

  if (!isJobQuery) {
    if (message.includes('你好') || message.includes('您好')) {
      return '你好！我是AI招聘助手，可以帮你查找职位、解答求职问题。试试说"帮我找个北京的前端开发"或"杭州的产品经理薪资怎么样"？'
    }
    if (message.includes('谢谢')) {
      return '不客气！还有其他我可以帮你的吗？'
    }
    if (message.includes('前景') || message.includes('怎么样')) {
      return '作为一个AI助手，我可以帮你：\n1. 搜索职位 - 告诉我城市、职位类型、薪资要求\n2. 解答问题 - 关于求职、面试、职业发展的问题\n3. 职位对比 - 对比不同公司的职位\n\n有什么想找的吗？'
    }
    return '我可以帮你查找职位，你可以告诉我：\n- 职位类型（如：前端开发、产品经理）\n- 目标城市（如：北京、上海）\n- 薪资范围（如：20-30k）\n\n试试说"帮我找杭州的Java开发"？'
  }

  if (positions.length === 0) {
    return `抱歉，没有找到符合条件的职位。建议您：\n1. 尝试调整薪资范围\n2. 扩大城市范围\n3. 更换职位类型关键词\n\n试试说"帮我找北京的Java开发"？`
  }

  if (positions.length > 1) {
    return `为您找到 ${positions.length} 个符合条件的职位，以下是精选推荐：`
  }

  return `为您找到1个匹配职位：`
}

class MockSSEStream {
  constructor(message) {
    this.query = extractQueryFromMessage(message)
    this.positions = filterPositions(this.query)
    this.responseText = generateResponseText(this.query, this.positions, message)
    this.isJobQuery = this.query.keyword || this.query.city || this.query.salaryMin || this.query.salaryMax
  }

  /**
   * 使用 async/await 逐步发送数据
   * @param {Function} onPauseCheck - 暂停检查函数
   * @param {Object} callbacks - 回调函数
   */
  async start(onPauseCheck, callbacks) {
    const {
      onSkeleton,
      onBlock,
      onDone
    } = callbacks

    // 只有职位查询才显示骨架屏
    if (this.isJobQuery) {
      onSkeleton({ visible: true, query: this.query })
      await delay(500)
      onSkeleton({ visible: false })
    }

    // 流式发送文本 - 每3个字符一批次
    const batchSize = 3
    for (let i = 0; i < this.responseText.length; i += batchSize) {
      // 暂停检查
      while (onPauseCheck && onPauseCheck()) {
        await delay(100)
      }

      const batchEnd = Math.min(i + batchSize, this.responseText.length)
      const content = this.responseText.slice(0, batchEnd)

      // 发送文本块
      onBlock({
        type: 'text',
        content
      })

      await delay(16) // ~60fps
    }

    // 职位查询才推送卡片块（最多2个）
    if (this.isJobQuery && this.positions.length > 0) {
      onBlock({
        type: 'job_card',
        positions: this.positions.slice(0, 2)
      })
    }

    onDone()
  }
}

/**
 * 发送消息并获取流式响应
 * @param {string} message - 用户消息
 * @param {Array} history - 历史消息
 * @param {Object} callbacks - 回调函数
 */
export async function sendMessage(message, history = [], callbacks = {}) {
  const {
    onBlock = () => {},
    onSkeleton = () => {},
    onDone = () => {},
    onError = () => {},
    onPauseCheck = () => false
  } = callbacks

  const stream = new MockSSEStream(message)

  try {
    await stream.start(onPauseCheck, {
      onSkeleton,
      onBlock,
      onDone: () => onDone(stream.responseText)
    })
  } catch (error) {
    onError(error)
    throw error
  }
}

// SSE Buffer 导出供外部使用
export { SSEBuffer }

export default api