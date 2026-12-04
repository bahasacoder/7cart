//import HeaderMenu from './header-menu'
import HeroSection from './hero-section'
import herodata from '@/data/heroData.json'
/*
const navigationData: NavigationSection[] = [

*/
// const menudata =  
const HeroPage = () => {
  return (


      <main className='flex flex-col'>
        <HeroSection menudata = {herodata} />
      </main>
  )
}

export default HeroPage
