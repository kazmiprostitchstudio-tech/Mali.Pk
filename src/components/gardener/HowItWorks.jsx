
import {
  FiSearch,
  FiUserCheck,
  FiCalendar,
  FiArrowUpRight
} from 'react-icons/fi';

import './HowItWorks.css';

const steps = [
  {
    number: '01',
    icon: <FiSearch />,
    title: 'Find Your Gardener',
    description:
      'Explore gardener profiles, compare services, check ratings and find the right professional for your garden.'
  },
  {
    number: '02',
    icon: <FiUserCheck />,
    title: 'Choose Your Expert',
    description:
      'View gardener experience, services and pricing before choosing the professional that suits your needs.'
  },
  {
    number: '03',
    icon: <FiCalendar />,
    title: 'Book Your Service',
    description:
      'Select your preferred date and time, submit your booking and get ready for a greener space.'
  }
];

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">
      <div className="how-container">

        <div className="how-heading">
          <span className="section-eyebrow">SIMPLE & CONVENIENT</span>
          <h2>Growing a beautiful garden<br />starts with three simple steps.</h2>
          <p>Finding the right gardening professional has never been easier.</p>
        </div>

        <div className="how-grid">
          {steps.map((step) => (
            <article className="how-card" key={step.number}>
              <div className="how-card-top">
                <span className="how-number">{step.number}</span>
                <span className="how-icon">{step.icon}</span>
              </div>

              <h3>{step.title}</h3>
              <p>{step.description}</p>

              <div className="how-card-line"></div>
            </article>
          ))}
        </div>

        <div className="how-bottom">
          <div>
            <span>READY TO GET STARTED?</span>
            <h3>Your garden deserves expert care.</h3>
          </div>

          <a href="#gardeners">
            Explore Gardeners <FiArrowUpRight />
          </a>
        </div>

      </div>
    </section>
  );
}

export default HowItWorks;
