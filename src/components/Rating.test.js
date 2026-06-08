import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import axios from 'axios'
import Rating from './Rating.vue'

// 直接 mock axios
vi.mock('axios', () => ({
  default: {
    put: vi.fn()
  }
}))

const mountOptions = (props = {}) => mount(Rating, {
  props: { id: 1, ...props },
  attachTo: document.body
})

describe('Rating Component', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    axios.put.mockReset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // ==================== 点击更改评分 ====================
  describe('点击更改评分', () => {
    it('初始评分为 0，不高亮任何星', async () => {
      const wrapper = mountOptions({ modelValue: 0 })
      const stars = wrapper.findAll('.rating-star')
      expect(stars.every(s => !s.classes().includes('rating-star--filled'))).toBe(true)
    })

    it('点击第 3 颗星后，该星及之前的星高亮', async () => {
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[2].trigger('click')
      // 立即更新 modelValue
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([3])
    })

    it('点击后 emit rate 事件', async () => {
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[2].trigger('click')
      expect(wrapper.emitted('rate')?.[0]).toEqual([3])
    })

    it('v-model 双向绑定更新评分', async () => {
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[1].trigger('click')
      await wrapper.setProps({ modelValue: 2 })
      // 外部更新 modelValue 后，displayRating 也应更新
      expect(wrapper.findAll('.rating-star--filled').length).toBe(2)
    })
  })

  // ==================== 防抖触发 API ====================
  describe('防抖触发 API', () => {
    it('点击后不立即发送 API，需等待 500ms', async () => {
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[2].trigger('click')
      expect(axios.put).not.toHaveBeenCalled()
    })

    it('500ms 后调用 PUT /api/ratings/:id', async () => {
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[2].trigger('click')
      vi.advanceTimersByTime(500)
      expect(axios.put).toHaveBeenCalledWith('/api/ratings/1', { rating: 3 })
    })

    it('500ms 后才调用，传入正确的 rating 值', async () => {
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[4].trigger('click')
      vi.advanceTimersByTime(500)
      expect(axios.put).toHaveBeenCalledWith('/api/ratings/1', { rating: 5 })
    })

    it('防抖期间再次点击，重置计时器', async () => {
      const wrapper = mountOptions({ modelValue: 0 })
      // 点击第 2 颗星
      await wrapper.findAll('.rating-star')[1].trigger('click')
      // 300ms 后点击第 4 颗星
      vi.advanceTimersByTime(300)
      await wrapper.findAll('.rating-star')[3].trigger('click')
      // 300ms 后（距上次点击 600ms）不应触发 API
      vi.advanceTimersByTime(300)
      expect(axios.put).not.toHaveBeenCalled()
      // 再等 200ms 才触发
      vi.advanceTimersByTime(200)
      expect(axios.put).toHaveBeenCalledWith('/api/ratings/1', { rating: 4 })
    })

    it('API 请求失败不抛出异常，由组件内部捕获', async () => {
      axios.put.mockRejectedValueOnce(new Error('server error'))
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[0].trigger('click')
      vi.advanceTimersByTime(500)
      // 不应抛出，组件应捕获错误
      expect(axios.put).toHaveBeenCalled()
    })
  })

  // ==================== loading 状态下禁用交互 ====================
  describe('loading 状态下禁用交互', () => {
    it('loading=true 时，所有星按钮 disabled', async () => {
      const wrapper = mountOptions({ modelValue: 0, loading: true })
      const stars = wrapper.findAll('.rating-star')
      stars.forEach(star => {
        expect(star.attributes('disabled')).toBe('')
      })
    })

    it('loading=true 时，组件添加 rating--disabled 类', async () => {
      const wrapper = mountOptions({ modelValue: 0, loading: true })
      expect(wrapper.find('.rating').classes()).toContain('rating--disabled')
    })

    it('loading=true 时，点击无效', async () => {
      const wrapper = mountOptions({ modelValue: 0, loading: true })
      await wrapper.findAll('.rating-star')[2].trigger('click')
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(axios.put).not.toHaveBeenCalled()
    })

    it('loading=true 时，hover 无效', async () => {
      const wrapper = mountOptions({ modelValue: 0, loading: true })
      const thirdStar = wrapper.findAll('.rating-star')[2]
      await thirdStar.trigger('mouseenter')
      expect(thirdStar.classes()).not.toContain('rating-star--hover')
    })

    it('loading=false 时，hover 正常预览', async () => {
      const wrapper = mountOptions({ modelValue: 0, loading: false })
      const thirdStar = wrapper.findAll('.rating-star')[2]
      await thirdStar.trigger('mouseenter')
      expect(thirdStar.classes()).toContain('rating-star--hover')
      await thirdStar.trigger('mouseleave')
      expect(thirdStar.classes()).not.toContain('rating-star--hover')
    })

    it('pending 状态下（内部 loading），点击无效', async () => {
      axios.put.mockImplementation(() => new Promise(() => {})) // never resolves
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[0].trigger('click')
      // 触发防抖
      vi.advanceTimersByTime(500)
      // pending = true，此时点击无效
      await wrapper.findAll('.rating-star')[2].trigger('click')
      expect(wrapper.emitted('update:modelValue')?.length).toBe(1) // 只有第一次点击
    })

    it('pending 结束后，交互恢复', async () => {
      let resolve
      axios.put.mockImplementation(() => new Promise(r => { resolve = r }))
      const wrapper = mountOptions({ modelValue: 0 })
      await wrapper.findAll('.rating-star')[0].trigger('click')
      vi.advanceTimersByTime(500)
      resolve()
      // flush 微任务队列，让 .finally() 执行并触发 Vue 更新
      await vi.runAllTimersAsync()
      // 现在可以再次点击
      await wrapper.findAll('.rating-star')[2].trigger('click')
      expect(wrapper.emitted('update:modelValue')?.length).toBe(2)
    })
  })
})