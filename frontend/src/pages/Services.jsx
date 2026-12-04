
import { Link } from 'react-router-dom'
import {
  FiActivity,
  FiUsers,
  FiShoppingBag,
  FiBookOpen,
  FiCamera,
  FiCalendar,
  FiArrowRight,
  FiCheckCircle
} from 'react-icons/fi'
import '../App.css'

const services = [
  {
    icon: <FiActivity />,
    title: 'Plant Doctor Consultation',
    description: 'Connect with plant health experts to identify plant problems and get professional treatment advice.',
    link: '/plant-doctors',
    label: 'Find a Plant Doctor'
  },
  {
    icon: <FiUsers />,
    title: 'Professional Gardeners',
    description: 'Find skilled gardeners for home gardens, landscaping, plant care and regular maintenance.',
    link: '/find-a-gardener',
    label: 'Find a Gardener'
  },
  {
    icon: <FiShoppingBag />,
    title: 'Nursery & Plants',
    description: 'Discover plants, gardening supplies and nursery products from vendors on our marketplace.',
    link: '/marketplace',
    label: 'Explore Marketplace'
  },
  {
    icon: <FiBookOpen />,
    title: 'Gardening Guidance',
    description: 'Learn about plant care, watering, soil preparation, seasonal planting and gardening techniques.',
    link: '/plant-doctors',
    label: 'Explore Guidance'
  },
  {
    icon: <FiCamera />,
    title: 'Plant Disease Diagnosis',
    description: 'Share plant photos and symptoms with plant doctors to receive guidance on plant health.',
    link: '/plant-doctors',
    label: 'Get Plant Help'
  },
  {
    icon: <FiCalendar />,
    title: 'Garden Maintenance',
    description: 'Get help planning regular garden care, plant maintenance and professional gardening visits.',
    link: '/find-a-gardener',
    label: 'Book a Gardener'
  }
]

function Services() {
  return (
    <div className="site-wrapper">

      <section className="services-hero">
        <div className="container">
          <span className="section-tag">OUR SERVICES</span>
          <h1>Everything Your Garden Needs, All in One Place.</h1>
          <p>
            From expert plant care to professional gardening services,
            Mali.pk helps you grow with confidence.
          </p>
          <Link to="/signup" className="btn">
            Join Our Community <FiArrowRight />
          </Link>
        </div>
      </section>

      <section className="services-section section-padding">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">WHAT WE OFFER</span>
            <h2>Explore Our Services</h2>
            <p>Smart solutions for every plant lover and garden owner.</p>
          </div>

          <div className="services-grid">
            {services.map((service, index) => (
              <div className="service-card" key={index}>
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <Link to={service.link}>
                  {service.label} <FiArrowRight />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="services-benefits section-padding">
        <div className="container benefits-grid">
          <div>
            <span className="section-tag">WHY MALI.PK</span>
            <h2>Grow Better with the Right Support</h2>
            <p>
              Our goal is to connect people with reliable gardening
              knowledge and professionals through one convenient platform.
            </p>
          </div>

          <div className="benefit-list">
            <p><FiCheckCircle /> Connect with gardening professionals</p>
            <p><FiCheckCircle /> Get plant care guidance</p>
            <p><FiCheckCircle /> Discover gardening products</p>
            <p><FiCheckCircle /> Build a greener community</p>
          </div>
        </div>
      </section>

      <section className="about-cta section-padding">
        <div className="container">
          <h2>Ready to Grow with Mali.pk?</h2>
          <p>Start your gardening journey with us today.</p>
          <Link to="/signup" className="btn">
            Get Started <FiArrowRight />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default Services
