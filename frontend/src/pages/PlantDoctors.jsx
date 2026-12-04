
import { Link } from 'react-router-dom'
import {
  FiSearch,
  FiStar,
  FiCheckCircle,
  FiClock,
  FiCamera,
  FiMessageCircle,
  FiArrowRight
} from 'react-icons/fi'
import '../App.css'

const doctors = [
  {
    name: 'Dr. Ayesha Khan',
    qualification: 'PhD in Plant Pathology',
    experience: '8 Years Experience',
    specialty: 'Plant Diseases & Treatment',
    rating: '4.9',
    reviews: '120 Reviews',
    fee: 'Rs. 1,500',
    image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600'
  },
  {
    name: 'Dr. Ahmed Raza',
    qualification: 'MSc Horticulture',
    experience: '6 Years Experience',
    specialty: 'Indoor & Outdoor Plants',
    rating: '4.8',
    reviews: '95 Reviews',
    fee: 'Rs. 1,200',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600'
  },
  {
    name: 'Dr. Sara Malik',
    qualification: 'PhD in Botany',
    experience: '10 Years Experience',
    specialty: 'Plant Nutrition & Soil',
    rating: '5.0',
    reviews: '150 Reviews',
    fee: 'Rs. 2,000',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600'
  }
]

function PlantDoctors() {
  return (
    <div className="site-wrapper">

      <section className="doctors-hero">
        <div className="container doctors-hero-content">
          <span className="section-tag">MALI.PK PLANT DOCTORS</span>
          <h1>Healthy Plants Start with Expert Care.</h1>
          <p>
            Connect with plant health specialists, get expert advice
            and find solutions for your plant problems.
          </p>

          <div className="doctor-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search plant doctors or specialties..."
            />
            <button>Search</button>
          </div>

          <div className="doctor-hero-features">
            <span><FiCheckCircle /> Expert Guidance</span>
            <span><FiCheckCircle /> Plant Diagnosis</span>
            <span><FiCheckCircle /> Online Consultation</span>
          </div>
        </div>
      </section>

      <section className="doctor-process section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">HOW IT WORKS</span>
            <h2>Get Help for Your Plants in 3 Steps</h2>
          </div>

          <div className="process-grid">
            <div className="process-card">
              <FiCamera />
              <h3>1. Share Plant Photos</h3>
              <p>Upload clear photos and explain the symptoms of your plant.</p>
            </div>

            <div className="process-card">
              <FiSearch />
              <h3>2. Get Expert Diagnosis</h3>
              <p>A plant doctor reviews the issue and identifies possible causes.</p>
            </div>

            <div className="process-card">
              <FiMessageCircle />
              <h3>3. Receive a Solution</h3>
              <p>Get treatment advice and instructions to care for your plant.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="doctor-list-section section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">MEET OUR EXPERTS</span>
            <h2>Find Your Plant Doctor</h2>
            <p>Explore plant specialists and their areas of expertise.</p>
          </div>

          <div className="doctor-grid">
            {doctors.map((doctor, index) => (
              <div className="doctor-card" key={index}>
                <img src={doctor.image} alt={doctor.name} />

                <div className="doctor-card-content">
                  <div className="doctor-rating">
                    <FiStar /> {doctor.rating}
                    <span>{doctor.reviews}</span>
                  </div>

                  <h3>{doctor.name}</h3>
                  <p className="doctor-qualification">{doctor.qualification}</p>
                  <p><FiClock /> {doctor.experience}</p>
                  <p><FiCheckCircle /> {doctor.specialty}</p>

                  <div className="doctor-card-footer">
                    <strong>{doctor.fee}</strong>
                    <Link to="/login">Consult Now <FiArrowRight /></Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="doctor-cta section-padding">
        <div className="container">
          <h2>Need Help with a Plant Problem?</h2>
          <p>Connect with a plant care expert and get guidance.</p>
          <Link to="/login" className="btn">
            Get Plant Consultation <FiArrowRight />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default PlantDoctors
