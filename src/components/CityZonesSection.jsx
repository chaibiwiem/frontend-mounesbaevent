import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCitiesWithCounts } from '../services/listingService';
import { IconChevronLeft, IconChevronRight } from './icons';


function CityCarousel({ cities }) {
  const scrollRef = useRef(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;

    const checkOverflow = () => setOverflowing(el.scrollWidth > el.clientWidth + 1);
    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cities]);

  const scroll = (direction) => {
    scrollRef.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {overflowing && (
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Précédent"
          className="absolute left-0 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white p-2 text-gray-700 shadow-md ring-1 ring-gray-200 transition hover:bg-gray-50"
        >
          <IconChevronLeft className="h-5 w-5" />
        </button>
      )}

      <div
        ref={scrollRef}
        className="flex snap-x scroll-smooth gap-4 overflow-x-auto pt-1 pb-2 [&::-webkit-scrollbar]:hidden"
      >
        {cities.map((city) => (
          <Link
            key={city.id}
            to={`/search?city=${encodeURIComponent(city.name)}`}
            className="w-[220px] shrink-0 snap-start lg:w-auto lg:min-w-[200px] lg:flex-1 lg:shrink rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-rose-300 hover:shadow-md"
          >
            <p className="text-lg font-bold text-gray-900">{city.name}</p>
            <p className="mt-1 text-sm text-gray-500">
              {city.count} prestataire{city.count > 1 ? 's' : ''}
            </p>
          </Link>
        ))}
      </div>

      {overflowing && (
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Suivant"
          className="absolute right-0 top-1/2 z-10 flex -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full bg-white p-2 text-gray-700 shadow-md ring-1 ring-gray-200 transition hover:bg-gray-50"
        >
          <IconChevronRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}


function CityZonesSection({ className = 'pb-16' }) {
  const [cities, setCities] = useState([]);

  useEffect(() => {
    getCitiesWithCounts()
      .then((data) => setCities(data.filter((city) => city.count > 0)))
      .catch(() => setCities([]));
  }, []);

  if (!cities.length) return null;

  return (
    <div className={className}>
      <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
        Professionnels de la fête par zone
      </h2>
      <div className="mt-8">
        <CityCarousel cities={cities} />
      </div>
    </div>
  );
}

export default CityZonesSection;
