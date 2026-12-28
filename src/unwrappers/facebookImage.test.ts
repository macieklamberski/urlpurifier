import { describe, expect, it } from 'bun:test'
import { unwrapFacebookImage } from './facebookImage.js'

describe('unwrapFacebookImage', () => {
  it('should extract the source of a link preview', () => {
    const value = new URL(
      'https://fbexternal-a.akamaihd.net/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )
    const expected = 'http://i1.ytimg.com/vi/4znrNtLKDE4/hqdefault.jpg?feature=og'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of a link preview on external-mad1-1.xx.fbcdn.net', () => {
    const value = new URL(
      'https://external-mad1-1.xx.fbcdn.net/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )
    const expected = 'http://i1.ytimg.com/vi/4znrNtLKDE4/hqdefault.jpg?feature=og'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of a link preview on external.xx.fbcdn.net', () => {
    const value = new URL(
      'https://external.xx.fbcdn.net/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )
    const expected = 'http://i1.ytimg.com/vi/4znrNtLKDE4/hqdefault.jpg?feature=og'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of a link preview on external.fath3-4.fna.fbcdn.net', () => {
    const value = new URL(
      'https://external.fath3-4.fna.fbcdn.net/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )
    const expected = 'http://i1.ytimg.com/vi/4znrNtLKDE4/hqdefault.jpg?feature=og'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of a link preview on external.ak.fbcdn.net', () => {
    const value = new URL(
      'https://external.ak.fbcdn.net/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )
    const expected = 'http://i1.ytimg.com/vi/4znrNtLKDE4/hqdefault.jpg?feature=og'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of a link preview on s-external.ak.fbcdn.net', () => {
    const value = new URL(
      'https://s-external.ak.fbcdn.net/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )
    const expected = 'http://i1.ytimg.com/vi/4znrNtLKDE4/hqdefault.jpg?feature=og'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of a link preview on www.facebook.com', () => {
    const value = new URL(
      'https://www.facebook.com/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )
    const expected = 'http://i1.ytimg.com/vi/4znrNtLKDE4/hqdefault.jpg?feature=og'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of a newer link preview', () => {
    const value = new URL(
      'https://external-lga3-1.xx.fbcdn.net/emg1/v/t13/10444195709783470748?url=https%3A%2F%2Fexample.com%2Fphoto.jpg&fb_obo=1&utld=example.com&stp=c0.5000x0.5000f_dst-jpg_flffffff_p1000x522_q75&ccb=13-1',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of a newer link preview on an internet provider host', () => {
    const value = new URL(
      'https://external.fath5-1.fna.fbcdn.net/emg1/v/t13/5542758026396085373?url=https%3A%2F%2Fexample.com%2Fphoto.jpg&fb_obo=1',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of an app image', () => {
    const value = new URL(
      'http://platform.ak.fbcdn.net/www/app_full_proxy.php?app=167746316127&v=1&size=z&src=http%3A%2F%2Fexample.com%2Ffeed%2Flevelup3.gif',
    )
    const expected = 'http://example.com/feed/levelup3.gif'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it('should extract the source of an app image on the secure host', () => {
    const value = new URL(
      'https://s-platform.ak.fbcdn.net/www/app_full_proxy.php?app=167746316127&v=1&size=z&src=http%3A%2F%2Fexample.com%2Ffeed%2Flevelup3.gif',
    )
    const expected = 'http://example.com/feed/levelup3.gif'

    expect(unwrapFacebookImage(value)).toBe(expected)
  })

  it("should return undefined for a photo on Facebook's own image host", () => {
    const value = new URL(
      'https://scontent-lga3-1.xx.fbcdn.net/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )

    expect(unwrapFacebookImage(value)).toBeUndefined()
  })

  it('should return undefined for a host that only ends in a preview host', () => {
    const value = new URL(
      'https://x-external-mad1-1.xx.fbcdn.net/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )

    expect(unwrapFacebookImage(value)).toBeUndefined()
  })

  it('should return undefined for a lookalike of the preview host', () => {
    const value = new URL(
      'https://external-mad1-1.xx.fbcdn.net.example.com/safe_image.php?d=AQBCk-nIHTEJY0RW&w=130&h=130&url=http%3A%2F%2Fi1.ytimg.com%2Fvi%2F4znrNtLKDE4%2Fhqdefault.jpg%3Ffeature%3Dog',
    )

    expect(unwrapFacebookImage(value)).toBeUndefined()
  })

  it('should return undefined for a newer link preview path on another host', () => {
    const value = new URL(
      'https://scontent-lga3-1.xx.fbcdn.net/emg1/v/t13/10444195709783470748?url=https%3A%2F%2Fexample.com%2Fphoto.jpg&fb_obo=1&utld=example.com&stp=c0.5000x0.5000f_dst-jpg_flffffff_p1000x522_q75&ccb=13-1',
    )

    expect(unwrapFacebookImage(value)).toBeUndefined()
  })

  it('should return undefined for a path that only ends in the newer preview path', () => {
    const value = new URL(
      'https://external-lga3-1.xx.fbcdn.net/x/emg1/v/t13/10444195709783470748?url=https%3A%2F%2Fexample.com%2Fphoto.jpg&fb_obo=1&utld=example.com&stp=c0.5000x0.5000f_dst-jpg_flffffff_p1000x522_q75&ccb=13-1',
    )

    expect(unwrapFacebookImage(value)).toBeUndefined()
  })

  it('should return undefined for a path past the newer preview id', () => {
    const value = new URL(
      'https://external-lga3-1.xx.fbcdn.net/emg1/v/t13/10444195709783470748/extra?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapFacebookImage(value)).toBeUndefined()
  })
})
