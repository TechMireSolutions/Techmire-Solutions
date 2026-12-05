import { createImageUrlBuilder } from '@sanity/image-url'
import { client } from './client'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SanityImageSource = any

const builder = createImageUrlBuilder(client)

export function urlFor(source: SanityImageSource) {
  return builder.image(source)
}

/**
 * True only when a Sanity image field actually has an uploaded asset.
 * Editors can save alt text / hotspot without uploading a file, which leaves
 * an image object with no `asset` — passing that to urlFor() throws.
 */
export function hasImageAsset(source: unknown): boolean {
  if (!source || typeof source !== 'object') return false
  const asset = (source as { asset?: { _ref?: string; _id?: string; url?: string } }).asset
  return Boolean(asset && (asset._ref || asset._id || asset.url))
}
