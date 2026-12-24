import { Hero } from '../components/home/Hero'
import { LessonIntro } from '../components/home/LessonIntro'
import { RecordsPreview } from '../components/home/RecordsPreview'
import { ToolsIntro } from '../components/home/ToolsIntro'
import { HomeHeader } from '../components/layout/HomeHeader'

export function HomePage() {
  return (
    <>
      <HomeHeader />
      <Hero />
      <LessonIntro />
      <ToolsIntro />
      <RecordsPreview />
    </>
  )
}
