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

  it('should return undefined for a script', () => {
    const value = new URL(
      'https://mlxwx3bywoz1.i.optimole.com/js-lib/v2/latest/optimole_lib.min.js',
    )

    expect(unwrapOptimole(value)).toBeUndefined()
  })
})
