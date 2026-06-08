import { describe, it, expect } from 'vitest'
import { calculateTotal } from '../price'

describe('calculateTotal', () => {
  // ==================== 正常情况 ====================

  describe('正常情况', () => {
    it('有商品、有折扣', () => {
      const items = [
        { price: 100, quantity: 2 },
        { price: 50, quantity: 1 }
      ]
      const discountRate = 0.1 // 10% 折扣
      // subtotal = 100*2 + 50*1 = 250
      // total = 250 * (1 - 0.1) = 250 * 0.9 = 225
      expect(calculateTotal(items, discountRate)).toBe(225)
    })

    it('单件商品无折扣', () => {
      const items = [{ price: 100, quantity: 1 }]
      expect(calculateTotal(items, 0)).toBe(100)
    })

    it('多件商品无折扣', () => {
      const items = [
        { price: 10, quantity: 5 },
        { price: 20, quantity: 3 },
        { price: 15, quantity: 2 }
      ]
      // 10*5 + 20*3 + 15*2 = 50 + 60 + 30 = 140
      expect(calculateTotal(items, 0)).toBe(140)
    })
  })

  // ==================== 边界情况 ====================

  describe('边界情况', () => {
    it('空数组', () => {
      expect(calculateTotal([], 0)).toBe(0)
    })

    it('空数组带折扣', () => {
      expect(calculateTotal([], 0.5)).toBe(0)
    })

    it('零折扣率', () => {
      const items = [{ price: 100, quantity: 2 }]
      expect(calculateTotal(items, 0)).toBe(200)
    })

    it('折扣率为 1 (100% 折扣)', () => {
      const items = [{ price: 100, quantity: 2 }]
      expect(calculateTotal(items, 1)).toBe(0)
    })

    it('折扣率为 0.5 (50% 折扣)', () => {
      const items = [{ price: 100, quantity: 2 }]
      expect(calculateTotal(items, 0.5)).toBe(100)
    })

    it('商品数量为 1', () => {
      const items = [{ price: 99, quantity: 1 }]
      expect(calculateTotal(items, 0)).toBe(99)
    })

    it('默认无折扣参数', () => {
      const items = [{ price: 50, quantity: 2 }]
      expect(calculateTotal(items)).toBe(100)
    })
  })

  // ==================== 异常情况 ====================

  describe('异常情况', () => {
    it('null 输入', () => {
      expect(calculateTotal(null)).toBe(0)
    })

    it('undefined 输入', () => {
      expect(calculateTotal(undefined)).toBe(0)
    })

    it('负数价格', () => {
      const items = [{ price: -10, quantity: 2 }]
      expect(calculateTotal(items, 0)).toBe(-20)
    })

    it('零价格商品', () => {
      const items = [{ price: 0, quantity: 5 }]
      expect(calculateTotal(items, 0)).toBe(0)
    })

    it('零数量商品', () => {
      const items = [{ price: 100, quantity: 0 }]
      expect(calculateTotal(items, 0)).toBe(0)
    })

    it('负数折扣率', () => {
      const items = [{ price: 100, quantity: 1 }]
      // 负数折扣率 = 加价，100 * (1 - (-0.1)) = 100 * 1.1 = 110
      expect(calculateTotal(items, -0.1)).toBeCloseTo(110, 5)
    })

    it('折扣率超过 1', () => {
      const items = [{ price: 100, quantity: 1 }]
      // 超额折扣会产生负数，100 * (1 - 1.5) = 100 * (-0.5) = -50
      expect(calculateTotal(items, 1.5)).toBe(-50)
    })

    it('混合正负价格', () => {
      const items = [
        { price: 50, quantity: 2 },
        { price: -20, quantity: 1 }
      ]
      // 50*2 + (-20)*1 = 100 - 20 = 80
      expect(calculateTotal(items, 0)).toBe(80)
    })
  })

  // ==================== 特殊边界 ====================

  describe('特殊边界', () => {
    it('超大数据', () => {
      const items = [{ price: 999999, quantity: 999 }]
      // 999999 * 999 = 998999001
      expect(calculateTotal(items, 0)).toBe(998999001)
    })

    it('小数价格', () => {
      const items = [{ price: 0.01, quantity: 100 }]
      expect(calculateTotal(items, 0)).toBeCloseTo(1, 5)
    })

    it('多个商品混合边界', () => {
      const items = [
        { price: 0, quantity: 1 },
        { price: 100, quantity: 0 },
        { price: 50, quantity: 2 }
      ]
      // (0*1) + (100*0) + (50*2) = 0 + 0 + 100 = 100
      // * 0.9 (10% discount) = 90
      expect(calculateTotal(items, 0.1)).toBeCloseTo(90, 5)
    })
  })
})
