import { Link } from 'react-router-dom'
import { HomeProgrammeSections, PublicLinks } from './PublicInformation'

const mission = '1ኛ ጴጥሮስ 3፥15ን በመክተል፣ አማኞች ስለ ክርስቲያናዊ እምነታቸው በቅዱስ ቃሉ፣ በሥነ-መለኮት፣ በታሪክ እና በፍልስፍና እውቀት በመታጠቅ ለሚነሱ ጥያቄዎችና ተቃውሞዎች በጥበብ፣ በድፍረት፣ በየዋህነት እና በፍቅር መልስ መስጠት። በዚህም ለአደባባይና ለግል ውይይቶች ብቁ የሆኑ፣ እምነታቸውን በታማኝነት የሚመሰክሩ እና በንግግራቸውና በአኗኗራቸው የክርስቶስን ባህሪ የሚያንፀባርቁ አማኞችን ለማፍራት እንተጋለን።'

function MissionCard({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`border-l-[3px] border-[#4a9bd0] bg-white px-5 py-6 shadow-[0_12px_35px_rgba(13,48,83,.06)] sm:px-8 ${compact ? 'mx-auto max-w-4xl' : ''}`}>
      <span className="mb-4 block text-[9px] font-bold tracking-[2.4px] text-[#3477ad]">OUR MISSION · 1 PETER 3:15</span>
      <p lang="am" className="m-0 text-[14px] leading-[2.05] text-[#243c56] sm:text-[15px]">{mission}</p>
    </div>
  )
}

export default function Home() {
  return (
    <div className="site-church-background min-h-screen overflow-hidden bg-[#f3f7fb] text-[#101b2b]">
      <header className="relative z-20 flex min-h-[86px] items-center justify-between bg-[#07182d] px-5 text-white sm:px-[clamp(22px,7vw,112px)]">
        <Link to="/" className="flex items-center gap-3 text-white no-underline" aria-label="Pro TRUTH home">
          <span className="grid size-10 place-items-center rounded-full border border-[#76bde9] text-xl text-[#a8dcfa]">✝</span>
          <span className="text-[15px] leading-[1.15] tracking-[2px]">PRO <b className="text-[#a8dcfa]">TRUTH</b><small className="mt-1 block text-[8px] tracking-[1.7px] text-[#9aaec4]">TRAINING & DEVELOPMENT</small></span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          <Link to="/" className="border-b-2 border-[#8acdf4] px-1 py-3 text-[13px] font-medium text-white">Home</Link>
          <Link to="/about" className="px-1 py-3 text-[13px] font-medium text-[#b9c8d9] hover:text-white">About</Link>
          <Link to="/preview" className="px-1 py-3 text-[13px] font-medium text-[#b9c8d9] hover:text-white">Preview</Link>
          <PublicLinks />
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="hidden min-h-11 items-center rounded-[3px] border border-[#4e83b1] px-4 text-xs font-semibold text-white sm:inline-flex">Log in</Link>
          <Link to="/signup" className="inline-flex min-h-11 items-center rounded-[3px] bg-[#d9efff] px-4 text-xs font-bold text-[#0a2a4c]">Sign up <span className="ml-2">↗</span></Link>
        </div>
      </header>

      <main>
        <section className="relative flex min-h-[590px] items-center overflow-hidden bg-[#0b2544] text-white sm:min-h-[660px] md:h-[calc(100vh-86px)] md:max-h-[760px]">
          <img src="/images/church-front.webp" alt="A historic church with a tall steeple and cross" className="absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,18,37,.91)_0%,rgba(5,24,47,.77)_43%,rgba(6,26,48,.13)_100%),linear-gradient(0deg,rgba(3,15,29,.45),transparent_42%)]" />
          <div className="relative z-10 ml-7 w-[88%] max-w-[620px] py-12 sm:ml-[clamp(26px,11vw,170px)] sm:w-[82%]">
            <span className="mb-6 block text-[10px] font-bold tracking-[2.4px] text-[#a9dafa]">PRO TRUTH · TRAINING & DEVELOPMENT</span>
            <h1 className="m-0 mb-6 font-display text-[49px] leading-[1.06] tracking-[-2px] text-white sm:text-[clamp(52px,7vw,88px)]">Know the truth.<br /><em className="font-medium text-[#a9dafa]">Give a reason.</em></h1>
            <p className="mb-8 max-w-[460px] text-[16px] leading-[1.8] text-[#d7e4f0]">Equipping believers to understand, defend, and faithfully communicate the Christian faith.</p>
            <Link to="/about" className="inline-flex min-h-12 items-center bg-[#d9efff] px-5 text-[11px] font-bold tracking-[.3px] text-[#0a2a4c]">Explore our mission <span className="ml-7 text-[16px]">↗</span></Link>
          </div>
          <div className="absolute bottom-9 left-7 flex items-center gap-3 text-[9px] tracking-[2px] text-[#d4e3f0] sm:left-[clamp(26px,11vw,170px)]"><span className="h-px w-[34px] bg-[#8ccbf1]" />FAITH · REASON · WITNESS</div>
        </section>

        <section className="grid items-center gap-9 bg-[#f3f7fb] px-7 py-18 sm:px-[clamp(26px,11vw,170px)] lg:grid-cols-[1.1fr_.9fr] lg:gap-[8%]">
          <div><span className="mb-6 block text-[10px] font-bold tracking-[2.4px] text-[#3477ad]">WHO WE ARE</span><h2 className="m-0 font-display text-[34px] leading-[1.2] tracking-[-.7px] text-[#0b203a] sm:text-[clamp(34px,4vw,51px)]">Rooted in the faith.<br /><span className="text-[#397eb4]">Ready for every question.</span></h2></div>
          <div className="max-w-[440px] pt-5"><p className="text-[14px] leading-[1.95] text-[#607187]">Pro TRUTH is a Christian training and development initiative committed to thoughtful, faithful, and gracious engagement with the questions of our time.</p><Link to="/about" className="mt-5 inline-block text-[12px] font-bold text-[#15558d]">Discover our purpose <span className="ml-3">→</span></Link></div>
        </section>

        <section className="grid min-h-[430px] bg-[#0b2544] text-white md:grid-cols-[1.05fr_.95fr]">
          <div className="h-[260px] overflow-hidden md:h-auto"><img src="/images/church-fathers.webp" alt="Traditional icon depicting Christ surrounded by Church Fathers" className="h-full w-full object-cover" /></div>
          <div className="self-center px-7 py-14 sm:px-[clamp(30px,7vw,105px)]"><span className="mb-6 block text-[10px] font-bold tracking-[2.4px] text-[#a9dafa]">THE WITNESS OF THE CHURCH</span><h2 className="m-0 mb-5 font-display text-[35px] leading-[1.18] sm:text-[clamp(35px,4vw,50px)]">Learning from<br />those who came before.</h2><p className="max-w-[430px] text-[14px] leading-[1.95] text-[#bdcddd]">We value the biblical, theological, historical, and philosophical riches of the Christian tradition as we prepare to give a reasoned account of our hope.</p><div className="my-7 h-px w-[55px] bg-[#83c7ef]" /><span className="text-[9px] tracking-[1.7px] text-[#9fc7e3]">SCRIPTURE · THEOLOGY · HISTORY · PHILOSOPHY</span></div>
        </section>

        <section className="grid items-start gap-9 bg-[#e7f2fb] px-7 py-18 sm:px-[clamp(26px,11vw,170px)] lg:grid-cols-[.8fr_1.2fr] lg:gap-[8%]">
          <div><span className="mb-6 block text-[10px] font-bold tracking-[2.4px] text-[#3477ad]">OUR PURPOSE</span><h2 className="m-0 font-display text-[34px] leading-[1.2] text-[#0b203a] sm:text-[clamp(34px,4vw,51px)]">A faith prepared<br /><span className="text-[#397eb4]">to give an answer.</span></h2></div>
          <MissionCard />
        </section>
        <HomeProgrammeSections />
        <div className="flex flex-wrap gap-4 px-7 pb-6 md:hidden">
          <Link to="/programmes" className="text-sm font-semibold text-[#294765] underline">Training programmes</Link>
          <Link to="/contact" className="text-sm font-semibold text-[#294765] underline">Contact</Link>
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-5 bg-[#061426] px-7 py-9 text-white sm:px-[clamp(26px,7vw,112px)]">
        <div className="flex items-center gap-3 text-[13px] tracking-[1.5px]"><span className="grid size-8 place-items-center rounded-full border border-[#76bde9] text-[17px] text-[#a8dcfa]">✝</span><span>PRO <b className="text-[#a8dcfa]">TRUTH</b></span></div>
        <p className="order-3 w-full text-[10px] tracking-[.4px] text-[#8da4bb] sm:order-0 sm:w-auto">Rooted in truth. Ready to give an answer.</p>
        <span className="text-[10px] tracking-[.4px] text-[#8da4bb]">© {new Date().getFullYear()} PRO TRUTH</span>
      </footer>
    </div>
  )
}
