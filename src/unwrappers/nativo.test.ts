import { describe, expect, it } from 'bun:test'
import { unwrapNativo } from './nativo.js'

describe('unwrapNativo', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://jadserve.postrelease.com/trk?ntv_at=8&ntv_ui=037f54ae-0c64-47fe-95e5-3c80ae637d97&ntv_a=8zwEA_MQtAZ6MQA&ord=-407523946&ntv_ht=QLvfXwA&ntv_r=http://www.example.com/',
    )
    const expected = 'http://www.example.com/'

    expect(unwrapNativo(value)).toBe(expected)
  })

  it('should keep the query of an encoded target', () => {
    const value = new URL(
      'https://jadserve.postrelease.com/trk?ntv_at=8&ntv_ui=037f54ae-0c64-47fe-95e5-3c80ae637d97&ntv_a=8zwEA_MQtAZ6MQA&ord=-407523946&ntv_ht=QLvfXwA&ntv_r=https%3A%2F%2Fwww.example.com%2F%3Fpage%3D1%26sort%3Dnew',
    )
    const expected = 'https://www.example.com/?page=1&sort=new'

    expect(unwrapNativo(value)).toBe(expected)
  })

  it('should extract the target on the exchange host', () => {
    const value = new URL(
      'https://exchange.postrelease.com/trk?ntv_at=390&ntv_a=1YMIAkGphA4JUSA&ntv_r=http://www.nativo.com/adchoices',
    )
    const expected = 'http://www.nativo.com/adchoices'

    expect(unwrapNativo(value)).toBe(expected)
  })

  it('should extract the target of a link in a sponsored article', () => {
    const value = new URL(
      'https://jadserve.postrelease.com/trk?ntv_at=4&ntv_a=EtAHA2npXAiWMRA&ntv_ht=IJmPYwA&prx_r=https://www.example.org/oprd/',
    )
    const expected = 'https://www.example.org/oprd/'

    expect(unwrapNativo(value)).toBe(expected)
  })

  it('should prefer the link in a sponsored article to the advertiser site', () => {
    const value = new URL(
      'https://jadserve.postrelease.com/trk?ntv_at=4&ntv_a=kMYBAAAAAA0gwRA&ntv_r=https%3A%2F%2Fwww.example.com%2F%3Futm_source%3DNBC&prx_r=https://www.example.org/',
    )
    const expected = 'https://www.example.org/'

    expect(unwrapNativo(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL(
      'https://jadserve.postrelease.com/trk?ntv_at=4&ntv_a=zfgHAAV5ZAlqkRA&ntv_ht=UGRhYwA',
    )

    expect(unwrapNativo(value)).toBeUndefined()
  })

  it('should return undefined for the pixel', () => {
    const value = new URL(
      'https://jadserve.postrelease.com/trk.gif?ntv_at=4&ntv_a=1ZUCA8qkMAtCAPA&ntv_r=https://www.example.com/',
    )

    expect(unwrapNativo(value)).toBeUndefined()
  })
})
