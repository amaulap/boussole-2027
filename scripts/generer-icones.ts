/**
 * Génère les icônes PNG de la PWA (public/icon-192.png, icon-512.png, icon-maskable-512.png)
 * sans aucune dépendance ni ressource externe. Même dessin que public/icon.svg : fond ardoise neutre,
 * anneau et aiguille blancs. Usage : npx tsx scripts/generer-icones.ts
 */
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const FOND: [number, number, number] = [0x2f, 0x4a, 0x66]
const BLANC: [number, number, number] = [255, 255, 255]

/** Couleur au point (x, y) en coordonnées 0..512. `marge` réduit le dessin (icône « maskable » : zone sûre). */
function couleur(x: number, y: number, maskable: boolean): [number, number, number] | null {
  if (!maskable) {
    // coins arrondis (rayon 96)
    const r = 96
    const cx = Math.min(Math.max(x, r), 512 - r)
    const cy = Math.min(Math.max(y, r), 512 - r)
    if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) return null
  }
  const k = maskable ? 0.72 : 1
  const u = 256 + (x - 256) / k
  const v = 256 + (y - 256) / k
  const d = Math.hypot(u - 256, v - 256)
  if (d < 22) return FOND
  if (d >= 156 && d <= 180) return BLANC
  // losange : |u-256|/40 + |v-256|/136 <= 1
  if (Math.abs(u - 256) / 40 + Math.abs(v - 256) / 136 <= 1) return BLANC
  return FOND
}

function crc32(buf: Buffer): number {
  let c = ~0
  for (const b of buf) {
    c ^= b
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return ~c >>> 0
}

function chunk(type: string, data: Buffer): Buffer {
  const t = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])))
  return Buffer.concat([len, t, data, crc])
}

function png(taille: number, maskable: boolean): Buffer {
  const SS = 3 // suréchantillonnage 3x3 pour lisser les bords
  const lignes: Buffer[] = []
  for (let py = 0; py < taille; py++) {
    const ligne = Buffer.alloc(1 + taille * 4)
    for (let px = 0; px < taille; px++) {
      let r = 0, g = 0, b = 0, a = 0
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const c = couleur(((px + (sx + 0.5) / SS) * 512) / taille, ((py + (sy + 0.5) / SS) * 512) / taille, maskable)
          if (c) { r += c[0]; g += c[1]; b += c[2]; a += 1 }
        }
      }
      const o = 1 + px * 4
      if (a > 0) { ligne[o] = Math.round(r / a); ligne[o + 1] = Math.round(g / a); ligne[o + 2] = Math.round(b / a) }
      ligne[o + 3] = Math.round((a / (SS * SS)) * 255)
    }
    lignes.push(ligne)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(taille, 0)
  ihdr.writeUInt32BE(taille, 4)
  ihdr[8] = 8 // profondeur
  ihdr[9] = 6 // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(lignes))),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

writeFileSync('public/icon-192.png', png(192, false))
writeFileSync('public/icon-512.png', png(512, false))
writeFileSync('public/icon-maskable-512.png', png(512, true))
// iOS : icône opaque pleine (iOS arrondit lui-même les coins)
writeFileSync('public/apple-touch-icon.png', png(180, true))
console.log('Icônes générées dans public/.')
