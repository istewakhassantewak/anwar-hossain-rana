import { useState } from 'react';
import ScrollProgressBar from './components/ScrollProgressBar';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import CompaniesSection from './components/CompaniesSection';
import LeadershipSection from './components/LeadershipSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import type { CompanyItem } from './data/portfolioData';

export default function App() {
  const [inquirySubject, setInquirySubject] = useState<string | undefined>(
    undefined
  );

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCompanyForInquiry = (company: CompanyItem) => {
    setInquirySubject(`${company.groupName} — ${company.name}`);
    scrollToSection('contact');
  };

  const handleInquireAboutOrganization = (
    organizationName: string,
    rank: string
  ) => {
    setInquirySubject(`${rank} — ${organizationName}`);
    scrollToSection('contact');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050811] text-slate-100">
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
