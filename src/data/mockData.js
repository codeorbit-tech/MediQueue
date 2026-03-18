// ─── localStorage helpers ───
const STORAGE_KEYS = {
    BOOKINGS: 'mediqueue_bookings',
    TOKEN_STATE: 'mediqueue_token_state',
};

const loadFromStorage = (key, fallback) => {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch { return fallback; }
};

const saveToStorage = (key, data) => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { }
};

// ─── Clinics ───
export const clinics = [
    {
        id: 1,
        name: 'City Care Hospital',
        address: '123 Health Avenue, Sector 12',
        city: 'Mumbai',
        phone: '+91 98765 43210',
        workingHours: '8:00 AM – 8:00 PM',
        active: true,
        rating: 4.8,
        totalDoctors: 5,
        image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&h=400&fit=crop',
        description: 'A multi-specialty hospital offering world-class healthcare services with state-of-the-art facilities.',
    },
    {
        id: 2,
        name: 'Green Valley Clinic',
        address: '45 Park Road, Near Central Mall',
        city: 'Delhi',
        phone: '+91 98765 43211',
        workingHours: '9:00 AM – 6:00 PM',
        active: true,
        rating: 4.5,
        totalDoctors: 3,
        image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&h=400&fit=crop',
        description: 'A family-friendly clinic providing compassionate care in a comfortable environment.',
    },
    {
        id: 3,
        name: 'Sunrise Medical Center',
        address: '78 Main Street, Downtown',
        city: 'Bangalore',
        phone: '+91 98765 43212',
        workingHours: '7:00 AM – 9:00 PM',
        active: true,
        rating: 4.9,
        totalDoctors: 8,
        image: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=600&h=400&fit=crop',
        description: 'Premier medical center with advanced diagnostic facilities and experienced specialists.',
    },
    {
        id: 4,
        name: 'Harmony Health Hub',
        address: '22 Lake View Road',
        city: 'Chennai',
        phone: '+91 98765 43213',
        workingHours: '8:30 AM – 7:30 PM',
        active: true,
        rating: 4.6,
        totalDoctors: 4,
        image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=400&fit=crop',
        description: 'Holistic healthcare provider focusing on patient comfort and modern medicine.',
    },
    {
        id: 5,
        name: 'Metro Multispecialty',
        address: '156 Ring Road, Phase 2',
        city: 'Hyderabad',
        phone: '+91 98765 43214',
        workingHours: '24 Hours',
        active: true,
        rating: 4.7,
        totalDoctors: 12,
        image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600&h=400&fit=crop',
        description: 'Round-the-clock emergency and specialty services with cutting-edge technology.',
    },
    {
        id: 6,
        name: 'Wellness First Clinic',
        address: '90 Garden Street',
        city: 'Mumbai',
        phone: '+91 98765 43215',
        workingHours: '10:00 AM – 5:00 PM',
        active: false,
        rating: 4.2,
        totalDoctors: 2,
        image: 'https://images.unsplash.com/photo-1551076805-e1869033e561?w=600&h=400&fit=crop',
        description: 'A boutique clinic specializing in preventive care and wellness programs.',
    },
    {
        id: 7,
        name: 'Apollo Life Clinic',
        address: '33 MG Road, Koramangala',
        city: 'Bangalore',
        phone: '+91 98765 43216',
        workingHours: '8:00 AM – 10:00 PM',
        active: true,
        rating: 4.8,
        totalDoctors: 6,
        image: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600&h=400&fit=crop',
        description: 'Trusted healthcare brand with a network of specialists and modern diagnostic labs.',
    },
    {
        id: 8,
        name: 'Care Plus Hospital',
        address: '67 Anna Nagar East',
        city: 'Chennai',
        phone: '+91 98765 43217',
        workingHours: '7:00 AM – 11:00 PM',
        active: true,
        rating: 4.4,
        totalDoctors: 5,
        image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&h=400&fit=crop',
        description: 'Affordable quality healthcare with 24/7 emergency services and dedicated ICU.',
    },
    {
        id: 9,
        name: 'Fortis Health Clinic',
        address: '12 Jubilee Hills',
        city: 'Hyderabad',
        phone: '+91 98765 43218',
        workingHours: '9:00 AM – 8:00 PM',
        active: true,
        rating: 4.6,
        totalDoctors: 4,
        image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&h=400&fit=crop',
        description: 'Premium healthcare facility known for cardiology and orthopedic excellence.',
    },
    {
        id: 10,
        name: 'Medanta Clinic',
        address: '88 Connaught Place',
        city: 'Delhi',
        phone: '+91 98765 43219',
        workingHours: '8:00 AM – 9:00 PM',
        active: true,
        rating: 4.7,
        totalDoctors: 7,
        image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&h=400&fit=crop',
        description: 'World-class diagnostics and treatment with a patient-first approach.',
    },
];

// ─── Doctors ───
export const doctors = [
    // Clinic 1 – City Care Hospital (3 doctors)
    { id: 1, clinicId: 1, name: 'Dr. Aisha Patel', specialty: 'Cardiologist', availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop' },
    { id: 2, clinicId: 1, name: 'Dr. Rahul Sharma', specialty: 'General Physician', availableDays: ['Mon', 'Wed', 'Fri'], image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop' },
    { id: 3, clinicId: 1, name: 'Dr. Priya Menon', specialty: 'Dermatologist', availableDays: ['Tue', 'Thu', 'Sat'], image: 'https://images.unsplash.com/photo-1594824476967-48c8b964f137?w=200&h=200&fit=crop' },
    // Clinic 2 – Green Valley Clinic (2 doctors)
    { id: 4, clinicId: 2, name: 'Dr. Vikram Singh', specialty: 'Orthopedic', availableDays: ['Mon', 'Tue', 'Thu', 'Fri'], image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&h=200&fit=crop' },
    { id: 5, clinicId: 2, name: 'Dr. Neha Gupta', specialty: 'Pediatrician', availableDays: ['Mon', 'Wed', 'Fri', 'Sat'], image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=200&h=200&fit=crop' },
    // Clinic 3 – Sunrise Medical Center (2 doctors)
    { id: 6, clinicId: 3, name: 'Dr. Arjun Reddy', specialty: 'Neurologist', availableDays: ['Mon', 'Tue', 'Wed', 'Fri'], image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&h=200&fit=crop' },
    { id: 7, clinicId: 3, name: 'Dr. Sneha Iyer', specialty: 'ENT Specialist', availableDays: ['Tue', 'Wed', 'Thu', 'Sat'], image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=200&h=200&fit=crop' },
    // Clinic 4 – Harmony Health Hub (1 doctor — single, plain numbers)
    { id: 8, clinicId: 4, name: 'Dr. Karan Malhotra', specialty: 'General Physician', availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop' },
    // Clinic 5 – Metro Multispecialty (3 doctors)
    { id: 9, clinicId: 5, name: 'Dr. Meera Joshi', specialty: 'Cardiologist', availableDays: ['Mon', 'Wed', 'Fri'], image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop' },
    { id: 10, clinicId: 5, name: 'Dr. Suresh Kumar', specialty: 'Surgeon', availableDays: ['Mon', 'Tue', 'Thu'], image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&h=200&fit=crop' },
    { id: 11, clinicId: 5, name: 'Dr. Fatima Khan', specialty: 'Gynecologist', availableDays: ['Tue', 'Wed', 'Fri', 'Sat'], image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=200&h=200&fit=crop' },
    // Clinic 7 – Apollo Life Clinic (2 doctors)
    { id: 12, clinicId: 7, name: 'Dr. Rohan Desai', specialty: 'Ophthalmologist', availableDays: ['Mon', 'Tue', 'Wed', 'Fri'], image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&h=200&fit=crop' },
    { id: 13, clinicId: 7, name: 'Dr. Ananya Rao', specialty: 'Dermatologist', availableDays: ['Mon', 'Wed', 'Thu', 'Sat'], image: 'https://images.unsplash.com/photo-1594824476967-48c8b964f137?w=200&h=200&fit=crop' },
    // Clinic 8 – Care Plus Hospital (2 doctors)
    { id: 14, clinicId: 8, name: 'Dr. Sameer Nair', specialty: 'General Physician', availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop' },
    { id: 15, clinicId: 8, name: 'Dr. Kavya Pillai', specialty: 'Pediatrician', availableDays: ['Tue', 'Thu', 'Sat'], image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop' },
    // Clinic 9 – Fortis (1 doctor — single, plain numbers)
    { id: 16, clinicId: 9, name: 'Dr. Aman Verma', specialty: 'Cardiologist', availableDays: ['Mon', 'Wed', 'Fri', 'Sat'], image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&h=200&fit=crop' },
    // Clinic 10 – Medanta (2 doctors)
    { id: 17, clinicId: 10, name: 'Dr. Ishaan Malik', specialty: 'Surgeon', availableDays: ['Mon', 'Tue', 'Thu', 'Fri'], image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&h=200&fit=crop' },
    { id: 18, clinicId: 10, name: 'Dr. Riya Chatterjee', specialty: 'Neurologist', availableDays: ['Wed', 'Thu', 'Fri', 'Sat'], image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=200&h=200&fit=crop' },
];

// ─── Token Utilities ───

/** Extract initials from doctor name: "Dr. Aisha Patel" → "AP" */
export const getDoctorInitials = (doctorName) => {
    const parts = doctorName.replace(/^Dr\.?\s*/i, '').trim().split(/\s+/);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
};

/** Check if a clinic has multiple doctors */
export const clinicHasMultipleDoctors = (clinicId) => {
    return doctors.filter(d => d.clinicId === Number(clinicId)).length > 1;
};

/** Format a token: uses doctor initials prefix if clinic has >1 doctor, otherwise plain number */
export const formatToken = (doctorId, number) => {
    const doctor = getDoctorById(doctorId);
    if (!doctor) return String(number).padStart(3, '0');
    const multiDoc = clinicHasMultipleDoctors(doctor.clinicId);
    const numStr = String(number).padStart(3, '0');
    if (multiDoc) {
        return `${getDoctorInitials(doctor.name)}-${numStr}`;
    }
    return numStr;
};

// ─── Default Token State (simulated live queues) ───
const defaultTokenState = {
    1: {
        currentTokenNumber: 4,
        totalCount: 12,
        servedCount: 3,
        queue: [
            { number: 1, name: 'Ankit Verma', phone: '9876500001', status: 'done' },
            { number: 2, name: 'Sita Devi', phone: '9876500003', status: 'done' },
            { number: 3, name: 'Maya Sharma', phone: '9876500004', status: 'done' },
            { number: 4, name: 'Deepa Jain', phone: '9876500006', status: 'in-progress' },
            { number: 5, name: 'Kavita Rao', phone: '9876500008', status: 'waiting' },
            { number: 6, name: 'Manish Tiwari', phone: '9876500009', status: 'waiting' },
            { number: 7, name: 'Rekha Singh', phone: '9876500010', status: 'waiting' },
            { number: 8, name: 'Ganesh Patil', phone: '9876500011', status: 'waiting' },
            { number: 9, name: 'Pooja Desai', phone: '9876500012', status: 'waiting' },
            { number: 10, name: 'Ram Prasad', phone: '9876500002', status: 'waiting' },
            { number: 11, name: 'Raju Kumar', phone: '9876500005', status: 'waiting' },
            { number: 12, name: 'Sunil Yadav', phone: '9876500007', status: 'waiting' },
        ],
    },
    4: {
        currentTokenNumber: 2,
        totalCount: 6,
        servedCount: 1,
        queue: [
            { number: 1, name: 'Ajay Nair', phone: '9876500020', status: 'done' },
            { number: 2, name: 'Chitra Das', phone: '9876500022', status: 'in-progress' },
            { number: 3, name: 'Ela Menon', phone: '9876500024', status: 'waiting' },
            { number: 4, name: 'Faiz Ahmed', phone: '9876500025', status: 'waiting' },
            { number: 5, name: 'Bindu Pillai', phone: '9876500021', status: 'waiting' },
            { number: 6, name: 'Dev Anand', phone: '9876500023', status: 'waiting' },
        ],
    },
    6: {
        currentTokenNumber: 3,
        totalCount: 8,
        servedCount: 2,
        queue: [
            { number: 1, name: 'Shyam Das', phone: '9876500030', status: 'done' },
            { number: 2, name: 'Preet Kaur', phone: '9876500031', status: 'done' },
            { number: 3, name: 'Jaya Mohan', phone: '9876500032', status: 'in-progress' },
            { number: 4, name: 'Lakshmi V.', phone: '9876500033', status: 'waiting' },
            { number: 5, name: 'Naveen Raj', phone: '9876500034', status: 'waiting' },
            { number: 6, name: 'Sanjay Rao', phone: '9876500035', status: 'waiting' },
            { number: 7, name: 'Meena Kumari', phone: '9876500036', status: 'waiting' },
            { number: 8, name: 'Arun Kumar', phone: '9876500037', status: 'waiting' },
        ],
    },
    9: {
        currentTokenNumber: 1,
        totalCount: 5,
        servedCount: 0,
        queue: [
            { number: 1, name: 'Tarun Mehta', phone: '9876500040', status: 'in-progress' },
            { number: 2, name: 'Swati Jain', phone: '9876500041', status: 'waiting' },
            { number: 3, name: 'Kiran Babu', phone: '9876500042', status: 'waiting' },
            { number: 4, name: 'Uma Devi', phone: '9876500043', status: 'waiting' },
            { number: 5, name: 'Prakash S.', phone: '9876500044', status: 'waiting' },
        ],
    },
    12: {
        currentTokenNumber: 2,
        totalCount: 4,
        servedCount: 1,
        queue: [
            { number: 1, name: 'Deepak Bhat', phone: '9876500050', status: 'done' },
            { number: 2, name: 'Geetha Nair', phone: '9876500051', status: 'in-progress' },
            { number: 3, name: 'Harish Kumar', phone: '9876500052', status: 'waiting' },
            { number: 4, name: 'Indira Devi', phone: '9876500053', status: 'waiting' },
        ],
    },
    14: {
        currentTokenNumber: 5,
        totalCount: 10,
        servedCount: 4,
        queue: [
            { number: 1, name: 'Amit Saxena', phone: '9876500060', status: 'done' },
            { number: 2, name: 'Bhavna Desai', phone: '9876500061', status: 'done' },
            { number: 3, name: 'Chandan Roy', phone: '9876500062', status: 'done' },
            { number: 4, name: 'Divya Sharma', phone: '9876500063', status: 'done' },
            { number: 5, name: 'Gaurav Pillai', phone: '9876500064', status: 'in-progress' },
            { number: 6, name: 'Heena Akhtar', phone: '9876500065', status: 'waiting' },
            { number: 7, name: 'Jagdish Patel', phone: '9876500066', status: 'waiting' },
            { number: 8, name: 'Kamla Devi', phone: '9876500067', status: 'waiting' },
            { number: 9, name: 'Lalit Mishra', phone: '9876500068', status: 'waiting' },
            { number: 10, name: 'Madhavi Iyer', phone: '9876500069', status: 'waiting' },
        ],
    },
};

// Load token state from localStorage, or use defaults
export const tokenState = loadFromStorage(STORAGE_KEYS.TOKEN_STATE, defaultTokenState);

/** Save current token state to localStorage */
export const saveTokenState = () => {
    saveToStorage(STORAGE_KEYS.TOKEN_STATE, tokenState);
};

/** Update token state for a doctor and persist */
export const updateTokenState = (doctorId, newState) => {
    tokenState[doctorId] = newState;
    saveTokenState();
};

// ─── Bookings (persisted in localStorage) ───
const defaultBookings = [
    { id: 1, clinicId: 1, doctorId: 1, tokenNumber: 7, date: '2026-03-13', patientName: 'Rekha Singh', phone: '9876500010', status: 'upcoming' },
    { id: 2, clinicId: 2, doctorId: 4, tokenNumber: 3, date: '2026-03-13', patientName: 'Ela Menon', phone: '9876500024', status: 'upcoming' },
    { id: 3, clinicId: 1, doctorId: 2, tokenNumber: 5, date: '2026-03-12', patientName: 'Rekha Singh', phone: '9876500010', status: 'completed' },
];

let _bookings = loadFromStorage(STORAGE_KEYS.BOOKINGS, defaultBookings);

export const bookings = _bookings;

/** Add a new booking and persist */
export const addBooking = (booking) => {
    const newBooking = {
        ...booking,
        id: _bookings.length > 0 ? Math.max(..._bookings.map(b => b.id)) + 1 : 1,
        status: 'upcoming',
    };
    _bookings.push(newBooking);
    saveToStorage(STORAGE_KEYS.BOOKINGS, _bookings);
    return newBooking;
};

/** Get bookings filtered by phone */
export const getBookingsByPhone = (phone) => {
    return _bookings.filter(b => b.phone === phone);
};

// ─── Assistants ───
export const assistants = [
    { id: 1, clinicId: 1, name: 'Sunita Verma', email: 'sunita@citycare.com', phone: '9876511001', active: true },
    { id: 2, clinicId: 2, name: 'Ravi Menon', email: 'ravi@greenvalley.com', phone: '9876511002', active: true },
    { id: 3, clinicId: 3, name: 'Anita Sharma', email: 'anita@sunrise.com', phone: '9876511003', active: true },
    { id: 4, clinicId: 4, name: 'Mohan Das', email: 'mohan@harmony.com', phone: '9876511004', active: false },
    { id: 5, clinicId: 5, name: 'Lakshmi Pillai', email: 'lakshmi@metro.com', phone: '9876511005', active: true },
    { id: 6, clinicId: 7, name: 'Rajesh Nair', email: 'rajesh@apollo.com', phone: '9876511006', active: true },
    { id: 7, clinicId: 8, name: 'Fathima Begum', email: 'fathima@careplus.com', phone: '9876511007', active: true },
    { id: 8, clinicId: 9, name: 'Srinivas Rao', email: 'srinivas@fortis.com', phone: '9876511008', active: true },
    { id: 9, clinicId: 10, name: 'Pooja Saxena', email: 'pooja@medanta.com', phone: '9876511009', active: true },
];

// ─── Helper Functions ───
export const getClinicById = (id) => clinics.find(c => c.id === Number(id));
export const getDoctorsByClinic = (clinicId) => doctors.filter(d => d.clinicId === Number(clinicId));
export const getDoctorById = (id) => doctors.find(d => d.id === Number(id));
export const getTokenState = (doctorId) => tokenState[doctorId] || null;
export const getBookingsByPatient = () => _bookings;
export const getClinicsByCity = (city) => clinics.filter(c => c.city.toLowerCase() === city.toLowerCase() && c.active);

export const specialties = [
    'General Physician', 'Cardiologist', 'Dermatologist', 'Orthopedic',
    'Pediatrician', 'Neurologist', 'ENT Specialist', 'Surgeon',
    'Gynecologist', 'Ophthalmologist',
];

export const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata'];
