const About = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
          About CampusConnect
        </h1>
        
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Our Mission
          </h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            CampusConnect is designed to streamline the booking process for campus resources,
            making it easier for staff and clubs to reserve auditoriums and vehicles for their events.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Our platform provides a centralized system where users can view available resources,
            submit booking requests, and manage their reservations efficiently.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-blue-600 mb-3">
              Easy Booking
            </h3>
            <p className="text-gray-600">
              Simple and intuitive interface for booking auditoriums and vehicles
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-blue-600 mb-3">
              Real-time Updates
            </h3>
            <p className="text-gray-600">
              Stay informed with instant notifications on booking status
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-blue-600 mb-3">
              Admin Control
            </h3>
            <p className="text-gray-600">
              Efficient approval workflow for administrators to manage requests
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
