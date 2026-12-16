import { useRef } from 'react'
import { SecretsProvider } from './Secrets'
import ProgressIndicator from './ProgressIndicator'
import Intro from './sections/Intro'
import Gallery from './sections/Gallery'
import Scenes from './sections/Scenes'
import LittleThings from './sections/LittleThings'
import Surprise from './sections/Surprise'
import Letter from './sections/Letter'
import Ending from './sections/Ending'

/** The whole story, top to bottom. Each section is a direct child so the progress rail can find it. */
export default function Journey({ onReplay }) {
  const ref = useRef(null)
  return (
    <SecretsProvider>
      <main ref={ref} className="relative overflow-x-clip">
        <ProgressIndicator containerRef={ref} />
        <Intro />
        <Gallery />
        <Scenes />
        <LittleThings />
        <Surprise />
        <Letter />
        <Ending onReplay={onReplay} />
      </main>
    </SecretsProvider>
  )
}
