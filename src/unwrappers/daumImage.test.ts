import { describe, expect, it } from 'bun:test'
import { unwrapDaumImage } from './daumImage.js'

describe('unwrapDaumImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://img1.daumcdn.net/thumb/R1280x0/?scode=mtistory2&fname=https%3A%2F%2Fblog.kakaocdn.net%2Fdn%2F08qDL%2FbtsCf7nGSyZ%2FvakfxRaLbB3HCWsQ5wx4f0%2Fimg.png',
    )
    const expected = 'https://blog.kakaocdn.net/dn/08qDL/btsCf7nGSyZ/vakfxRaLbB3HCWsQ5wx4f0/img.png'

    expect(unwrapDaumImage(value)).toBe(expected)
  })

  it('should extract the source on another subdomain', () => {
    const value = new URL(
      'https://image9.daumcdn.net/thumb/R1280x0/?scode=mtistory2&fname=https%3A%2F%2Fblog.kakaocdn.net%2Fdn%2F08qDL%2FbtsCf7nGSyZ%2FvakfxRaLbB3HCWsQ5wx4f0%2Fimg.png',
    )
    const expected = 'https://blog.kakaocdn.net/dn/08qDL/btsCf7nGSyZ/vakfxRaLbB3HCWsQ5wx4f0/img.png'

    expect(unwrapDaumImage(value)).toBe(expected)
  })

  it('should return undefined for a lookalike host', () => {
    const value = new URL(
      'https://img1.daumcdn.net.example.com/thumb/R1280x0/?fname=https%3A%2F%2Fblog.kakaocdn.net%2Fdn%2F08qDL%2FbtsCf7nGSyZ%2FvakfxRaLbB3HCWsQ5wx4f0%2Fimg.png',
    )

    expect(unwrapDaumImage(value)).toBeUndefined()
  })

  it('should return undefined for a path that only ends in the resizer path', () => {
    const value = new URL(
      'https://img1.daumcdn.net/x/thumb/R1280x0/?fname=https%3A%2F%2Fblog.kakaocdn.net%2Fdn%2F08qDL%2FbtsCf7nGSyZ%2FvakfxRaLbB3HCWsQ5wx4f0%2Fimg.png',
    )

    expect(unwrapDaumImage(value)).toBeUndefined()
  })

  it('should return undefined for a path past the options', () => {
    const value = new URL(
      'https://img1.daumcdn.net/thumb/R1280x0/extra?fname=https%3A%2F%2Fblog.kakaocdn.net%2Fdn%2F08qDL%2FbtsCf7nGSyZ%2FvakfxRaLbB3HCWsQ5wx4f0%2Fimg.png',
    )

    expect(unwrapDaumImage(value)).toBeUndefined()
  })
})
