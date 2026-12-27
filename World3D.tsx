import { Suspense, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, OrbitControls, ContactShadows, Text } from '@react-three/drei'
import * as THREE from 'three'

function Bottle({ position, color, scale = 1 }: { position: [number, number, number]; color: string; scale?: number }) {
  const group = useRef<THREE.Group>(null!)
  useFrame((state) => { if (group.current) group.current.rotation.y = Math.sin(state.clock.elapsedTime * .45 + position[0]) * .12 })
  return <group ref={group} position={position} scale={scale}>
    <mesh position={[0, .55, 0]} castShadow><cylinderGeometry args={[.34, .4, 1.05, 48]} /><meshPhysicalMaterial color={color} roughness={.16} metalness={.12} transmission={.18} thickness={.5} /></mesh>
    <mesh position={[0, 1.18, 0]} castShadow><cylinderGeometry args={[.13, .13, .22, 32]} /><meshStandardMaterial color="#c6a15b" metalness={.8} roughness={.2} /></mesh>
    <mesh position={[0, 1.38, 0]} castShadow><cylinderGeometry args={[.16, .16, .2, 32]} /><meshStandardMaterial color="#d9bd7b" metalness={.85} roughness={.18} /></mesh>
    <mesh position={[0, .55, .205]}><boxGeometry args={[.43, .25, .012]} /><meshStandardMaterial color="#f5e8ce" roughness={.8} /></mesh>
  </group>
}
function Boutique() {
  const group = useRef<THREE.Group>(null!)
  useFrame((state, delta) => { if (group.current) group.current.rotation.y += delta * .035 })
  return <group ref={group}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.04, 0]} receiveShadow><planeGeometry args={[18, 13]} /><meshStandardMaterial color="#d8c8ad" roughness={.3} /></mesh>
    <mesh position={[0, 2.1, -3.4]}><boxGeometry args={[13, 4.2, .3]} /><meshStandardMaterial color="#eee4d4" roughness={.9} /></mesh>
    {[-4.5, 0, 4.5].map((x) => <group key={x} position={[x, 0, -2.8]}>
      <mesh position={[0, 1.05, 0]} castShadow><boxGeometry args={[3.6, 2.1, .5]} /><meshStandardMaterial color="#b99a64" metalness={.55} roughness={.3} /></mesh>
      {[.55, 1.2, 1.85].map((y) => <mesh key={y} position={[0, y, .29]}><boxGeometry args={[3.35, .055, .12]} /><meshStandardMaterial color="#e8d7b7" /></mesh>)}
      <Bottle position={[-.9, .58, .5]} color="#bd9a62" />
      <Bottle position={[0, .58, .5]} color="#e7d8bf" scale={.82} />
      <Bottle position={[.9, .58, .5]} color="#8e7557" scale={.9} />
    </group>)}
    <mesh position={[0, .52, 1.3]} castShadow><boxGeometry args={[3.8, 1.05, 1.5]} /><meshStandardMaterial color="#b99a64" metalness={.35} roughness={.35} /></mesh>
    <mesh position={[0, 1.08, 1.3]}><boxGeometry args={[3.85, .08, 1.55]} /><meshStandardMaterial color="#f4eadb" roughness={.22} /></mesh>
    <Text position={[0, 3.55, -3.18]} fontSize={.65} color="#a8864b" anchorX="center" anchorY="middle">ROYAL GIFT</Text>
    <Text position={[0, 3.05, -3.18]} fontSize={.19} color="#88734f" anchorX="center">A GIFT FOR EVERY STORY</Text>
    {[-5.8, 5.8].map(x => <mesh key={x} position={[x, 2.1, -2.7]}><boxGeometry args={[.08, 4, .08]} /><meshStandardMaterial color="#d1b273" metalness={.7} /></mesh>)}
  </group>
}
export default function World3D() {
  const [auto, setAuto] = useState(true)
  return <section className="world-section" id="world">
    <div className="section-heading light-heading"><span>DISCOVER OUR WORLD</span><h2>ادخل عالم <i>ROYAL GIFT</i></h2><p>جولة افتراضية في عالم الهدايا والعطور. اسحب للتجول أو فعّل الحركة السينمائية.</p></div>
    <div className="world-frame">
      <Canvas shadows camera={{ position: [8, 5.2, 9], fov: 42 }}>
        <color attach="background" args={['#e9dfcf']} />
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 9, 5]} intensity={2.5} castShadow shadow-mapSize={[2048, 2048]} />
        <Suspense fallback={null}><Boutique /><Environment preset="apartment" /><ContactShadows position={[0, -.025, 0]} opacity={.35} blur={2.5} /></Suspense>
        <OrbitControls makeDefault autoRotate={auto} autoRotateSpeed={.55} minDistance={5} maxDistance={17} maxPolarAngle={Math.PI / 2.02} target={[0, 1.2, -0.5]} />
      </Canvas>
      <div className="world-controls"><span>اسحب للتدوير · عجلة الماوس للتقريب</span><button onClick={() => setAuto(!auto)}>{auto ? 'إيقاف الجولة' : 'تشغيل الجولة'}</button></div>
    </div>
  </section>
}