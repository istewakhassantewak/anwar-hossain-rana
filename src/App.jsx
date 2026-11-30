import { useState } from 'react';
import ScrollProgressBar from './components/ScrollProgressBar';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import CompaniesSection from './components/CompaniesSection';
import LeadershipSection from './components/LeadershipSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';

export default function App() {
  const [inquirySubject, setInquirySubject] = useState(undefined);

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCompanyForInquiry = (company) => {
    setInquirySubject(`${company.groupName} — ${company.name}`);
    scrollToSection('contact');
  };

  const handleInquireAboutOrganization = (organizationName, rank) => {
    setInquirySubject(`${rank} — ${organizationName}`);
    scrollToSection('contact');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#04070E] text-slate-100">
      <ScrollProgressBar />
      <Navbar onScheduleClick={() => scrollToSection('contact')} />

      <main className="flex-1">
        <HeroSection
          onExploreCompanies={() => scrollToSection('companies')}
          onDirectContact={() => scrollToSection('contact')}
        />

        <CompaniesSection
          onSelectCompanyForInquiry={handleSelectCompanyForInquiry}
        />

        <LeadershipSection
          onInquireAboutOrganization={handleInquireAboutOrganization}
        />

        <ContactSection prefilledSubject={inquirySubject} />
      </main>

      <Footer />
    </div>
  );
}
