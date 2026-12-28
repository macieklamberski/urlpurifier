import { describe, expect, it } from 'bun:test'
import { unwrapStartpageImage } from './startpageImage.js'

describe('unwrapStartpageImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://www.startpage.com/av/proxy-image?piurl=https%3A%2F%2Fi.ibb.co%2F7YdcrB0%2Fvlcsnap-2021-05-04-13h03m53s226.png&sp=1782169947T5b82f57bcead1ec1e8637462d5c81c2ab4cefc4749cb96330c473062d212e319',
    )
    const expected = 'https://i.ibb.co/7YdcrB0/vlcsnap-2021-05-04-13h03m53s226.png'

    expect(unwrapStartpageImage(value)).toBe(expected)
  })

  it('should extract the source of the anonymous view', () => {
    const value = new URL(
      'https://us-browse.startpage.com/av/anon-image?piurl=https%3A%2F%2Fexample.com%2Fphoto.jpg&sp=1657677411T4f4da0f75ff63b5e80d03f13b30fad6af02fc83fc8191944c57e0e668d2435e7',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapStartpageImage(value)).toBe(expected)
  })

  it('should extract the source of the older form', () => {
    const value = new URL(
      'https://s14-eu5.startpage.com/cgi-bin/serveimage?url=https%3A%2F%2Fexample.com%2Fphoto.jpg&sp=5bd37448f8bd8044fbd7f793a256eff0',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapStartpageImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://www.startpage.com/av/proxy-image?piurl=https%3A%2F%2Fi.ibb.co%2F7YdcrB0%2Fvlcsnap-2021-05-04-13h03m53s226.png&sp=1782169947T5b82f57bcead1ec1e8637462d5c81c2ab4cefc4749cb96330c473062d212e319#top',
    )
    const expected = 'https://i.ibb.co/7YdcrB0/vlcsnap-2021-05-04-13h03m53s226.png'

    expect(unwrapStartpageImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://www.startpage.com/av/proxy-image?sp=1782169947T5b82')

    expect(unwrapStartpageImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://www.startpage.com/do/search?q=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapStartpageImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://example.org/av/proxy-image?piurl=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapStartpageImage(value)).toBeUndefined()
  })
})
