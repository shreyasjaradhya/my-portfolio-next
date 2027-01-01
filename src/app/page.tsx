import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Certifications from "@/components/Certifications";
import Achievements from "@/components/Achievements";
import Testimonials from "@/components/Testimonials";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import GuideAssistant from "@/components/guide/GuideAssistant";
import ASMRStaticBackground from "@/components/ASMRStaticBackground";
import { createPublicClient } from "@/lib/supabase/server";
import { mergeWithSupplementalProjects } from "@/data/projectReports";
import { mergeWithSupplementalExperiences } from "@/data/experiences";

import { 
  getProfile, 
  getProjects, 
  getSkills, 
  getExperiences, 
  getEducation, 
  getCertifications, 
  getAchievements,
  getTestimonials
} from "@/lib/supabase/queries";

export const revalidate = 60; // optionally revalidate every 60 seconds

export default async function Home() {
  const supabase = createPublicClient();

  const [
    profileRes,
    projectsRes,
    skillsRes,
    experiencesRes,
    educationRes,
    certificationsRes,
    achievementsRes,
    testimonialsRes
  ] = await Promise.all([
    getProfile(supabase),
    getProjects(supabase),
    getSkills(supabase),
    getExperiences(supabase),
    getEducation(supabase),
    getCertifications(supabase),
    getAchievements(supabase),
    getTestimonials(supabase)
  ]);

  const allProjects = mergeWithSupplementalProjects(projectsRes.data || []);
  const allExperiences = mergeWithSupplementalExperiences(experiencesRes.data || []);

  return (
    <>
      <ASMRStaticBackground />
      <Navbar profile={profileRes.data} />
      <main>
        <Hero profile={profileRes.data} />
        <About 
          profile={profileRes.data} 
          education={educationRes.data || []} 
          experiences={allExperiences}
          projectsCount={allProjects.length}
        />
        <Skills skills={skillsRes.data || []} />
        <Projects projects={allProjects} />
        <Experience experiences={allExperiences} />
        <Certifications certifications={certificationsRes.data || []} />
        <Achievements achievements={achievementsRes.data || []} />
        <Testimonials testimonials={testimonialsRes.data || []} />
        <Contact profile={profileRes.data} />
      </main>
      <Footer profile={profileRes.data} />
      <ScrollToTop />
      <GuideAssistant />
    </>
  );
}
