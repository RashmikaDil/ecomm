import ServiceCard from '@/components/ServiceCard';

export default async function ServicesPage() {
  const services = [
    { id: '1', name: 'Logo Design', description: 'Professional logo design for your brand.', basePrice: '15000', iconUrl: 'https://cdn-icons-png.flaticon.com/512/1006/1006509.png' },
    { id: '2', name: 'Astrology Reading', description: 'Detailed birth chart reading.', basePrice: '5000', iconUrl: 'https://cdn-icons-png.flaticon.com/512/3063/3063162.png' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">Our Services</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map(service => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}
