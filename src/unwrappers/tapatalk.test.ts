import { describe, expect, it } from 'bun:test'
import { unwrapTapatalk } from './tapatalk.js'

describe('unwrapTapatalk', () => {
  it('should extract the encoded target of a topic link', () => {
    const value = new URL(
      'https://r.tapatalk.com/shareLink/topic?share_fid=69584&share_tid=46633&url=https%3A%2F%2Fwww%2Eexample%2Ecom%2Fforum%2Fviewtopic%2Ephp%3Ft%3D46633&share_type=t&link_source=app',
    )
    const expected = 'https://www.example.com/forum/viewtopic.php?t=46633'

    expect(unwrapTapatalk(value)).toBe(expected)
  })

  it('should extract the raw target of a topic link', () => {
    const value = new URL(
      'https://r.tapatalk.com/shareLink/topic?url=https://www.example.com/forum/topic/259013-green-rebel/&share_tid=259013&share_fid=34560&share_type=t&link_source=app',
    )
    const expected = 'https://www.example.com/forum/topic/259013-green-rebel/'

    expect(unwrapTapatalk(value)).toBe(expected)
  })

  it('should extract the target of a link without the topic segment', () => {
    const value = new URL(
      'https://r.tapatalk.com/shareLink?url=https%3A%2F%2Fwww%2Eexample%2Ecom%2Fforums%2Fshowthread%2Ephp%3Ft%3D305810&share_tid=305810&share_fid=11158&share_type=t',
    )
    const expected = 'https://www.example.com/forums/showthread.php?t=305810'

    expect(unwrapTapatalk(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('https://r.tapatalk.com/shareLink/topic?share_fid=69584&share_tid=46633')

    expect(unwrapTapatalk(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://r.tapatalk.com/about?url=https%3A%2F%2Fwww.example.com%2Fforum')

    expect(unwrapTapatalk(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'https://www.example.com/shareLink/topic?url=https%3A%2F%2Fwww.example.org%2Fforum',
    )

    expect(unwrapTapatalk(value)).toBeUndefined()
  })
})
