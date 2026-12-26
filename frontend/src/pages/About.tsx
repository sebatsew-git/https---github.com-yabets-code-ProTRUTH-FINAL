import { Link } from 'react-router-dom'
import { PublicLinks } from './PublicInformation'

const mission = '1ኛ ጴጥሮስ 3፥15ን በመክተል፣ አማኞች ስለ ክርስቲያናዊ እምነታቸው በቅዱስ ቃሉ፣ በሥነ-መለኮት፣ በታሪክ እና በፍልስፍና እውቀት በመታጠቅ ለሚነሱ ጥያቄዎችና ተቃውሞዎች በጥበብ፣ በድፍረት፣ በየዋህነት እና በፍቅር መልስ መስጠት። በዚህም ለአደባባይና ለግል ውይይቶች ብቁ የሆኑ፣ እምነታቸውን በታማኝነት የሚመሰክሩ እና በንግግራቸውና በአኗኗራቸው የክርስቶስን ባህሪ የሚያንፀባርቁ አማኞችን ለማፍራት እንተጋለን።'

export default function About() {
  return (
    <div className="site-church-background min-h-screen bg-[#f3f7fb] text-[#101b2b]">
      <header className="flex min-h-[86px] items-center justify-between bg-[#07182d] px-5 text-white sm:px-[clamp(22px,7vw,112px)]">
        <Link to="/" className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full border border-[#76bde9] text-xl text-[#a8dcfa]">✝</span><span className="text-[15px] tracking-[2px]">PRO <b className="text-[#a8dcfa]">TRUTH</b><small className="mt-1 block text-[8px] tracking-[1.7px] text-[#9aaec4]">TRAINING & DEVELOPMENT</small></span></Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex"><Link to="/" className="text-[13px] text-[#b9c8d9] hover:text-white">Home</Link><Link to="/about" className="border-b-2 border-[#8acdf4] py-3 text-[13px] text-white">About</Link><Link to="/preview" className="text-[13px] text-[#b9c8d9] hover:text-white">Preview</Link></nav>
        <Link to="/signup" className="min-h-11 items-center rounded-[3px] border border-[#4e83b1] px-4 text-xs font-semibold hidden sm:inline-flex">Explore <span className="ml-2 text-[#9ed4f4]">↗</span></Link>
      </header>
      <nav aria-label="Explore the website" className="flex flex-wrap gap-5 bg-[#0b2544] px-5 sm:px-[clamp(22px,7vw,112px)]"><PublicLinks /></nav>
      <main>
        <section className="bg-[linear-gradient(110deg,#07182d,#174b7d)] px-7 py-24 text-white sm:px-[clamp(26px,11vw,170px)] sm:py-28"><span className="mb-6 block text-[10px] font-bold tracking-[2.4px] text-[#a9dafa]">ABOUT PRO TRUTH</span><h1 className="m-0 font-display text-[48px] leading-[1.1] sm:text-[clamp(48px,6vw,72px)]">Truth deserves<br /><em className="font-medium text-[#a9dafa]">thoughtful witness.</em></h1><p className="mt-6 text-[15px] text-[#c8d8e8]">Training believers to speak with clarity, conviction, humility, and love.</p></section>
        <section className="grid items-center gap-9 px-7 py-18 sm:px-[clamp(26px,11vw,170px)] lg:grid-cols-[.9fr_1.1fr] lg:gap-[8%]"><div><span className="mb-6 block text-[10px] font-bold tracking-[2.4px] text-[#3477ad]">OUR MISSION</span><h2 className="m-0 font-display text-[34px] leading-[1.2] text-[#0b203a] sm:text-[clamp(34px,4vw,51px)]">Prepared in knowledge.<br /><span className="text-[#397eb4]">Faithful in character.</span></h2></div><div className="border-l-[3px] border-[#4a9bd0] bg-white px-5 py-6 shadow-[0_12px_35px_rgba(13,48,83,.06)] sm:px-8"><span className="mb-4 block text-[9px] font-bold tracking-[2.4px] text-[#3477ad]">OUR MISSION · 1 PETER 3:15</span><p lang="am" className="m-0 text-[15px] leading-[2.05] text-[#243c56]">{mission}</p></div></section>
        <section className="grid grid-cols-2 gap-5 bg-[#0b2544] px-7 py-12 text-white sm:grid-cols-4 sm:px-[clamp(26px,11vw,170px)]">{['Holy Scripture', 'Theology', 'History', 'Philosophy'].map((item, index) => <div key={item}><span className="text-[11px] tracking-[1px] text-[#8bcaf0]">0{index + 1}</span><h3 className="mt-3 font-display text-[22px]">{item}</h3><p className="text-[11px] leading-[1.8] text-[#a9bbcd]">Study deeply, think carefully, and communicate the Christian faith faithfully.</p></div>)}</section>
        <section className="grid gap-4 px-7 py-14 sm:grid-cols-2 sm:px-[clamp(26px,11vw,170px)]">
          {[
            ['Our Vision', 'To equip believers to give a thoughtful and gracious account of their faith.'],
            ['Our Training Philosophy', 'Learning brings Scripture, theology, history and philosophy into conversation with the questions people ask.'],
            ['Our Team', 'Team profiles have not yet been published.'],
            ['Statement of Faith', 'Pro TRUTH is a Christian training and development initiative. Its mission is grounded in the witness of Scripture and the Christian faith.'],
          ].map(([title, text]) => <article key={title} className="rounded-xl border border-[#dce6f0] bg-white p-6">
            <h2 className="font-display text-2xl text-[#0b203a]">{title}</h2>
            <p className="mt-3 leading-7 text-[#536077]">{text}</p>
          </article>)}
        </section>
      </main>
    </div>
  )
}
