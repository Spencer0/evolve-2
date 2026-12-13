'use strict'
importScripts('terrain.js')
onmessage = ({ data: { key, i, j, space } }) => {
  const tile = paintTile(i, j, key, space, new OffscreenCanvas(512, 512)).transferToImageBitmap()
  postMessage({ key, tile }, [tile])
}
