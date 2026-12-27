import { Suspense, useEffect, useRef, useState, type ComponentRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, OrbitControls, ContactShadows, RoundedBox, Text } from '@react-three/drei'
import { Gift } from 'lucide-react'
import * as THREE from 'three'
import type { Language } from './types'

const BOX_WIDTH = 1.5
const BOX_DEPTH = 1.18
const BOX_HEIGHT = 0.76
const LID_HEIGHT = 0.18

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

function GiftBox({ open }: { open: boolean }) {
  const lid = useRef<THREE.Group>(null!)
  const contents = useRef<THREE.Group>(null!)
  const innerLight = useRef<THREE.PointLight>(null!)
  const progress = useRef(0)
  const wall = .065

  useFrame((_, delta) => {
    progress.current = THREE.MathUtils.damp(progress.current, open ? 1 : 0, 3.4, delta)
    if (lid.current) {
      lid.current.rotation.x = -progress.current * 1.42
      lid.current.position.y = BOX_HEIGHT + progress.current * .055
    }
    if (contents.current) {
      contents.current.position.y = .17 + progress.current * .44
      contents.current.scale.setScalar(.92 + progress.current * .08)
    }
    if (innerLight.current) innerLight.current.intensity = .08 + progress.current * 2.2
  })

  return (
    <group position={[0, 1.13, 1.3]}>
      <RoundedBox args={[BOX_WIDTH, .1, BOX_DEPTH]} radius={.035} smoothness={3} position={[0, .05, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#171716" metalness={.34} roughness={.24} clearcoat={.95} clearcoatRoughness={.2} />
      </RoundedBox>

      <mesh position={[0, BOX_HEIGHT / 2, BOX_DEPTH / 2 - wall / 2]} castShadow receiveShadow>
        <boxGeometry args={[BOX_WIDTH, BOX_HEIGHT, wall]} />
        <meshPhysicalMaterial color="#181817" metalness={.24} roughness={.25} clearcoat={.8} />
      </mesh>
      <mesh position={[0, BOX_HEIGHT / 2, -BOX_DEPTH / 2 + wall / 2]} castShadow receiveShadow>
        <boxGeometry args={[BOX_WIDTH, BOX_HEIGHT, wall]} />
        <meshPhysicalMaterial color="#181817" metalness={.24} roughness={.25} clearcoat={.8} />
      </mesh>
      <mesh position={[-BOX_WIDTH / 2 + wall / 2, BOX_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wall, BOX_HEIGHT, BOX_DEPTH - wall * 2]} />
        <meshPhysicalMaterial color="#181817" metalness={.24} roughness={.25} clearcoat={.8} />
      </mesh>
      <mesh position={[BOX_WIDTH / 2 - wall / 2, BOX_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wall, BOX_HEIGHT, BOX_DEPTH - wall * 2]} />
        <meshPhysicalMaterial color="#181817" metalness={.24} roughness={.25} clearcoat={.8} />
      </mesh>

      <mesh position={[0, .108, 0]} receiveShadow>
        <boxGeometry args={[BOX_WIDTH - wall * 2, .018, BOX_DEPTH - wall * 2]} />
        <meshStandardMaterial color="#c6a15b" metalness={.58} roughness={.38} />
      </mesh>
      <mesh position={[0, BOX_HEIGHT - .025, BOX_DEPTH / 2 + .004]}>
        <boxGeometry args={[BOX_WIDTH - .04, .025, .014]} />
        <meshStandardMaterial color="#c9a45f" metalness={.78} roughness={.24} />
      </mesh>
      <mesh position={[0, BOX_HEIGHT - .025, -BOX_DEPTH / 2 - .004]}>
        <boxGeometry args={[BOX_WIDTH - .04, .025, .014]} />
        <meshStandardMaterial color="#c9a45f" metalness={.78} roughness={.24} />
      </mesh>
      <mesh position={[-BOX_WIDTH / 2 - .004, BOX_HEIGHT - .025, 0]}>
        <boxGeometry args={[.014, .025, BOX_DEPTH - .04]} />
        <meshStandardMaterial color="#c9a45f" metalness={.78} roughness={.24} />
      </mesh>
      <mesh position={[BOX_WIDTH / 2 + .004, BOX_HEIGHT - .025, 0]}>
        <boxGeometry args={[.014, .025, BOX_DEPTH - .04]} />
        <meshStandardMaterial color="#c9a45f" metalness={.78} roughness={.24} />
      </mesh>

      <mesh position={[0, BOX_HEIGHT / 2, BOX_DEPTH / 2 + .036]} castShadow>
        <boxGeometry args={[.12, BOX_HEIGHT - .04, .012]} />
        <meshPhysicalMaterial color="#c6a15b" metalness={.72} roughness={.25} clearcoat={.8} />
      </mesh>
      <Text position={[0, .47, BOX_DEPTH / 2 + .045]} fontSize={.105} color="#ead7ad" anchorX="center" anchorY="middle" letterSpacing={.08}>
        ROYAL GIFT
      </Text>

      <group ref={contents} position={[0, .17, 0]}>
        <mesh position={[0, .19, 0]} castShadow>
          <boxGeometry args={[.48, .34, .4]} />
          <meshPhysicalMaterial color="#eee5d4" roughness={.3} metalness={.04} clearcoat={.55} />
        </mesh>
        <mesh position={[0, .19, .205]}>
          <boxGeometry args={[.09, .34, .012]} />
          <meshStandardMaterial color="#b88d48" metalness={.68} roughness={.28} />
        </mesh>
        <mesh position={[0, .37, 0]}>
          <boxGeometry args={[.48, .035, .4]} />
          <meshStandardMaterial color="#c7a361" metalness={.65} roughness={.28} />
        </mesh>
        <mesh position={[0, .405, 0]}>
          <sphereGeometry args={[.075, 16, 12]} />
          <meshPhysicalMaterial color="#e1c47d" metalness={.7} roughness={.22} clearcoat={1} />
        </mesh>
      </group>
      <pointLight ref={innerLight} position={[0, .56, 0]} color="#e5bd70" intensity={.08} distance={2.2} decay={2} />

      <group ref={lid} position={[0, BOX_HEIGHT, -BOX_DEPTH / 2]}>
        <RoundedBox args={[BOX_WIDTH + .08, LID_HEIGHT, BOX_DEPTH + .08]} radius={.035} smoothness={3} position={[0, LID_HEIGHT / 2, BOX_DEPTH / 2]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#111110" metalness={.32} roughness={.2} clearcoat={1} clearcoatRoughness={.16} />
        </RoundedBox>
        <mesh position={[0, LID_HEIGHT + .012, BOX_DEPTH / 2]}>
          <boxGeometry args={[.13, .018, BOX_DEPTH + .035]} />
          <meshPhysicalMaterial color="#c6a15b" metalness={.76} roughness={.23} clearcoat={.75} />
        </mesh>
        <mesh position={[0, LID_HEIGHT + .012, BOX_DEPTH / 2]}>
          <boxGeometry args={[BOX_WIDTH + .035, .018, .12]} />
          <meshPhysicalMaterial color="#c6a15b" metalness={.76} roughness={.23} clearcoat={.75} />
        </mesh>
        <group position={[0, LID_HEIGHT + .045, BOX_DEPTH / 2]}>
          <mesh rotation={[Math.PI / 2, 0, Math.PI / 5]}>
            <torusGeometry args={[.14, .025, 8, 24]} />
            <meshPhysicalMaterial color="#e0bf79" metalness={.78} roughness={.2} clearcoat={1} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, -Math.PI / 5]}>
            <torusGeometry args={[.14, .025, 8, 24]} />
            <meshPhysicalMaterial color="#c49b53" metalness={.78} roughness={.2} clearcoat={1} />
          </mesh>
          <mesh>
            <sphereGeometry args={[.055, 16, 12]} />
            <meshPhysicalMaterial color="#f0d99e" metalness={.72} roughness={.18} clearcoat={1} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function Boutique({ autoRotate, giftOpen, sceneRef }: {
  autoRotate: boolean
  giftOpen: boolean
  sceneRef: { current: THREE.Group | null }
}) {
  useFrame((_, delta) => {
    if (autoRotate && !giftOpen && sceneRef.current) sceneRef.current.rotation.y += delta * .035
  })
  return <group ref={sceneRef}>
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
    <GiftBox open={giftOpen} />
    <Text position={[0, 3.55, -3.18]} fontSize={.65} color="#a8864b" anchorX="center" anchorY="middle">ROYAL GIFT</Text>
    <Text position={[0, 3.05, -3.18]} fontSize={.19} color="#88734f" anchorX="center">A GIFT FOR EVERY STORY</Text>
    {[-5.8, 5.8].map(x => <mesh key={x} position={[x, 2.1, -2.7]}><boxGeometry args={[.08, 4, .08]} /><meshStandardMaterial color="#d1b273" metalness={.7} /></mesh>)}
  </group>
}

type ControlsHandle = ComponentRef<typeof OrbitControls>
type ControlsReference = { current: ControlsHandle | null }

const cameraOverview = new THREE.Vector3(8, 5.2, 9)
const targetOverview = new THREE.Vector3(0, 1.2, -.5)
const giftFocusLocal = new THREE.Vector3(0, 1.55, 1.3)
const giftCameraOffset = new THREE.Vector3(4.7, 2.25, 5.6)

function CameraTransition({
  open,
  controls,
  scene,
  onMovingChange,
}: {
  open: boolean
  controls: ControlsReference
  scene: { current: THREE.Group | null }
  onMovingChange: (moving: boolean) => void
}) {
  const camera = useThree((state) => state.camera)
  const moving = useRef(false)
  const previousOpen = useRef(open)
  const giftFocus = useRef(new THREE.Vector3())
  const giftCamera = useRef(new THREE.Vector3())
  const giftRotation = useRef(new THREE.Quaternion())

  useEffect(() => {
    if (previousOpen.current !== open) {
      previousOpen.current = open
      moving.current = true
      onMovingChange(true)
    }
  }, [open, onMovingChange])

  useFrame((_, delta) => {
    if (!moving.current || !controls.current) return
    let position = cameraOverview
    let target = targetOverview
    if (open && scene.current) {
      scene.current.updateMatrixWorld(true)
      giftFocus.current.copy(giftFocusLocal).applyMatrix4(scene.current.matrixWorld)
      scene.current.getWorldQuaternion(giftRotation.current)
      giftCamera.current.copy(giftCameraOffset).applyQuaternion(giftRotation.current).add(giftFocus.current)
      position = giftCamera.current
      target = giftFocus.current
    }
    const smoothing = 1 - Math.exp(-2.8 * delta)
    camera.position.lerp(position, smoothing)
    controls.current.target.lerp(target, smoothing)
    controls.current.update()

    if (camera.position.distanceToSquared(position) < .001 && controls.current.target.distanceToSquared(target) < .001) {
      camera.position.copy(position)
      controls.current.target.copy(target)
      controls.current.update()
      moving.current = false
      onMovingChange(false)
    }
  })

  return null
}

export default function World3D({ language }: { language: Language }) {
  const [auto, setAuto] = useState(true)
  const [giftOpen, setGiftOpen] = useState(false)
  const [cameraMoving, setCameraMoving] = useState(false)
  const controls = useRef<ControlsHandle>(null)
  const scene = useRef<THREE.Group>(null)
  const isArabic = language === 'ar'

  return <section className="world-section" id="world">
    <div className="section-heading light-heading">
      <span>{isArabic ? 'اكتشف عالمنا' : 'DISCOVER OUR WORLD'}</span>
      <h2>{isArabic ? <>ادخل عالم <i>ROYAL GIFT</i></> : <>Entrez dans l’univers <i>ROYAL GIFT</i></>}</h2>
      <p>{isArabic
        ? 'استكشف البوتيك واسحب للتدوير 360°. افتح صندوق الهدية واكتشف تفاصيله.'
        : 'Explorez la boutique, faites-la pivoter à 360° et ouvrez le coffret pour en découvrir les détails.'}</p>
    </div>
    <div className="world-frame">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [8, 5.2, 9], fov: 42, near: .1, far: 80 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        performance={{ min: .6 }}
      >
        <color attach="background" args={['#211e19']} />
        <ambientLight intensity={1.05} />
        <directionalLight position={[5, 9, 5]} intensity={2.7} castShadow shadow-mapSize={[1024, 1024]} />
        <Suspense fallback={null}>
          <Boutique autoRotate={auto} giftOpen={giftOpen} sceneRef={scene} />
          <Environment preset="apartment" />
          <ContactShadows position={[0, -.025, 0]} opacity={.35} blur={2.5} />
        </Suspense>
        <OrbitControls
          ref={controls}
          makeDefault
          autoRotate={auto && !cameraMoving}
          autoRotateSpeed={.55}
          enableDamping
          dampingFactor={.06}
          enablePan={false}
          minDistance={4.5}
          maxDistance={17}
          maxPolarAngle={Math.PI / 2.02}
          target={[0, 1.2, -.5]}
        />
        <CameraTransition open={giftOpen} controls={controls} scene={scene} onMovingChange={setCameraMoving} />
      </Canvas>
      <div className="world-controls">
        <span>{isArabic ? 'اسحب للتدوير 360° · عجلة الماوس للتقريب' : 'Glissez pour pivoter à 360° · molette pour zoomer'}</span>
        <div className="world-actions">
          <button className="world-tour" onClick={() => setAuto((value) => !value)}>
            {auto
              ? (isArabic ? 'إيقاف الجولة' : 'Mettre en pause')
              : (isArabic ? 'تشغيل الجولة' : 'Reprendre la visite')}
          </button>
          <button className={giftOpen ? 'world-open is-open' : 'world-open'} onClick={() => setGiftOpen((value) => !value)}>
            <Gift size={14} />
            {giftOpen
              ? (isArabic ? 'إغلاق الصندوق' : 'Refermer le coffret')
              : (isArabic ? 'افتح الهدية' : 'Ouvrir le cadeau')}
          </button>
        </div>
      </div>
    </div>
  </section>
}
