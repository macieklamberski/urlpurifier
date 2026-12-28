import { describe, expect, it } from 'bun:test'
import { unwrapOptimole } from './optimole.js'

describe('unwrapOptimole', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://mlxwx3bywoz1.i.optimole.com/w:auto/h:auto/q:auto/f:best/https://www.example.com/wp-content/uploads/sites/3213/2015/04/photo-61460192.jpg',
    )
    const expected =
      'https://www.example.com/wp-content/uploads/sites/3213/2015/04/photo-61460192.jpg'

    expect(unwrapOptimole(value)).toBe(expected)
  })

  it('should extract the source after a cache key on the host of another site', () => {
    const value = new URL(
      'https://mlhcjmkfsuw8.i.optimole.com/cb:bC5w.3a81e/w:862/h:560/q:mauto/f:best/https://example.com/wp-content/uploads/2020/04/photo-1000-600.jpg',
    )
    const expected = 'https://example.com/wp-content/uploads/2020/04/photo-1000-600.jpg'

    expect(unwrapOptimole(value)).toBe(expected)
  })

  it('should extract the source after a signature', () => {
    const value = new URL(
      'https://mlrqfaw1n0w4.i.optimole.com/ZJOP5_g-AAEWr6-F/w:135/h:135/q:90/https://example.com/wp-content/uploads/wp-user-avatar/wp-user-avatar73a.png',
    )
    const expected = 'https://example.com/wp-content/uploads/wp-user-avatar/wp-user-avatar73a.png'

    expect(unwrapOptimole(value)).toBe(expected)
  })

  it('should keep the query of the source', () => {
    const value = new URL(
      'https://mlrcfotx0grc.i.optimole.com/w:580/h:326/q:mauto/f:best/https://i0.wp.com/www.example.com/wp-content/uploads/2023/03/photo.jpg?resize=580%2C326&ssl=1',
    )
    const expected =
      'https://i0.wp.com/www.example.com/wp-content/uploads/2023/03/photo.jpg?resize=580%2C326&ssl=1'

    expect(unwrapOptimole(value)).toBe(expected)
  })

  it('should return undefined for a picture moved to the storage of Optimole', () => {
    const value = new URL(
      'https://mlze1vycfzup.i.optimole.com/cb:TG5G~7b89/w:auto/h:auto/q:90/process:3026899/id:4643431859e8e8a413f5a130a117bef3/https://example.com/photo.jpg',
    )

    expect(unwrapOptimole(value)).toBeUndefined()
  })

  it('should return undefined for a picture with a watermark', () => {
    const value = new URL(
      'https://mlxwx3bywoz1.i.optimole.com/w:auto/h:auto/q:auto/wm:42:0.5:soea/https://example.com/photo.jpg',
    )

    expect(unwrapOptimole(value)).toBeUndefined()
  })

  it('should return undefined for a script', () => {
    const value = new URL(
      'https://mlxwx3bywoz1.i.optimole.com/js-lib/v2/latest/optimole_lib.min.js',
    )

    expect(unwrapOptimole(value)).toBeUndefined()
  })
})
