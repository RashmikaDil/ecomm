'use client';

import { Link } from '@/i18n/routing';

export default function ServiceCard({ service }) {
  return (
    <Link href={`/services/${service.id}`} className="group block h-full">
      <div className="border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl transition-shadow bg-white flex flex-col h-full hover:border-blue-100">
        <div className="p-6 flex flex-col flex-grow items-center text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            {/* Using an image icon for the service */}
            {service.iconUrl ? (
              <img src={service.iconUrl} alt="" className="w-8 h-8 object-contain" />
            ) : (
              <span className="text-2xl">✨</span>
            )}
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
            {service.name}
          </h3>
          <p className="text-gray-500 mb-4 line-clamp-3">
            {service.description}
          </p>
          <div className="mt-auto font-bold text-gray-900 pt-4 w-full border-t border-gray-100">
            Starting from Rs. {service.basePrice}
          </div>
        </div>
      </div>
    </Link>
  );
}
