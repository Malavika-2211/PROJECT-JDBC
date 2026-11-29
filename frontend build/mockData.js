/**
 * TEMPORARY SAMPLE DATA (Milestone 2)
 * =========================================================================
 * NOTE FOR COLLEGE PROJECT / VIVA:
 * This file provides realistic temporary mock data so we can develop, test,
 * and visually polish the React UI before connecting to the Java backend.
 * 
 * In Milestone 6, every function in this service will be replaced by genuine
 * HTTP fetch calls communicating with Jakarta Servlets and MySQL!
 * =========================================================================
 */

export const INITIAL_TRIPS = [
  {
    trip_id: 1,
    transport_type: 'BUS',
    service_name: 'TravelEase Volvo Multi-Axle AC Sleeper',
    source: 'New York',
    destination: 'Boston',
    departure_time: '07:00 AM',
    arrival_time: '11:30 AM',
    duration: '4h 30m',
    fare: 38.00,
    total_seats: 32,
    available_seats: 26,
    status: 'ACTIVE'
  },
  {
    trip_id: 2,
    transport_type: 'BUS',
    service_name: 'CityConnect Express AC Semi-Sleeper',
    source: 'New York',
    destination: 'Washington DC',
    departure_time: '08:30 AM',
    arrival_time: '01:00 PM',
    duration: '4h 30m',
    fare: 32.00,
    total_seats: 32,
    available_seats: 22,
    status: 'ACTIVE'
  },
  {
    trip_id: 3,
    transport_type: 'BUS',
    service_name: 'MetroTransit Night Luxury Express',
    source: 'Boston',
    destination: 'Washington DC',
    departure_time: '10:00 PM',
    arrival_time: '06:30 AM',
    duration: '8h 30m',
    fare: 55.00,
    total_seats: 32,
    available_seats: 18,
    status: 'ACTIVE'
  },
  {
    trip_id: 4,
    transport_type: 'BUS',
    service_name: 'Hudson Cruiser AC Seater',
    source: 'New York',
    destination: 'Philadelphia',
    departure_time: '09:15 AM',
    arrival_time: '11:30 AM',
    duration: '2h 15m',
    fare: 22.00,
    total_seats: 32,
    available_seats: 28,
    status: 'ACTIVE'
  },
  {
    trip_id: 101,
    transport_type: 'TRAIN',
    service_name: 'Acela Express High-Speed 2154',
    source: 'New York',
    destination: 'Boston',
    departure_time: '06:30 AM',
    arrival_time: '10:15 AM',
    duration: '3h 45m',
    fare: 68.00,
    total_seats: 48,
    available_seats: 34,
    status: 'ACTIVE'
  },
  {
    trip_id: 102,
    transport_type: 'TRAIN',
    service_name: 'Northeast Regional Superfast 171',
    source: 'New York',
    destination: 'Washington DC',
    departure_time: '07:15 AM',
    arrival_time: '10:45 AM',
    duration: '3h 30m',
    fare: 52.00,
    total_seats: 48,
    available_seats: 40,
    status: 'ACTIVE'
  },
  {
    trip_id: 103,
    transport_type: 'TRAIN',
    service_name: 'Keystone Intercity Express 642',
    source: 'Philadelphia',
    destination: 'New York',
    departure_time: '02:00 PM',
    arrival_time: '03:35 PM',
    duration: '1h 35m',
    fare: 28.00,
    total_seats: 48,
    available_seats: 30,
    status: 'ACTIVE'
  },
  {
    trip_id: 104,
    transport_type: 'TRAIN',
    service_name: 'Coastal Coast-to-Coast Express',
    source: 'Boston',
    destination: 'Philadelphia',
    departure_time: '11:00 AM',
    arrival_time: '04:20 PM',
    duration: '5h 20m',
    fare: 74.00,
    total_seats: 48,
    available_seats: 25,
    status: 'ACTIVE'
  }
];

export const POPULAR_ROUTES = [
  { source: 'New York', destination: 'Boston', type: 'BUS & TRAIN', startingFare: '$38.00' },
  { source: 'New York', destination: 'Washington DC', type: 'BUS & TRAIN', startingFare: '$32.00' },
  { source: 'New York', destination: 'Philadelphia', type: 'BUS & TRAIN', startingFare: '$22.00' },
  { source: 'Boston', destination: 'Washington DC', type: 'BUS & TRAIN', startingFare: '$55.00' }
];

export const INITIAL_USER_BOOKINGS = [
  {
    booking_id: 1,
    booking_reference: 'TE-2026-84912',
    trip_id: 101,
    service_name: 'Acela Express High-Speed 2154',
    transport_type: 'TRAIN',
    source: 'New York',
    destination: 'Boston',
    journey_date: '2026-10-24',
    departure_time: '06:30 AM',
    arrival_time: '10:15 AM',
    seats: ['2A', '2B'],
    passengers: [
      { name: 'Malavika', age: 21, gender: 'Female' },
      { name: 'Sam Taylor', age: 20, gender: 'Female' }
    ],
    total_amount: 136.00,
    booking_date: '2026-10-15',
    status: 'CONFIRMED'
  },
  {
    booking_id: 2,
    booking_reference: 'TE-2026-31902',
    trip_id: 2,
    service_name: 'CityConnect Express AC Semi-Sleeper',
    transport_type: 'BUS',
    source: 'New York',
    destination: 'Washington DC',
    journey_date: '2026-09-15',
    departure_time: '08:30 AM',
    arrival_time: '01:00 PM',
    seats: ['4C'],
    passengers: [
      { name: 'Malavika', age: 21, gender: 'Female' }
    ],
    total_amount: 32.00,
    booking_date: '2026-09-10',
    status: 'COMPLETED'
  },
  {
    booking_id: 3,
    booking_reference: 'TE-2026-19401',
    trip_id: 3,
    service_name: 'MetroTransit Night Luxury Express',
    transport_type: 'BUS',
    source: 'Boston',
    destination: 'Washington DC',
    journey_date: '2026-08-02',
    departure_time: '10:00 PM',
    arrival_time: '06:30 AM',
    seats: ['1B'],
    passengers: [
      { name: 'Malavika', age: 21, gender: 'Female' }
    ],
    total_amount: 55.00,
    booking_date: '2026-07-28',
    status: 'CANCELLED'
  }
];

// Helper to generate seat matrix for a trip
export function generateSeatsForTrip(trip) {
  const seats = [];
  const isBus = trip.transport_type === 'BUS';
  const totalRows = isBus ? 8 : 12; // 8 rows * 4 = 32 seats for bus, 12 rows * 4 = 48 seats for train
  const columns = ['A', 'B', 'C', 'D'];

  // Seeded mock booked seats for demonstration
  const bookedSeatCodes = isBus 
    ? ['1A', '2C', '3D', '5B', '7A', '8D'] 
    : ['1A', '1B', '3C', '4D', '6A', '7B', '9C', '11D', '12A', '12B'];

  for (let r = 1; r <= totalRows; r++) {
    for (let c of columns) {
      const seatNumber = `${r}${c}`;
      const isBooked = bookedSeatCodes.includes(seatNumber);
      seats.push({
        seat_id: `${trip.trip_id}-${seatNumber}`,
        seat_number: seatNumber,
        row: r,
        column: c,
        status: isBooked ? 'BOOKED' : 'AVAILABLE'
      });
    }
  }
  return seats;
}
