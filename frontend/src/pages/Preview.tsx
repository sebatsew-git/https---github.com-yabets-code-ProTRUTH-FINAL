import { Link } from 'react-router-dom'

export default function Preview() {
  return (
    <main className="site-church-background min-h-screen bg-[#f3f7fb] text-[#101b2b]">
      <section className="relative h-[340px] overflow-hidden bg-[#0b2544] sm:h-[420px]">
        <img src="/images/church-front.webp" alt="Church exterior preview" className="h-full w-full object-cover object-center brightness-[.58]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white"><span className="mb-6 text-[10px] font-bold tracking-[2.4px] text-[#a9dafa]">WEBSITE PREVIEW</span><h1 className="m-0 font-display text-[48px] sm:text-[clamp(48px,7vw,76px)]">Pro TRUTH</h1><p className="mt-2 text-[10px] tracking-[3px] uppercase">Training & Development</p></div>
      </section>
      <section className="px-7 py-18 text-center sm:px-[clamp(26px,11vw,170px)]"><span className="mb-5 block text-[10px] font-bold tracking-[2.4px] text-[#3477ad]">OUR MISSION · 1 PETER 3:15</span><h2 className="mb-9 font-display text-[34px] leading-[1.2] text-[#0b203a] sm:text-[clamp(34px,4vw,51px)]">Equipping believers<br /><span className="text-[#397eb4]">to give a reason for hope.</span></h2><div className="mx-auto max-w-4xl border-l-[3px] border-[#4a9bd0] bg-white px-5 py-6 text-left shadow-[0_12px_35px_rgba(13,48,83,.06)] sm:px-8"><p lang="am" className="m-0 text-center text-[14px] leading-[2.05] text-[#243c56] sm:text-[15px]">1ኛ ጴጥሮስ 3፥15ን በመክተል፣ አማኞች ስለ ክርስቲያናዊ እምነታቸው በቅዱስ ቃሉ፣ በሥነ-መለኮት፣ በታሪክ እና በፍልስፍና እውቀት በመታጠቅ ለሚነሱ ጥያቄዎችና ተቃውሞዎች በጥበብ፣ በድፍረት፣ በየዋህነት እና በፍቅር መልስ መስጠት።</p></div><Link to="/" className="mt-8 inline-flex min-h-11 items-center bg-[#07182d] px-5 text-sm font-bold text-white">Back to home</Link></section>
    </main>
  )
}
