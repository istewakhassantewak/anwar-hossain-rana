import { useState } from 'react';
import Background3D from './components/Background3D';
import SparkCursor from './components/SparkCursor';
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
    <div className="relative isolate min-h-screen flex flex-col bg-[#07070a] text-slate-100 overflow-x-clip">
      <Background3D />

      <div className="ambient" aria-hidden="true">
        <i className="o1" />
        <i className="o3" />
      </div>

      <SparkCursor />
      <ScrollProgressBar />
      <Navbar onScheduleClick={() => scrollToSection('contact')} />

      <main className="relative z-10 flex-1">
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
