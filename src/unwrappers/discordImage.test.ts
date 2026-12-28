import { describe, expect, it } from 'bun:test'
import { unwrapDiscordImage } from './discordImage.js'

describe('unwrapDiscordImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://images-ext-1.discordapp.net/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/https/i.ytimg.com/vi/Sd2nPGM8mgU/hqdefault.jpg',
    )
    const expected = 'https://i.ytimg.com/vi/Sd2nPGM8mgU/hqdefault.jpg'

    expect(unwrapDiscordImage(value)).toBe(expected)
  })

  it('should keep the scheme of an http source', () => {
    const value = new URL(
      'https://images-ext-1.discordapp.net/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/http/www.example.com/photo.jpg',
    )
    const expected = 'http://www.example.com/photo.jpg'

    expect(unwrapDiscordImage(value)).toBe(expected)
  })

  it('should extract the source on another numbered host', () => {
    const value = new URL(
      'https://images-ext-2.discordapp.net/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/https/www.example.com/photo.jpg',
    )
    const expected = 'https://www.example.com/photo.jpg'

    expect(unwrapDiscordImage(value)).toBe(expected)
  })

  it('should put the query back after the source', () => {
    const value = new URL(
      'https://images-ext-1.discordapp.net/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/%3Fcb%3D20081117231753/https/static.wikia.nocookie.net/starwars/images/e/ed/DKM.jpg/revision/latest',
    )
    const expected =
      'https://static.wikia.nocookie.net/starwars/images/e/ed/DKM.jpg/revision/latest?cb=20081117231753'

    expect(unwrapDiscordImage(value)).toBe(expected)
  })

  it('should drop the query of the proxy', () => {
    const value = new URL(
      'https://images-ext-1.discordapp.net/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/https/www.example.com/photo.jpg?format=webp&width=526&height=300',
    )
    const expected = 'https://www.example.com/photo.jpg'

    expect(unwrapDiscordImage(value)).toBe(expected)
  })

  it('should decode the path of the source once', () => {
    const value = new URL(
      'https://images-ext-1.discordapp.net/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/https/www.example.com/1200x628/smart/https%253A%252F%252Fexample.org%252Fphoto.jpg',
    )
    const expected = 'https://www.example.com/1200x628/smart/https%3A%2F%2Fexample.org%2Fphoto.jpg'

    expect(unwrapDiscordImage(value)).toBe(expected)
  })

  it('should return undefined for a file uploaded to Discord', () => {
    const value = new URL(
      'https://images-ext-1.discordapp.net/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/https/media.discordapp.net/attachments/123456789012345678/123456789012345679/photo.jpg?width=526',
    )

    expect(unwrapDiscordImage(value)).toBeUndefined()
  })

  it('should return undefined for a temporary file uploaded to Discord', () => {
    const value = new URL(
      'https://images-ext-1.discordapp.net/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/https/cdn.discordapp.com/ephemeral-attachments/123456789012345678/123456789012345679/photo.jpg',
    )

    expect(unwrapDiscordImage(value)).toBeUndefined()
  })

  it('should return undefined for an uploaded file itself', () => {
    const value = new URL(
      'https://media.discordapp.net/attachments/123456789012345678/123456789012345679/photo.jpg',
    )

    expect(unwrapDiscordImage(value)).toBeUndefined()
  })

  it('should return undefined for the same path on another host', () => {
    const value = new URL(
      'https://images-ext-1.discordapp.net.example.com/external/S7obzANWMoaCbUrrUkiXNgVyGaPOOTKX6_zdo23xtBE/https/www.example.com/photo.jpg',
    )

    expect(unwrapDiscordImage(value)).toBeUndefined()
  })
})
