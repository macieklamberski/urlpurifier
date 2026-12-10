import { describe, expect, it } from 'bun:test'
import { unwrapDisqusImage } from './disqusImage.js'

describe('unwrapDisqusImage', () => {
  it('should extract an encoded source', () => {
    const value = new URL(
      'https://a.disquscdn.com/get?url=https%3A%2F%2Fmedia.tenor.com%2Fimages%2F7ac862a970008c0548b4ccdc76c9cc69%2Ftenor.gif&key=Sex_EIwInP4_tbOPBPEqJQ&w=600&h=276',
    )
    const expected = 'https://media.tenor.com/images/7ac862a970008c0548b4ccdc76c9cc69/tenor.gif'

    expect(unwrapDisqusImage(value)).toBe(expected)
  })

  it('should extract a source without size params', () => {
    const value = new URL(
      'https://a.disquscdn.com/get?url=http%3A%2F%2F66.media.tumblr.com%2Fa8dda24c2bdd38bead85f0ca6671e74b%2Ftumblr_inline_o6jyp1FFDN1tl6a8c_500.gif&key=4Cbk7wn2QTTbCAK4jK1nkQ',
    )
    const expected =
      'http://66.media.tumblr.com/a8dda24c2bdd38bead85f0ca6671e74b/tumblr_inline_o6jyp1FFDN1tl6a8c_500.gif'

    expect(unwrapDisqusImage(value)).toBe(expected)
  })

  it('should extract a source on an http link', () => {
    const value = new URL(
      'http://a.disquscdn.com/get?url=http%3A%2F%2Fcs7001.vk.me%2Fc7008%2Fv7008586%2Fdf69%2Fv4Rb8TPpTr0.jpg&key=Ro6UXmDitL3moC5lguIuyw&w=600&h=790.6666666666666',
    )
    const expected = 'http://cs7001.vk.me/c7008/v7008586/df69/v4Rb8TPpTr0.jpg'

    expect(unwrapDisqusImage(value)).toBe(expected)
  })

  it('should keep the query encoded in the source', () => {
    const value = new URL(
      'http://a.disquscdn.com/get?url=https%3A%2F%2Fscontent.xx.fbcdn.net%2Fv%2Ft1.0-9%2F14705907_1794004944201501_7283338800900941562_n.jpg%3Foh%3Df78125ee4c5241f7c98215549ed16876%26oe%3D58989C6A&key=3wBh0dTlDDbf8ocitQoCPA&w=800&h=394',
    )
    const expected =
      'https://scontent.xx.fbcdn.net/v/t1.0-9/14705907_1794004944201501_7283338800900941562_n.jpg?oh=f78125ee4c5241f7c98215549ed16876&oe=58989C6A'

    expect(unwrapDisqusImage(value)).toBe(expected)
  })

  it('should extract a source that is a Disqus upload', () => {
    const value = new URL(
      'http://a.disquscdn.com/get?url=http%3A%2F%2Fa.disquscdn.com%2Fuploads%2Fmediaembed%2Fimages%2F1334%2F7983%2Foriginal.jpg%3Fw%3D800%26h&key=NRHrbFsfnGvyZ4yvbqChTA&w=800&h=560',
    )
    const expected =
      'http://a.disquscdn.com/uploads/mediaembed/images/1334/7983/original.jpg?w=800&h'

    expect(unwrapDisqusImage(value)).toBe(expected)
  })

  it('should extract a source on the c host', () => {
    const value = new URL(
      'https://c.disquscdn.com/get?url=http%3A%2F%2F66.media.tumblr.com%2Fa8dda24c2bdd38bead85f0ca6671e74b%2Ftumblr_inline_o6jyp1FFDN1tl6a8c_500.gif&key=4Cbk7wn2QTTbCAK4jK1nkQ',
    )
    const expected =
      'http://66.media.tumblr.com/a8dda24c2bdd38bead85f0ca6671e74b/tumblr_inline_o6jyp1FFDN1tl6a8c_500.gif'

    expect(unwrapDisqusImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://a.disquscdn.com/get?key=4Cbk7wn2QTTbCAK4jK1nkQ&w=800&h=200')

    expect(unwrapDisqusImage(value)).toBeUndefined()
  })

  it('should return undefined for an upload on the proxy host', () => {
    const value = new URL(
      'http://a.disquscdn.com/uploads/mediaembed/images/1334/7983/original.jpg?w=800&h',
    )

    expect(unwrapDisqusImage(value)).toBeUndefined()
  })

  it('should return undefined for another path carrying a source', () => {
    const value = new URL(
      'https://a.disquscdn.com/uploads/get?url=https%3A%2F%2Fmedia.tenor.com%2Fimages%2F7ac862a970008c0548b4ccdc76c9cc69%2Ftenor.gif&key=Sex_EIwInP4_tbOPBPEqJQ',
    )

    expect(unwrapDisqusImage(value)).toBeUndefined()
  })

  it('should return undefined for the proxy path on another host', () => {
    const value = new URL(
      'https://example.com/get?url=https%3A%2F%2Fmedia.tenor.com%2Fimages%2F7ac862a970008c0548b4ccdc76c9cc69%2Ftenor.gif&key=Sex_EIwInP4_tbOPBPEqJQ',
    )

    expect(unwrapDisqusImage(value)).toBeUndefined()
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://a.disquscdn.com/get?url=https%3A%2F%2Fmedia.tenor.com%2Fimages%2F7ac862a970008c0548b4ccdc76c9cc69%2Ftenor.gif&key=Sex_EIwInP4_tbOPBPEqJQ#top',
    )
    const expected = 'https://media.tenor.com/images/7ac862a970008c0548b4ccdc76c9cc69/tenor.gif'

    expect(unwrapDisqusImage(value)).toBe(expected)
  })
})
