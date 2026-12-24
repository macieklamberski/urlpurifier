import { describe, expect, it } from 'bun:test'
import { unwrapAolImage } from './aolImage.js'

const dimsUrls = [
  'https://o.aolcdn.com/images/dims3/GLOB/legacy_thumbnail/630x315/format/jpg/quality/85/https%3A%2F%2Fs.aolcdn.com%2Fhss%2Fstorage%2Fmidas%2F9320214953434ec1%2F203992323%2F5_Bowie.jpg',
  'https://s.aolcdn.com/dims-shared/dims3/GLOB/crop/942x500+128+-1/resize/660x350!/format/jpg/quality/85/https://s.aolcdn.com/hss/storage/midas/9320214953434ec1/203992323/5_Bowie.jpg',
  'http://o.aolcdn.com/dims-global/dims3/GLOB/resize/1000x1000%3E/https://s.aolcdn.com/hss/storage/midas/9320214953434ec1/203992323/5_Bowie.jpg',
  'http://o1.aolcdn.com/dims-shared/dims3/PATCH/format/jpg/quality/82/resize/400x286/https://s.aolcdn.com/hss/storage/midas/9320214953434ec1/203992323/5_Bowie.jpg',
  'http://o.aolcdn.com/dims-eu/UKPP/1/310/-/90/https://s.aolcdn.com/hss/storage/midas/9320214953434ec1/203992323/5_Bowie.jpg',
  'http://o.aolcdn.com/dims/MOBL/5/760/560/50/https://s.aolcdn.com/hss/storage/midas/9320214953434ec1/203992323/5_Bowie.jpg',
]

describe('unwrapAolImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )
    const expected =
      'https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg'

    expect(unwrapAolImage(value)).toBe(expected)
  })

  it('should extract a percent-encoded source', () => {
    // Constructed: the walk carries no encoded source.
    const value = new URL(
      'https://hermes.media.transform.aol.com/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/https%3A%2F%2Fhermes.media.static.aol.com%2Fmedia%2F2026%2F10%2F13%2F3118d62b-0056-3b21-89df-3c5bfec65cea%2Fdf11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )
    const expected =
      'https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg'

    expect(unwrapAolImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg#top',
    )
    const expected =
      'https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg'

    expect(unwrapAolImage(value)).toBe(expected)
  })

  it('should return undefined for a path with one segment before the source', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/w_1200,c_scale,f_auto,q_auto/https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })

  it('should return undefined for a path with a segment before the signature', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/media/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })

  it('should return undefined for a source without a scheme', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })

  it.each(dimsUrls)('should extract the source from %s', (value) => {
    const expected = 'https://s.aolcdn.com/hss/storage/midas/9320214953434ec1/203992323/5_Bowie.jpg'

    expect(unwrapAolImage(new URL(value))).toBe(expected)
  })

  it('should extract the outer source of a nested dims path', () => {
    const value = new URL(
      'https://o.aolcdn.com/dims-shared/dims3/GLOB/legacy_thumbnail/800x450/format/jpg/quality/85/http://o.aolcdn.com/dims-shared/dims3/GLOB/crop/808x455+0+0/resize/628x354!/format/jpg/quality/85/http://o.aolcdn.com/hss/storage/midas/5ed8c366/201190879/10805666_n.jpg',
    )
    const expected =
      'http://o.aolcdn.com/dims-shared/dims3/GLOB/crop/808x455+0+0/resize/628x354!/format/jpg/quality/85/http://o.aolcdn.com/hss/storage/midas/5ed8c366/201190879/10805666_n.jpg'

    expect(unwrapAolImage(value)).toBe(expected)
  })

  it('should extract the source from the image_uri param', () => {
    const value = new URL(
      'https://o.aolcdn.com/images/dims?resize=2000%2C2000%2Cshrink&image_uri=https%3A%2F%2Fs.yimg.com%2Fos%2Fcreatr-uploaded-images%2F2019-10%2F0871d1a0-f98e-11e9-9f3f-e46711efa318&client=a1acac3e1b3290917d92&signature=309c9a14d7495faa573da442951c27e4832313f1',
    )
    const expected =
      'https://s.yimg.com/os/creatr-uploaded-images/2019-10/0871d1a0-f98e-11e9-9f3f-e46711efa318'

    expect(unwrapAolImage(value)).toBe(expected)
  })

  it('should return undefined for an image stored on the dims host', () => {
    const value = new URL(
      'https://o.aolcdn.com/hss/storage/midas/9320214953434ec1/203992323/5_Bowie.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })

  it('should return undefined for a url in another path on the dims host', () => {
    const value = new URL(
      'https://o.aolcdn.com/hss/storage/patch/x/https://s.aolcdn.com/hss/storage/a.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })

  it('should return undefined for the dims path on the hermes host', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/images/dims3/GLOB/quality/85/https://s.aolcdn.com/a.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })

  it('should read a long dims path without a source in linear time', () => {
    const value = new URL(`https://o.aolcdn.com/dims-shared/dims3/GLOB${'/ahttp:a'.repeat(50_000)}`)

    expect(unwrapAolImage(value)).toBeUndefined()
  })
})
