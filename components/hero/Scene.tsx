'use client'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { LinearFilter, LinearMipmapLinearFilter, MirroredRepeatWrapping, NoColorSpace, ShaderMaterial, Texture, TextureLoader, Vector2 } from 'three'
import { fragment, vertex } from './shader'
import { ORB_RADIUS, frameLayout, stateAt } from './timeline'

export type SceneHandle = { progress: number; invalidate: () => void }
type Frame = { base: Texture; sky: Texture; orb: Texture }

function FixedFrame({ handle, small, onReady }: { handle: RefObject<SceneHandle>; small: boolean; onReady: () => void }) {
  const { gl, invalidate, size, setDpr, viewport } = useThree()
  const cur = useRef(-1)
  const ema = useRef(16)
  const lastAdj = useRef(0)
  const frames = useRef<Frame[]>([])
  const material = useMemo(() => {
    const value = (v: unknown) => ({ value: v })
    return new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment.replaceAll('texture2DLodEXT', 'textureLod'),
      depthTest: false,
      depthWrite: false,
      uniforms: {
        baseA: value(null), baseB: value(null), skyA: value(null), skyB: value(null), orbA: value(null), orbB: value(null), mask: value(null),
        stage: value(new Vector2(1, 1)), offset: value(new Vector2()), posA: value(new Vector2()), posB: value(new Vector2()),
        scale: value(1), t: value(0), weightA: value(1), weightB: value(0), radA: value(1), radB: value(1),
        stagger: value(0), glint: value(0), sunX: value(0),
      },
    })
  }, [])

  useEffect(() => {
    let live = true
    const all: Texture[] = []
    const loader = new TextureLoader()
    const load = async (url: string, mips = false) => {
      const tex = await loader.loadAsync(url)
      tex.colorSpace = NoColorSpace
      tex.magFilter = LinearFilter
      tex.minFilter = mips ? LinearMipmapLinearFilter : LinearFilter
      tex.generateMipmaps = mips
      if (mips) tex.wrapS = MirroredRepeatWrapping
      all.push(tex)
      if (live) gl.initTexture(tex)
      return tex
    }
    const v = small ? '-m' : ''
    const loadFrame = async (n: number): Promise<Frame> => {
      const [base, sky, orb] = await Promise.all([load(`/hero/f${n}${v}.webp`, true), load(`/hero/sky${n}${v}.webp`, true), load(`/hero/orb${n}.webp`)])
      return { base, sky, orb }
    }
    ;(async () => {
      const [mask, f1, f2] = await Promise.all([load('/hero/mask.webp'), loadFrame(1), loadFrame(2)])
      if (!live) return
      material.uniforms.mask.value = mask
      frames.current = [f1, f2]
      invalidate()
      onReady()
      for (let n = 3; n <= 7 && live; n++) {
        frames.current = [...frames.current, await loadFrame(n)]
        invalidate()
      }
    })().catch(() => {})
    return () => {
      live = false
      all.forEach((t) => t.dispose())
      material.dispose()
    }
  }, [gl, invalidate, material, onReady, small])

  useEffect(() => {
    handle.current.invalidate = invalidate
  }, [handle, invalidate])

  useFrame((_, delta) => {
    // Adaptive resolution: if frames stay slow, render fewer pixels instead of dropping FPS.
    if (delta > 0 && delta < 0.5) {
      ema.current = ema.current * 0.9 + delta * 1000 * 0.1
      const now = performance.now()
      if (ema.current > 26 && viewport.dpr > 0.7 && now - lastAdj.current > 700) {
        lastAdj.current = now
        setDpr(Math.max(0.7, viewport.dpr * 0.8))
        ema.current = 16
      }
    }
    const f = frames.current
    if (!f.length) return
    const u = material.uniforms
    // Critically-damped follow of the scroll target: frame pacing no longer depends on scroll event cadence.
    const target = handle.current.progress
    if (cur.current < 0) cur.current = target
    const diff = target - cur.current
    if (Math.abs(diff) > 0.0004) {
      cur.current += diff * (1 - Math.exp(-Math.min(delta, 0.05) * 14))
      invalidate()
    } else cur.current = target
    const st = stateAt(cur.current)
    // Until the next frame has arrived the light simply waits at the last one available.
    const ready = f.length > st.i + 1
    const a = f[Math.min(st.i, f.length - 1)], b = ready ? f[st.i + 1] : a
    const ia = Math.min(st.i, f.length - 1)
    const at = ready ? st : stateAt((ia / 6) * 0.94 + 1e-6)
    const { s, x, y } = frameLayout(size.width, size.height)
    u.baseA.value = a.base; u.baseB.value = b.base
    u.skyA.value = a.sky; u.skyB.value = b.sky
    u.orbA.value = a.orb; u.orbB.value = b.orb
    u.radA.value = ORB_RADIUS[ia]; u.radB.value = ORB_RADIUS[ready ? st.i + 1 : ia]
    u.t.value = ready ? st.t : 0
    u.weightA.value = ready ? st.wA : 1
    u.weightB.value = ready ? st.wB : 0
    u.posA.value.set(...at.posA)
    u.posB.value.set(...at.posB)
    u.stage.value.set(size.width, size.height)
    u.scale.value = s
    u.offset.value.set(x, y)
    u.stagger.value = st.i >= 3 ? 1 : 0
    u.glint.value = st.i < 4 && ready ? 0.16 * 4 * st.t * (1 - st.t) : 0
    u.sunX.value = 228 + (st.v / 4) * 1100
  })

  return (
    <mesh frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}

export default function Scene(props: { handle: RefObject<SceneHandle>; small: boolean; onReady: () => void }) {
  return (
    <Canvas frameloop="demand" dpr={[0.7, props.small ? 1.5 : 1.25]} flat linear gl={{ powerPreference: 'high-performance', antialias: false, alpha: false, stencil: false, depth: false }} aria-hidden="true" style={{ pointerEvents: 'none', touchAction: 'auto' }}>
      <FixedFrame {...props} />
    </Canvas>
  )
}
