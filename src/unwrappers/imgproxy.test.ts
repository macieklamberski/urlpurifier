import { describe, expect, it } from 'bun:test'
import { unwrapImgproxy } from './imgproxy.js'

describe('unwrapImgproxy', () => {
  it('should extract a Base64 source split by slashes', () => {
    const value = new URL(
      'https://img.transistorcdn.com/ywoUT7UyweogPvfttnvisJf5SNQfkIeztY27H7EAPM4/rs:fill:0:0:1/w:1400/h:1400/q:60/mb:500000/aHR0cHM6Ly9pbWct/dXBsb2FkLXByb2R1/Y3Rpb24udHJhbnNp/c3Rvci5mbS9jZWRh/NDI3ZTE4ZWMzNTU1/MmY2MjJiZTQyZWJm/OTFkMi5wbmc.jpg',
    )
    const expected =
      'https://img-upload-production.transistor.fm/ceda427e18ec35552f622be42ebf91d2.png'

    expect(unwrapImgproxy(value)).toBe(expected)
  })

  it('should extract a Base64 source on img.atlasobscura.com', () => {
    const value = new URL(
      'https://img.atlasobscura.com/-2TyewB94WwzNLoNzbIrGh7ZoPCX_l_T8KerFqGiY0I/rs:fill:12000:12000/q:81/sm:1/scp:1/ar:1/aHR0cHM6Ly9hdGxh/cy1kZXYuczMuYW1h/em9uYXdzLmNvbS91/cGxvYWRzL2Fzc2V0/cy82ZGFhMGY2N2I0/YjFkM2U1MDhfbWxp/a28uanBn.jpg',
    )
    const expected =
      'https://atlas-dev.s3.amazonaws.com/uploads/assets/6daa0f67b4b1d3e508_mliko.jpg'

    expect(unwrapImgproxy(value)).toBe(expected)
  })

  it('should extract a Base64 source without an extension', () => {
    const value = new URL(
      'https://img.transistorcdn.com/ywoUT7UyweogPvfttnvisJf5SNQfkIeztY27H7EAPM4/w:1400/aHR0cHM6Ly9leGFt/cGxlLmNvbS9waG90/by5qcGc',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapImgproxy(value)).toBe(expected)
  })

  it('should extract a plain source', () => {
    const value = new URL(
      'https://r.testifier.nl/Acbs8526SDKI/resizing_type:fill/width:1200/height:800/plain/https%3A%2F%2Fs3-newsifier.ams3.digitaloceanspaces.com%2Fexample.com%2Fimages%2F2026-04%2Fsteam-controller-69efc91896e56.png',
    )
    const expected =
      'https://s3-newsifier.ams3.digitaloceanspaces.com/example.com/images/2026-04/steam-controller-69efc91896e56.png'

    expect(unwrapImgproxy(value)).toBe(expected)
  })

  it('should cut the extension after a plain source', () => {
    const value = new URL(
      'https://r.testifier.nl/Acbs8526SDKI/width:1200/plain/https%3A%2F%2Fexample.com%2Fimages%2F2026-06%2Fphoto%402x.png@webp',
    )
    const expected = 'https://example.com/images/2026-06/photo@2x.png'

    expect(unwrapImgproxy(value)).toBe(expected)
  })

  it('should decode the query of a plain source written with its scheme unencoded', () => {
    const value = new URL(
      'https://r.testifier.nl/Acbs8526SDKI/width:1200/plain/https://example.com/photo.png%3Fv=2',
    )
    const expected = 'https://example.com/photo.png?v=2'

    expect(unwrapImgproxy(value)).toBe(expected)
  })

  it('should return undefined for a picture with a watermark', () => {
    const value = new URL(
      'https://r.testifier.nl/Acbs8526SDKI/resizing_type:fill/watermark:ANP/width:1200/height:800/plain/https%3A%2F%2Fexample.com%2Fimages%2F2026-06%2Fanp300626182-1@webp',
    )

    expect(unwrapImgproxy(value)).toBeUndefined()
  })

  it('should return undefined for a watermark option in its short name', () => {
    const value = new URL(
      'https://img.transistorcdn.com/ywoUT7UyweogPvfttnvisJf5SNQfkIeztY27H7EAPM4/w:1400/wm:0.5:ce/aHR0cHM6Ly9leGFt/cGxlLmNvbS9waG90/by5qcGc.jpg',
    )

    expect(unwrapImgproxy(value)).toBeUndefined()
  })

  it('should return undefined for an encrypted source', () => {
    const value = new URL(
      'https://img.transistorcdn.com/ywoUT7UyweogPvfttnvisJf5SNQfkIeztY27H7EAPM4/w:1400/enc/aHR0cHM6Ly9leGFt/cGxlLmNvbS9waG90/by5qcGc.jpg',
    )

    expect(unwrapImgproxy(value)).toBeUndefined()
  })

  it('should return undefined for a Base64 source that is no http url', () => {
    const value = new URL(
      'https://img.transistorcdn.com/ywoUT7UyweogPvfttnvisJf5SNQfkIeztY27H7EAPM4/w:1400/czM6Ly9idWNrZXQv/cGhvdG8uanBn.jpg',
    )

    expect(unwrapImgproxy(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://img.transistorcdn.com/favicon.ico')

    expect(unwrapImgproxy(value)).toBeUndefined()
  })
})
