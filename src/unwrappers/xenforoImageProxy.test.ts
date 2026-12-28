import { describe, expect, it } from 'bun:test'
import { unwrapXenforoImageProxy } from './xenforoImageProxy.js'

describe('unwrapXenforoImageProxy', () => {
  it('should extract the source under a folder', () => {
    const value = new URL(
      'https://www.example.com/community/proxy.php?image=http%3A%2F%2Fi.imgur.com%2FddOhjZc.gif&hash=7fb4856558b748ee4d945dbe892c4e85',
    )
    const expected = 'http://i.imgur.com/ddOhjZc.gif'

    expect(unwrapXenforoImageProxy(value)).toBe(expected)
  })

  it('should extract an unencoded source', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?image=https://i.ibb.co/j3mXpNH/Interlude.png&hash=a140c62cfa8423fab3b077c1398113ea',
    )
    const expected = 'https://i.ibb.co/j3mXpNH/Interlude.png'

    expect(unwrapXenforoImageProxy(value)).toBe(expected)
  })

  it('should keep the query of the source', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?image=https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FEFzwi_nXkAAYLiN%3Fformat%3Djpg%26name%3D900x900&hash=6b6099842298368d99654e6e8cb4cc58',
    )
    const expected = 'https://pbs.twimg.com/media/EFzwi_nXkAAYLiN?format=jpg&name=900x900'

    expect(unwrapXenforoImageProxy(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?image=https%3A%2F%2Fi.imgur.com%2FaBGtBNN.jpg&hash=8384b75d2c1c3622a7fd05bbc6df6fad#top',
    )
    const expected = 'https://i.imgur.com/aBGtBNN.jpg'

    expect(unwrapXenforoImageProxy(value)).toBe(expected)
  })

  it('should return undefined without a signature', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?image=https%3A%2F%2Fi.imgur.com%2FaBGtBNN.jpg',
    )

    expect(unwrapXenforoImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for a hash cut short', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?image=https%3A%2F%2Fi.imgur.com%2FaBGtBNN.jpg&hash=8384b75d2c1c',
    )

    expect(unwrapXenforoImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for a hash longer than a signature', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?image=https%3A%2F%2Fi.imgur.com%2FaBGtBNN.jpg&hash=8384b75d2c1c3622a7fd05bbc6df6fad8384b75d',
    )

    expect(unwrapXenforoImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for a source on the forum itself', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?image=%2Fdata%2Favatars%2F1.jpg&hash=8384b75d2c1c3622a7fd05bbc6df6fad',
    )

    expect(unwrapXenforoImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for another script', () => {
    const value = new URL(
      'https://www.example.com/myproxy.php?image=https%3A%2F%2Fi.imgur.com%2FaBGtBNN.jpg&hash=8384b75d2c1c3622a7fd05bbc6df6fad',
    )

    expect(unwrapXenforoImageProxy(value)).toBeUndefined()
  })

  it('should return undefined for the link proxy', () => {
    const value = new URL(
      'https://www.example.com/proxy.php?link=https%3A%2F%2Fcreativecommons.org%2Flicenses%2Fby-nc%2F4.0%2F&hash=041dd60e248c4f9af0dba47e9344645d',
    )

    expect(unwrapXenforoImageProxy(value)).toBeUndefined()
  })
})
