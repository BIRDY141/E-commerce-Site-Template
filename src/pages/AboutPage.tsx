import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { settings } = useStore();
  if (!settings) return null;

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-14">
      <nav className="text-xs text-[#8D7177] flex items-center gap-2">
        <Link to="/" className="hover:text-[#3F2B2F]">
          Home
        </Link>
        <span>/</span>
        <span className="text-[#3F2B2F] font-medium">About</span>
      </nav>

      {/* Brand Intro */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-6 space-y-4">
          <p className="font-arabic text-2xl text-[#A65E6E]">{settings.arabicName}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3F2B2F] leading-tight">
            {settings.tagline}
          </h1>
          <p className="text-sm sm:text-base text-[#664D52] leading-relaxed">
            Hawaa ({settings.arabicName}) started with a simple idea: the pieces you wear at home
            every morning and night deserve thoughtful fabrics, feminine details, and relaxed cuts
            that stay soft wash after wash.
          </p>
          <p className="text-sm sm:text-base text-[#664D52] leading-relaxed">
            Based in Egypt and delivering across Cairo and Giza, we curate seasonal two-piece
            pajamas, three-piece robe sets, and breathable cotton loungewear at accessible prices.
          </p>
        </div>

        <div className="md:col-span-6">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#EFE0E4] bg-[#F5ECE8]">
            <img
              src="https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/robe-three-piece.jpg"
              alt="Hawaa three-piece robe set"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Fabrics Guide */}
      <section className="space-y-5 pt-6 border-t border-[#EFE0E4]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#A65E6E] font-semibold">
            Materials
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#3F2B2F] mt-0.5">
            Our Seasonal Fabrics
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-2">
            <p className="font-arabic text-lg text-[#A65E6E]">قطيفة مبطنة وشتوي</p>
            <h3 className="font-semibold text-base text-[#3F2B2F]">Double-Lined Plush &amp; Velvet</h3>
            <p className="text-xs sm:text-sm text-[#74585F] leading-relaxed">
              Soft inside and out for colder winter evenings, finished with satin or pastel contrast
              piping along the collar and cuffs.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-2">
            <p className="font-arabic text-lg text-[#A65E6E]">هايدي وشين مضلع</p>
            <h3 className="font-semibold text-base text-[#3F2B2F]">Double-Faced Heidi Fleece</h3>
            <p className="text-xs sm:text-sm text-[#74585F] leading-relaxed">
              Lightweight warmth with a smooth inner face and soft ribbed texture — ideal for lounge
              pullovers, joggers, and three-piece robe sets.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-2">
            <p className="font-arabic text-lg text-[#A65E6E]">قطن شعيرات ليكرا</p>
            <h3 className="font-semibold text-base text-[#3F2B2F]">Cotton Lycra Blend</h3>
            <p className="text-xs sm:text-sm text-[#74585F] leading-relaxed">
              Breathable everyday jersey with gentle stretch that drapes comfortably without
              clinging, available up to Plus Size.
            </p>
          </div>
        </div>
      </section>

      {/* Sizing Guide */}
      <section className="rounded-2xl bg-[#FDF5F6] border border-[#EFE0E4] p-6 sm:p-10 space-y-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#A65E6E] font-semibold">
            Fit Reference
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#3F2B2F] mt-0.5">
            Sizing Guide
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E7D2D8] text-[#3F2B2F]">
                <th className="py-3 pr-4 font-semibold">Size Label</th>
                <th className="py-3 px-4 font-semibold">Recommended Weight</th>
                <th className="py-3 pl-4 font-semibold">Fit Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE0E4] text-[#664D52]">
              <tr>
                <td className="py-3 pr-4 font-medium text-[#3F2B2F]">Free Size</td>
                <td className="py-3 px-4">50 – 82 kg</td>
                <td className="py-3 pl-4">Relaxed cut with flexible elasticated waistbands.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#3F2B2F]">S / M &amp; L / XL</td>
                <td className="py-3 px-4">50 – 70 kg / 70 – 88 kg</td>
                <td className="py-3 pl-4">Structured button-up sets with tailored sleeve length.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#3F2B2F]">Plus Size (بيج سايز)</td>
                <td className="py-3 px-4">85 – 120 kg</td>
                <td className="py-3 pl-4">Generous cotton-lycra drape designed for full ease of movement.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-2">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] text-white text-xs uppercase tracking-wider font-semibold transition"
          >
            Explore the Collection
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
