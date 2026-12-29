import { describe, expect, it } from 'bun:test'
import { unwrapUrl } from '../clean.js'
import { imageProxyUnwrappers } from '../defaults.js'
import { unwrapImgix } from './imgix.js'

const unwrapAll = (url: string): string | undefined => {
  return unwrapUrl(url, { unwrappers: imageProxyUnwrappers, maxUnwrapDepth: 12 })
}

const pictureUrl =
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fqiita-image-store.s3.ap-northeast-1.amazonaws.com%2F0%2F2982508%2F0109418e-1111-42a3-9898-5677b14e3850.jpeg?ixlib=rb-4.1.1&auto=format&gif-q=60&q=75&w=1400&fit=max&s=4abc3a608902f126d02c892af2e72a41'
const pictureSource =
  'https://qiita-image-store.s3.ap-northeast-1.amazonaws.com/0/2982508/0109418e-1111-42a3-9898-5677b14e3850.jpeg'
const cardUrl =
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fqiita-user-contents.imgix.net%2Fhttps%253A%252F%252Fcdn.qiita.com%252Fassets%252Fpublic%252Fadvent-calendar-ogp-background-7940cd1c8db80a7ec40711d90f43539e.jpg%3Fixlib%3Drb-4.1.1%26w%3D1200%26blend64%3DaHR0cHM6Ly9xaWl0YS11c2VyLXByb2ZpbGUtaW1hZ2VzLmltZ2l4Lm5ldC9odHRwcyUzQSUyRiUyRnFpaXRhLWltYWdlLXN0b3JlLnMzLmFwLW5vcnRoZWFzdC0xLmFtYXpvbmF3cy5jb20lMkYwJTJGMjk4MjUwOCUyRnByb2ZpbGUtaW1hZ2VzJTJGMTc0OTQ5OTc1OD9peGxpYj1yYi00LjEuMSZhcj0xJTNBMSZmaXQ9Y3JvcCZtYXNrPWVsbGlwc2UmYmc9RkZGRkZGJmZtPXBuZzMyJnM9YzczOGZkYjQ4NmY3MjA0MzI2M2IzMjExMTRmMTQyZDM%26blend-x%3D120%26blend-y%3D462%26blend-w%3D90%26blend-h%3D90%26blend-mode%3Dnormal%26mark64%3DaHR0cHM6Ly9xaWl0YS1vcmdhbml6YXRpb24taW1hZ2VzLmltZ2l4Lm5ldC9odHRwcyUzQSUyRiUyRnMzLWFwLW5vcnRoZWFzdC0xLmFtYXpvbmF3cy5jb20lMkZxaWl0YS1vcmdhbml6YXRpb24taW1hZ2UlMkZiYWU2ZDNhMDgyOGMwMTlmZjI1OWNkYjQ3YTg5ODhjOTg2MzYzODlmJTJGb3JpZ2luYWwuanBnJTNGMTU4MzcyMTg2NT9peGxpYj1yYi00LjEuMSZ3PTQ0Jmg9NDQmZml0PWNyb3AmbWFzaz1jb3JuZXJzJmNvcm5lci1yYWRpdXM9OCZiZz1GRkZGRkYmYm9yZGVyPTIlMkNGRkZGRkYmZm09cG5nMzImcz0yZTZmZDNmZTU4ZjI4NDMwMWExYjZlMGM4OWJhOWMxZg%26mark-x%3D186%26mark-y%3D515%26mark-w%3D40%26mark-h%3D40%26s%3D2b3f20aef3b749c8b1882df27603afb3?ixlib=rb-4.1.1&w=1200&fm=jpg&mark64=aHR0cHM6Ly9xaWl0YS11c2VyLWNvbnRlbnRzLmltZ2l4Lm5ldC9-dGV4dD9peGxpYj1yYi00LjEuMSZ3PTk2MCZoPTMyNCZ0eHQ9JUUzJTgxJTk5JUUzJTgxJThEJUUzJTgyJTg0JUUzJTgxJUFEJUUzJTgyJTkzJTIwQXp1cmUlMjAlMjElMjElMjAlRTMlODIlOTIlRTUlQUUlQTMlRTQlQkMlOUQlRTMlODElOTclRTklOUElOEElMjAtMjAyNiUyMCVFNSVCOSVCNCVFNiU4QyVBRiVFMyU4MiU4QSVFOCVCRiU5NCVFMyU4MiU4QS0mdHh0LWFsaWduPWxlZnQlMkN0b3AmdHh0LWNvbG9yPSUyMzNBM0MzQyZ0eHQtZm9udD1IaXJhZ2lubyUyMFNhbnMlMjBXNiZ0eHQtc2l6ZT01NiZ0eHQtcGFkPTAmcz1hMjM0ZThhMzA1OTA0NjUxYzQzNDY2MzU1YzAxYmNhYg&mark-x=120&mark-y=112&blend64=aHR0cHM6Ly9xaWl0YS11c2VyLWNvbnRlbnRzLmltZ2l4Lm5ldC9-dGV4dD9peGxpYj1yYi00LjEuMSZ3PTgzOCZoPTU4JnR4dD0lNDBha3RzbW0mdHh0LWNvbG9yPSUyMzNBM0MzQyZ0eHQtZm9udD1IaXJhZ2lubyUyMFNhbnMlMjBXNiZ0eHQtc2l6ZT0zNiZ0eHQtcGFkPTAmcz0xZjRmZjBiOTdiNDc1NjFlYTBiYjE3NTY2NTEwOWRmMg&blend-x=242&blend-y=454&blend-w=838&blend-h=46&blend-fit=crop&blend-crop=left%2Cbottom&blend-mode=normal&txt64=TWljcm9zb2Z0&txt-x=242&txt-y=539&txt-width=838&txt-clip=end%2Cellipsis&txt-color=%233A3C3C&txt-font=Hiragino%20Sans%20W6&txt-size=28&s=04600ae1d315022357d98299d5730dd1'
const cardFrameUrl =
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.qiita.com%2Fassets%2Fpublic%2Fadvent-calendar-ogp-background-7940cd1c8db80a7ec40711d90f43539e.jpg?ixlib=rb-4.1.1&w=1200&blend64=aHR0cHM6Ly9xaWl0YS11c2VyLXByb2ZpbGUtaW1hZ2VzLmltZ2l4Lm5ldC9odHRwcyUzQSUyRiUyRnFpaXRhLWltYWdlLXN0b3JlLnMzLmFwLW5vcnRoZWFzdC0xLmFtYXpvbmF3cy5jb20lMkYwJTJGMjk4MjUwOCUyRnByb2ZpbGUtaW1hZ2VzJTJGMTc0OTQ5OTc1OD9peGxpYj1yYi00LjEuMSZhcj0xJTNBMSZmaXQ9Y3JvcCZtYXNrPWVsbGlwc2UmYmc9RkZGRkZGJmZtPXBuZzMyJnM9YzczOGZkYjQ4NmY3MjA0MzI2M2IzMjExMTRmMTQyZDM&blend-x=120&blend-y=462&blend-w=90&blend-h=90&blend-mode=normal&mark64=aHR0cHM6Ly9xaWl0YS1vcmdhbml6YXRpb24taW1hZ2VzLmltZ2l4Lm5ldC9odHRwcyUzQSUyRiUyRnMzLWFwLW5vcnRoZWFzdC0xLmFtYXpvbmF3cy5jb20lMkZxaWl0YS1vcmdhbml6YXRpb24taW1hZ2UlMkZiYWU2ZDNhMDgyOGMwMTlmZjI1OWNkYjQ3YTg5ODhjOTg2MzYzODlmJTJGb3JpZ2luYWwuanBnJTNGMTU4MzcyMTg2NT9peGxpYj1yYi00LjEuMSZ3PTQ0Jmg9NDQmZml0PWNyb3AmbWFzaz1jb3JuZXJzJmNvcm5lci1yYWRpdXM9OCZiZz1GRkZGRkYmYm9yZGVyPTIlMkNGRkZGRkYmZm09cG5nMzImcz0yZTZmZDNmZTU4ZjI4NDMwMWExYjZlMGM4OWJhOWMxZg&mark-x=186&mark-y=515&mark-w=40&mark-h=40&s=2b3f20aef3b749c8b1882df27603afb3'

const drawnUrls = [
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?w=600&txt=Hello',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?txt64=SGVsbG8',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?TXT=Hello',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?w=600&txt[1]=Hello',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?txt%5B1%5D=Hello',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?txt64%5B1%5D=SGVsbG8',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?t=Hello',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?mark=%2Flogo.png',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?mark64=L2xvZ28ucG5n',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?m=%2Flogo.png',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?blend=%2Flogo.png',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?blend64=L2xvZ28ucG5n',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?b=%2Flogo.png',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?append=%2Flogo.png',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?lp-replace=%2Flogo.png',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?ai-image-edit=fireplace-fire',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?bg-replace=in%20a%20forest',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?fill=gen&fill-gen-prompt=chair',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?object-removal-prompt=napkins',
]

const styledUrls = [
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?mask=corners&corner-radius=8&bg=FFFFFF&border=2%2CFFFFFF',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?monochrome=ff6598cc&blur=150',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?txt-color=fff&mark-w=40&blend-mode=normal',
  'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?txt=&w=600',
]

describe('unwrapImgix', () => {
  it('should extract an encoded source without the query of the link', () => {
    const value = new URL(pictureUrl)

    expect(unwrapImgix(value)).toBe(pictureSource)
  })

  it('should return undefined for a source on a host that is closed', () => {
    const value = new URL(
      'https://article-image-ix.imgix.net/https%3A%2F%2Fimgix-proxy.n8s.jp%2FDSXZZO2625961029012018000000-PN1-2.jpg?ixlib=js-3.8.0&w=350&h=525',
    )

    expect(unwrapImgix(value)).toBeUndefined()
  })

  it('should keep the query encoded inside the source', () => {
    const value = new URL(
      'https://qiita-organization-images.imgix.net/https%3A%2F%2Fs3-ap-northeast-1.amazonaws.com%2Fqiita-organization-image%2Fbae6d3a0828c019ff259cdb47a8988c98636389f%2Foriginal.jpg%3F1583721865?ixlib=rb-4.1.1&auto=compress%2Cformat&s=0825ac0b4923eea2ccd6fe62a645441b',
    )
    const expected =
      'https://s3-ap-northeast-1.amazonaws.com/qiita-organization-image/bae6d3a0828c019ff259cdb47a8988c98636389f/original.jpg?1583721865'

    expect(unwrapImgix(value)).toBe(expected)
  })

  it('should extract the source of an Eventbrite image', () => {
    const value = new URL(
      'https://img.evbuc.com/https%3A%2F%2Fcdn.evbuc.com%2Fimages%2F895985713%2F167021678578%2F1%2Foriginal.20241110-231039?w=425&auto=format%2Ccompress&q=75&sharp=10&rect=424%2C411%2C425%2C425&s=eb011a2f94dc5c8cbf76cc748b927d8e',
    )
    const expected =
      'https://cdn.evbuc.com/images/895985713/167021678578/1/original.20241110-231039'

    expect(unwrapImgix(value)).toBe(expected)
  })

  it('should extract a source encoded twice', () => {
    const value = new URL(
      'https://qiita-user-contents.imgix.net/https%253A%252F%252Fcdn.example.com%252Fphoto.jpg?w=600',
    )
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapImgix(value)).toBe(expected)
  })

  it('should extract a source with the colon of its scheme raw', () => {
    const value = new URL(
      'https://qiita-user-contents.imgix.net/https:%2F%2Fcdn.example.com%2Fphoto.jpg?w=600',
    )
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapImgix(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(`${pictureUrl}#top`)

    expect(unwrapImgix(value)).toBe(pictureSource)
  })

  it.each(styledUrls)('should extract the source of a styled picture: %s', (url) => {
    const value = new URL(url)
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapImgix(value)).toBe(expected)
  })

  it.each(drawnUrls)('should keep a picture imgix draws on: %s', (url) => {
    const value = new URL(url)

    expect(unwrapImgix(value)).toBeUndefined()
  })

  it('should ignore a drawing param of a source on another host', () => {
    const value = new URL(
      'https://qiita-user-contents.imgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg%3Ftxt%3DHello?w=600',
    )
    const expected = 'https://cdn.example.com/photo.jpg?txt=Hello'

    expect(unwrapImgix(value)).toBe(expected)
  })

  it('should return undefined for a path without a source', () => {
    const value = new URL(
      'https://studio-podplay.imgix.net/img/5cfecdea129a7b4a61a0fc99fa56442c.jpg?w=600',
    )

    expect(unwrapImgix(value)).toBeUndefined()
  })

  it('should return undefined for a source after another path segment', () => {
    const value = new URL(
      'https://qiita-user-contents.imgix.net/img/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg',
    )

    expect(unwrapImgix(value)).toBeUndefined()
  })

  it('should return undefined for a lookalike host', () => {
    const value = new URL('https://exampleimgix.net/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg')

    expect(unwrapImgix(value)).toBeUndefined()
  })

  it('should return undefined for another Eventbrite host', () => {
    const value = new URL('https://cdn.evbuc.com/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg')

    expect(unwrapImgix(value)).toBeUndefined()
  })

  describe('nested in another imgix address', () => {
    it('should keep a title card drawn on both levels', () => {
      const value = cardUrl

      expect(unwrapImgix(new URL(value))).toBeUndefined()
      expect(unwrapAll(value)).toBeUndefined()
    })

    it('should keep the frame of a title card, drawn on its own', () => {
      const value = cardFrameUrl

      expect(unwrapImgix(new URL(value))).toBeUndefined()
      expect(unwrapAll(value)).toBeUndefined()
    })

    it('should keep a resized title card whole', () => {
      const value = `https://qiita-user-contents.imgix.net/${encodeURIComponent(cardUrl)}?w=600`

      expect(unwrapImgix(new URL(value))).toBeUndefined()
      expect(unwrapAll(value)).toBeUndefined()
    })

    it('should keep a title card resized twice whole', () => {
      const resizedUrl = `https://img.evbuc.com/${encodeURIComponent(cardUrl)}?w=600`
      const value = `https://qiita-user-contents.imgix.net/${encodeURIComponent(resizedUrl)}?w=300`

      expect(unwrapImgix(new URL(value))).toBeUndefined()
      expect(unwrapAll(value)).toBeUndefined()
    })

    it('should keep text drawn over a resized picture', () => {
      const value = `https://qiita-user-contents.imgix.net/${encodeURIComponent(pictureUrl)}?txt64=SGVsbG8`

      expect(unwrapImgix(new URL(value))).toBeUndefined()
      expect(unwrapAll(value)).toBeUndefined()
    })

    it('should keep a drawn picture that is no proxied one', () => {
      const value =
        'https://qiita-user-contents.imgix.net/https%3A%2F%2Fstudio-podplay.imgix.net%2Fimg%2F5cfecdea129a7b4a61a0fc99fa56442c.jpg%3Fmark64%3DL2xvZ28ucG5n?w=600'

      expect(unwrapImgix(new URL(value))).toBeUndefined()
      expect(unwrapAll(value)).toBeUndefined()
    })

    it('should extract one level of a picture resized twice', () => {
      const value = new URL(
        `https://qiita-user-contents.imgix.net/${encodeURIComponent(pictureUrl)}?w=600`,
      )

      expect(unwrapImgix(value)).toBe(pictureUrl)
    })

    it('should extract the source of a picture resized twice in a full loop', () => {
      const value = `https://qiita-user-contents.imgix.net/${encodeURIComponent(pictureUrl)}?w=600`

      expect(unwrapAll(value)).toBe(pictureSource)
    })

    it('should stop at a title card inside another image proxy', () => {
      const value = `https://cdn.image.st-hatena.com/image/scale/abc/width=1300/${encodeURIComponent(cardUrl)}`

      expect(unwrapAll(value)).toBe(cardUrl)
    })
  })
})
