import { describe, expect, it } from 'bun:test'
import { unwrapWpcomWidgets } from './wpcomWidgets.js'

describe('unwrapWpcomWidgets', () => {
  it('should extract the player from the src param', () => {
    const value = new URL(
      'https://wpcomwidgets.com/?src=http%3A%2F%2Fwww.ivoox.com%2Fplayerivoox_ee_2247176_1.html&width=240&height=133&_tag=gigya&_hash=f30f7ad3d17720d696603b7ddd11c85b',
    )
    const expected = 'http://www.ivoox.com/playerivoox_ee_2247176_1.html'

    expect(unwrapWpcomWidgets(value)).toBe(expected)
  })

  it('should extract the player when src follows the size params', () => {
    const value = new URL(
      'https://wpcomwidgets.com/?width=477&height=510&src=http%3A%2F%2Fstatic.slidesharecdn.com%2Fswf%2Fdoc_player.swf%3Fdoc%3Dcomunicado-110517160345-phpapp01%26stripped_title%3Dcomunicado&quality=high&wmode=tranparent&_tag=gigya&_hash=4e4fd3b79084a82385aba660f83bf024',
    )
    const expected =
      'http://static.slidesharecdn.com/swf/doc_player.swf?doc=comunicado-110517160345-phpapp01&stripped_title=comunicado'

    expect(unwrapWpcomWidgets(value)).toBe(expected)
  })

  it('should extract a twice-encoded player', () => {
    const value = new URL(
      'https://wpcomwidgets.com/?src=http%253A%252F%252Fvideo.rutube.ru%252Fc7cadcdf05ecd5edb6b22745663ab1db&_tag=gigya',
    )
    const expected = 'http://video.rutube.ru/c7cadcdf05ecd5edb6b22745663ab1db'

    expect(unwrapWpcomWidgets(value)).toBe(expected)
  })

  it('should extract the player when flashvars is empty', () => {
    const value = new URL(
      'https://wpcomwidgets.com/?src=http%3A%2F%2Fwww.ivoox.com%2Fplayerivoox_ee_2247176_1.html&flashvars=&width=240&height=133&_tag=gigya&_hash=f30f7ad3d17720d696603b7ddd11c85b',
    )
    const expected = 'http://www.ivoox.com/playerivoox_ee_2247176_1.html'

    expect(unwrapWpcomWidgets(value)).toBe(expected)
  })

  it('should return undefined when the frame carries flashvars', () => {
    const value = new URL(
      'https://wpcomwidgets.com/?width=320&height=20&src=http%3A%2F%2Fwww.example.com%2Fswf%2Fjwplayer44.swf&flashvars=file%3D3055619_stnd.mp3&_tag=gigya&_hash=668922c4d7ff8b07cf3bbcb2cb57b4b1',
    )

    expect(unwrapWpcomWidgets(value)).toBeUndefined()
  })

  it('should return undefined for a src that is not a web url', () => {
    const value = new URL(
      'https://wpcomwidgets.com/?src=javascript%3Aalert(1)&width=240&height=133',
    )

    expect(unwrapWpcomWidgets(value)).toBeUndefined()
  })

  it('should return undefined without a src param', () => {
    const value = new URL('https://wpcomwidgets.com/?width=480&height=270')

    expect(unwrapWpcomWidgets(value)).toBeUndefined()
  })

  it('should return undefined for an empty src param', () => {
    const value = new URL('https://wpcomwidgets.com/?src=&width=480')

    expect(unwrapWpcomWidgets(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'https://wpcomwidgets.com/render/?src=http%3A%2F%2Fwww.youtube.com%2Fv%2FdQw4w9WgXcQ',
    )

    expect(unwrapWpcomWidgets(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'https://wpcomwidgetsx.com/?src=http%3A%2F%2Fwww.youtube.com%2Fv%2FdQw4w9WgXcQ',
    )

    expect(unwrapWpcomWidgets(value)).toBeUndefined()
  })
})
