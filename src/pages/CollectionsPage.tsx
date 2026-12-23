import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CollectionsPage() {
  const { categories, products } = useStore();

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20">
      <nav className="text-xs text-[#8D7177] mb-5 flex items-center gap-2">
        <Link to="/" className="hover:text-[#3F2B2F]">
          Home
        </Link>
        <span>/</span>
        <span className="text-[#3F2B2F] font-medium">Collections</span>
      </nav>

      <div className="max-w-2xl mb-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#A65E6E] font-semibold">
          Hawaa Directory
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3F2B2F] mt-1">
          Collections
        </h1>
        <p className="text-sm sm:text-base text-[#6E5359] mt-2 leading-relaxed">
          Explore our seasonal homewear lines, from winter velvet and double-faced Heidi fleece to
          everyday cotton-lycra and three-piece robe sets.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <Link
              key={cat.id}
              to={`/collections/${cat.slug}`}
              className="group rounded-2xl bg-white border border-[#EFE0E4] hover:border-[#D7AEBA] overflow-hidden flex flex-col transition"
            >
              <div className="aspect-[4/4] bg-[#F9F3F0] overflow-hidden">
                <img
                  src={cat.image || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg'}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-104 transition duration-500"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold text-[#3F2B2F] group-hover:text-[#8F4D5C] transition">
                      {cat.name}
                    </h2>
                    {cat.arabicName && (
                      <span className="font-arabic text-lg text-[#A65E6E]">{cat.arabicName}</span>
                    )}
                  </div>
                  {cat.description && (
                    <p className="text-xs sm:text-sm text-[#785C62] mt-1.5 leading-relaxed">
                      {cat.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F6EAED] flex items-center justify-between text-xs font-semibold text-[#8F4D5C]">
                  <span>
                    {count} {count === 1 ? 'Piece' : 'Pieces'}
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
