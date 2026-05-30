import { Hero } from '../components/Hero';
import { Services } from '../components/Services';
import { HowItWorks } from '../components/HowItWorks';
import { Trust } from '../components/Trust';
import { Testimonials } from '../components/Testimonials';
import { RequestForm } from '../components/RequestForm';

export function Landing() {
  return (
    <>
      <Hero />
      <Services />
      <HowItWorks />
      <Trust />
      <Testimonials />
      <RequestForm />
    </>
  );
}
