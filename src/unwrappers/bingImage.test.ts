import { describe, expect, it } from 'bun:test'
import { unwrapBingImage } from './bingImage.js'

describe('unwrapBingImage', () => {
  it('should extract the source of a thumbnail', () => {
    const value = new URL(
      'https://th.bing.com/th/id/R.73bb9c5c3fed03f1fdeda6c4aac26730?rik=8zPRRPOmd2xb9g&riu=http%3a%2f%2fexample.com%2fwp-content%2fuploads%2f2013%2f05%2fphoto.jpg&ehk=MpVGMo8kqcN5UcSjsp4VSgd2t8lUDglehlpjA%2bIhKW8%3d&risl=&pid=ImgRaw&r=0',
    )
    const expected = 'http://example.com/wp-content/uploads/2013/05/photo.jpg'

    expect(unwrapBingImage(value)).toBe(expected)
  })

  it('should extract the source of a thumbnail with its id in the query', () => {
    const value = new URL(
      'https://www.bing.com/th?id=OGC.c73427a5f36d82962f3e671d749e3b5b&pid=1.7&rurl=http%3a%2f%2fexample.com%2fphoto.gif&ehk=JAlF2RFC6xh010TRUJTu9A',
    )
    const expected = 'http://example.com/photo.gif'

    expect(unwrapBingImage(value)).toBe(expected)
  })

  it('should extract the source of a gif thumbnail', () => {
    const value = new URL(
      'https://www.bing.com/th/id/OGC.2b571e334ccbc8185288012aa09f202c?o=7&pid=1.7&rm=3&rurl=https%3a%2f%2fexample.com%2fphoto.gif&ehk=TBKbhuB2YuBXuBB4EtCUY8I%2fDVd6xD45Y%2fRf1SMt2Jk%3d',
    )
    const expected = 'https://example.com/photo.gif'

    expect(unwrapBingImage(value)).toBe(expected)
  })

  it('should extract the image of an image page', () => {
    const value = new URL(
      'https://www.bing.com/images/search?view=detailV2&ccid=CDYm7HC3&id=EE895F416C4D7C3A4BE376766D2F514982B92FE2&thid=OIP.CDYm7HC39e5wT7_IJeZgkwHaEx&mediaurl=https%3a%2f%2fexample.com%2fwp-content%2fuploads%2f2017%2f12%2f4-3-1.jpg&exph=463&expw=719&q=4+basic+forces+on+an+aircraft&selectedIndex=7&FORM=IRPRST',
    )
    const expected = 'https://example.com/wp-content/uploads/2017/12/4-3-1.jpg'

    expect(unwrapBingImage(value)).toBe(expected)
  })

  it('should extract the image of an image page on a subdomain', () => {
    const value = new URL(
      'https://uk.bing.com/images/search?view=detailV2&ccid=y88ni8HD&id=A95845AA5926D374124CA788CF12AB4ABA8E341B&mediaurl=https%3a%2f%2fexample.com%2fphoto.png',
    )
    const expected = 'https://example.com/photo.png'

    expect(unwrapBingImage(value)).toBe(expected)
  })

  it('should extract the source of an old thumbnail', () => {
    const value = new URL(
      'http://ts2.mm.bing.net/images/thumbnail.aspx?q=562187284413&id=17f334e31757c33cd53cb99d8eefca60&url=http%3a%2f%2fexample.com%2fphoto.jpg',
    )
    const expected = 'http://example.com/photo.jpg'

    expect(unwrapBingImage(value)).toBe(expected)
  })

  it('should return undefined for a thumbnail without a source', () => {
    const value = new URL(
      'https://th.bing.com/th/id/OIP.xNj6UoXCX1FXrix0146fSQHaFd?pid=ImgDet&rs=1',
    )

    expect(unwrapBingImage(value)).toBeUndefined()
  })

  it('should return undefined for an image search without an image', () => {
    const value = new URL('https://www.bing.com/images/search?q=lighthouse&FORM=HDRSC2')

    expect(unwrapBingImage(value)).toBeUndefined()
  })

  it('should return undefined for a path that only ends in a thumbnail path', () => {
    const value = new URL(
      'https://th.bing.com/x/th/id/R.73bb9c5c?riu=https%3a%2f%2fexample.com%2fphoto.jpg',
    )

    expect(unwrapBingImage(value)).toBeUndefined()
  })

  it('should return undefined for a path past the thumbnail id', () => {
    const value = new URL(
      'https://th.bing.com/th/id/R.73bb9c5c/extra?riu=https%3a%2f%2fexample.com%2fphoto.jpg',
    )

    expect(unwrapBingImage(value)).toBeUndefined()
  })
})
