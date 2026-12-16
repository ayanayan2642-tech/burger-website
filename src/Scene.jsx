import { Component, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, Environment, Lightformer, ContactShadows, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { S } from './state'

const L = THREE.MathUtils.lerp
// Ingredient separation: button toggle OR scroll-driven waves
const eff = () => Math.max(S.explode, 0.6 * Math.pow(Math.sin(S.sm * Math.PI * 3), 2))
const mat = (c, r = 0.55, m = 0) => <meshStandardMaterial color={c} roughness={r} metalness={m} />

// Each layer eases at its own speed and twists slightly, so the explosion feels organic.
function Layer({ y, d, o = 0, tw = 0, k = 0.12, children }) {
  const r = useRef()
  useFrame(() => {
    const e = eff(), g = r.current
    g.position.y = L(g.position.y, y + d * e, k)
    g.position.x = L(g.position.x, o * e, k)
    g.rotation.y = L(g.rotation.y, tw * e, k)
  })
  return <group ref={r} position={[0, y, 0]}>{children}</group>
}

const seeds = Array.from({ length: 22 }, (_, i) => {
  const th = 0.2 + (i % 6) * 0.17, ph = i * 2.4
  return { p: [1.21 * Math.sin(th) * Math.cos(ph), 0.91 * Math.cos(th), 1.21 * Math.sin(th) * Math.sin(ph)], ry: -ph }
})
const tomatoes = [[-0.6, 0.3], [0.55, 0.4], [0, -0.65]]
const bits = [[4.3, 2.2, -2, '#f4d35e', 1], [4, -1.6, -1, '#fff3dc', 1], [2.6, -2.8, -2, '#e53935', 0], [0.5, 3.4, -4, '#6bbf3a', 1], [-2.6, 3.2, -4, '#ff6a00', 1], [5, 0.4, -3, '#6bbf3a', 0], [-5, -2.4, -4, '#f4d35e', 0], [-3.8, 1.2, -5, '#e53935', 1]]

function useGeo() {
  return useMemo(() => {
    const lettuce = new THREE.TorusGeometry(1.18, 0.11, 14, 120)
    const lp = lettuce.attributes.position
    for (let i = 0; i < lp.count; i++) {
      const a = Math.atan2(lp.getY(i), lp.getX(i))
      lp.setZ(i, lp.getZ(i) + Math.sin(a * 11) * 0.09 + Math.sin(a * 5) * 0.04)
    }
    lettuce.computeVertexNormals()
    const patty = new THREE.SphereGeometry(1, 64, 32)
    const pp = patty.attributes.position
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i)
      const n = 1 + 0.035 * Math.sin(x * 9 + z * 3) * Math.cos(z * 8 - x * 2) + 0.02 * Math.sin(x * 21 + z * 17)
      pp.setXYZ(i, x * n, y, z * n)
    }
    patty.computeVertexNormals()
    const cheese = new THREE.PlaneGeometry(2.1, 2.1, 20, 20)
    cheese.rotateX(-Math.PI / 2)
    const cp = cheese.attributes.position
    for (let i = 0; i < cp.count; i++) {
      const dr = Math.max(0, Math.abs(cp.getX(i)) + Math.abs(cp.getZ(i)) - 1.05)
      cp.setY(i, -dr * dr * 0.7 + Math.sin(cp.getX(i) * 6) * 0.012)
    }
    cheese.computeVertexNormals()
    return { lettuce, patty, cheese }
  }, [])
}

function Burger() {
  const root = useRef(), inner = useRef(), light = useRef()
  const { size, camera } = useThree()
  const geo = useGeo()
  const vel = useRef(0), spin = useRef(0)

  // Drag (mouse) on the hero to spin the burger with inertia
  useEffect(() => {
    const mv = (e) => {
      if (e.pointerType === 'mouse' && e.buttons === 1 && e.target.closest?.('.hero') && !e.target.closest('button')) vel.current = e.movementX * 0.012
    }
    window.addEventListener('pointermove', mv)
    return () => window.removeEventListener('pointermove', mv)
  }, [])

  useFrame((st) => {
    const t = st.clock.elapsedTime, m = size.width < 768
    S.sm = L(S.sm, S.scroll, 0.06)
    spin.current += vel.current; vel.current *= 0.94
    const g = root.current
    const tx = m ? 0 : 1.9 * Math.cos(S.sm * Math.PI * 4)
    const ty = (m ? 1.25 * (1 - Math.min(1, S.sm * 12)) : 0) + Math.sin(t * 1.2) * 0.12
    g.position.x = L(g.position.x, tx, 0.06)
    g.position.y = L(g.position.y, ty, 0.06)
    g.scale.setScalar(L(g.scale.x, m ? 0.68 : 1, 0.1))
    inner.current.rotation.y = t * 0.45 + S.sm * Math.PI * 6 + S.mx * 0.8 + spin.current
    inner.current.rotation.x = L(inner.current.rotation.x, 0.3 + S.my * 0.35 + Math.sin(S.sm * Math.PI * 2) * 0.25, 0.08)
    inner.current.rotation.z = L(inner.current.rotation.z, Math.sin(S.sm * Math.PI * 3) * 0.12 - S.mx * 0.1, 0.05)
    camera.position.z = L(camera.position.z, 7.4 - 2.4 * Math.abs(Math.sin(S.sm * Math.PI * 3)), 0.05)
    camera.position.y = L(camera.position.y, 0.4 - S.my * 0.5, 0.05)
    camera.lookAt(0, 0, 0)
    light.current.color.setHSL(0.07 + S.sm * 0.06, 1, 0.55)
  })

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff0d6" />
      <pointLight ref={light} position={[-4, 2, 3]} intensity={60} distance={20} />
      <pointLight position={[3, -2, -4]} intensity={30} color="#ffb627" />
      <group ref={root}>
        <group ref={inner}>
          <Layer y={-0.62} d={-1.3} k={0.07}>
            <mesh><cylinderGeometry args={[1.12, 0.98, 0.36, 64]} />{mat('#d98a2b', 0.55)}</mesh>
          </Layer>
          <Layer y={-0.25} d={-0.62} tw={-0.3} k={0.09}>
            <mesh geometry={geo.patty} scale={[1.16, 0.19, 1.16]}>{mat('#4a2412', 0.85)}</mesh>
          </Layer>
          <Layer y={0.04} d={0.15} o={1.0} tw={0.5} k={0.1}>
            <mesh geometry={geo.cheese} rotation={[0, Math.PI / 4, 0]}><meshStandardMaterial color="#ffb627" roughness={0.3} side={THREE.DoubleSide} /></mesh>
          </Layer>
          <Layer y={0.16} d={0.72} tw={0.4} k={0.11}>
            {tomatoes.map(([x, z], i) => (
              <mesh key={i} position={[x, 0, z]}><cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />{mat('#d62828', 0.3)}</mesh>
            ))}
          </Layer>
          <Layer y={0.3} d={1.2} tw={-0.5} k={0.13}>
            <mesh geometry={geo.lettuce} rotation={[Math.PI / 2, 0, 0]}>{mat('#5fb03a', 0.65)}</mesh>
            <mesh geometry={geo.lettuce} rotation={[Math.PI / 2, 0, 1]} scale={0.82}>{mat('#74c24a', 0.65)}</mesh>
            <mesh><cylinderGeometry args={[1.05, 1.05, 0.04, 48]} />{mat('#4f9a30', 0.7)}</mesh>
          </Layer>
          <Layer y={0.45} d={2.15} tw={0.6} k={0.15}>
            <mesh scale={[1, 0.75, 1]}><sphereGeometry args={[1.2, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshPhysicalMaterial color="#e39a35" roughness={0.4} clearcoat={0.6} clearcoatRoughness={0.3} /></mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[1.2, 48]} />{mat('#b9741f', 0.8)}</mesh>
            {seeds.map((s, i) => (
              <mesh key={i} position={s.p} rotation={[0, s.ry, 0]} scale={[0.1, 0.045, 0.055]}><sphereGeometry args={[1, 8, 8]} />{mat('#fff3dc', 0.5)}</mesh>
            ))}
          </Layer>
        </group>
        <ContactShadows position={[0, -2.3, 0]} opacity={0.6} scale={9} blur={2.6} far={4} />
      </group>
    </>
  )
}

function Floaters() {
  const { size } = useThree()
  const m = size.width < 768
  return (
    <>
      {(m ? bits.slice(0, 4) : bits).map(([x, y, z, c, k], i) => (
        <Float key={i} speed={1.5 + i * 0.2} floatIntensity={2} rotationIntensity={2}>
          <mesh position={[x, y, z]}>
            {k ? <cylinderGeometry args={[0.26, 0.26, 0.07, 24]} /> : <sphereGeometry args={[0.19, 16, 16]} />}
            {mat(c, 0.45)}
          </mesh>
        </Float>
      ))}
      <Sparkles count={m ? 25 : 70} scale={[12, 7, 5]} size={3} speed={0.35} color="#ffb627" opacity={0.7} />
    </>
  )
}

class Boundary extends Component {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <div className="scene fallback" aria-hidden>🍔</div> : this.props.children }
}
const hasGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

export default function Scene() {
  const m = window.innerWidth < 768
  if (!hasGL()) return <div className="scene fallback" aria-hidden>🍔</div>
  return (
    <Boundary>
      <Canvas className="scene" dpr={[1, m ? 1.5 : 2]} camera={{ position: [0, 0.4, 7.4], fov: 38 }}
        gl={{ antialias: !m, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}>
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="circle" intensity={4} position={[0, 5, -9]} scale={10} />
            <Lightformer form="rect" intensity={3} color="#ffb060" position={[-5, 1, -1]} scale={[8, 3, 1]} />
            <Lightformer form="rect" intensity={2} position={[10, 2, 0]} scale={[10, 2, 1]} />
          </group>
        </Environment>
        <Burger />
        <Floaters />
      </Canvas>
    </Boundary>
  )
}
