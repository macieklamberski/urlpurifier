import { describe, expect, it } from 'bun:test'
import { unwrapSamuraiClick } from './samuraiClick.js'

describe('unwrapSamuraiClick', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://www.samuraiclick.com/aclk?bid=160&mid=12019&aid=9864&target=http%3A%2F%2Fwww.example.com%2Fcolumn%2F134%2F',
    )
    const expected = 'http://www.example.com/column/134/'

    expect(unwrapSamuraiClick(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('http://www.samuraiclick.com/aclk?bid=160&mid=12019&aid=9864')

    expect(unwrapSamuraiClick(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'http://www.samuraiclick.com/login?target=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapSamuraiClick(value)).toBeUndefined()
  })
})
