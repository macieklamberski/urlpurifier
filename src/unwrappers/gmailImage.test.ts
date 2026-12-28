import { describe, expect, it } from 'bun:test'
import { unwrapperHosts } from '../utils/factories.js'
import { unwrapGmailImage } from './gmailImage.js'

describe('unwrapGmailImage', () => {
  it('should extract the source of a proxy url', () => {
    const value = new URL(
      'https://ci4.googleusercontent.com/proxy/S-dHl8yok1VyfHcOyxzznAg3aNqHFvTA8KX4ah1-x__CZS5VHYsR1LTXedSkKb44fIvJHYc_m52Ufr5HBOjT8e5UdHLZ2D6SkXbGG87Z--8=s0-d-e1-ft#https://example.com/wp-content/uploads/2019/11/THMN-1024x581.png',
    )
    const expected = 'https://example.com/wp-content/uploads/2019/11/THMN-1024x581.png'

    expect(unwrapGmailImage(value)).toBe(expected)
  })

  it('should extract the source of a meips url', () => {
    const value = new URL(
      'https://ci3.googleusercontent.com/meips/ADKq_NYcaeNp0JpB1eOkrJGUyT9VdY761Tx194pC5FX718IkwmpGjCs5gwdQTXJmYFOTA2p780AxVJQ6n0IzZQyuY139_czJx3gWcN1ufvXumgRejftGl_IZ2yGHhxCM-8iDGTXV=s0-d-e1-ft#https://paper.dropboxstatic.com/static/img/ace/emoji/1f9e0.png?version=8.0.0',
    )
    const expected = 'https://paper.dropboxstatic.com/static/img/ace/emoji/1f9e0.png?version=8.0.0'

    expect(unwrapGmailImage(value)).toBe(expected)
  })

  it('should keep an http source', () => {
    const value = new URL(
      'https://ci6.googleusercontent.com/proxy/mlWniePphZbLWJIbQDaFsdHBS2biOw6UAFth2vBxHF-6NcQi1hzRtG53qSkSZ6MnVbgLofn4eYFKuFc4x80SaLp0RKlRgYX65cEEl83aF6eCTKWxaFctMKt4xd-c4nXWe_YNm-jvpoo=s0-d-e1-ft#http://uua874.imgus11.com/public/93bb27733d3e4e76583f75474188519a.jpg',
    )
    const expected = 'http://uua874.imgus11.com/public/93bb27733d3e4e76583f75474188519a.jpg'

    expect(unwrapGmailImage(value)).toBe(expected)
  })

  it('should keep an escape in the source as written', () => {
    const value = new URL(
      'https://ci5.googleusercontent.com/proxy/abc=s0-d-e1-ft#https://example.com/image.jpg?rect=0%2C0%2C2175%2C1791&w=170',
    )
    const expected = 'https://example.com/image.jpg?rect=0%2C0%2C2175%2C1791&w=170'

    expect(unwrapGmailImage(value)).toBe(expected)
  })

  it('should match the path in any case', () => {
    const value = new URL(
      'https://ci3.googleusercontent.com/MEIPS/abc=s0-d-e1-ft#https://example.com/a.png',
    )
    const expected = 'https://example.com/a.png'

    expect(unwrapGmailImage(value)).toBe(expected)
  })

  it('should return undefined without a source after the id', () => {
    const value = new URL(
      'https://ci3.googleusercontent.com/meips/ADKq_NZZBzE3BlvUo5BzYdtuNjWTLFIZWLPJr9hF54S5n5NmUQGc9zJs88dN8IC0XBubdO7ot=w577-h395',
    )

    expect(unwrapGmailImage(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://ci3.googleusercontent.com/other/abc#https://example.com/a.png')

    expect(unwrapGmailImage(value)).toBeUndefined()
  })

  it('should return undefined for the proxy path on another googleusercontent host', () => {
    const value = new URL(
      'https://lh3.googleusercontent.com/proxy/2NbRa4rweAJ7HxIyLp6eK9ipLnh#https://example.com/a.png',
    )

    expect(unwrapGmailImage(value)).toBeUndefined()
  })

  it('should return undefined for a host that only ends in a numbered host', () => {
    const value = new URL('https://xci3.googleusercontent.com/proxy/abc#https://example.com/a.png')

    expect(unwrapGmailImage(value)).toBeUndefined()
  })

  it('should return undefined for a lookalike domain', () => {
    const value = new URL(
      'https://ci3.googleusercontent.com.example.com/proxy/abc#https://example.com/a.png',
    )

    expect(unwrapGmailImage(value)).toBeUndefined()
  })

  it('should register its hosts so the host index skips it on other hosts', () => {
    expect(unwrapperHosts.has(unwrapGmailImage)).toBe(true)
  })
})
