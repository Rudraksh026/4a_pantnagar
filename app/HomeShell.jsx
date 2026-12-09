"use client";

import { useRef, useEffect } from "react";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import AuthDialog from "./components/shared/AuthDialog";
import AlumniSection from "./components/sections/AlumniSection";
import EventsSection from "./components/sections/EventsSection";
import GallerySection from "./components/sections/GallerySection";
import HeroCarousel from "./components/sections/HeroCarousel";
import HeroSection from "./components/sections/HeroSection";
import LeadershipSection from "./components/sections/LeadershipSection";
import ResourcesSection from "./components/sections/ResourcesSection";
import UniversitySection from "./components/sections/UniversitySection";

export default function HomeShell({
  banners = [],
  nav = [],
  settings = {},
  leaders = [],
  resources = [],
  featuredAlumni = [],
}) {
  const registrationDialog = useRef(null);
  const loginDialog = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("login") === "1") {
      loginDialog.current?.open();
      const url = new URL(window.location);
      url.searchParams.delete("login");
      window.history.replaceState({}, "", url);
    }
  }, []);

  function openRegistration() {
    registrationDialog.current?.open();
  }

  function openLogin() {
    loginDialog.current?.open();
  }

  return (
    <>
      <Header
        navItems={nav}
        onRegister={openRegistration}
        onLogin={openLogin}
      />
      <HeroCarousel banners={banners} />
      <main id="main">
        <HeroSection onRegister={openRegistration} settings={settings} />
        <EventsSection onRegister={openRegistration} />
        <LeadershipSection leaders={leaders} />
        <UniversitySection university={settings.university} />
        <ResourcesSection resources={resources} />
        <GallerySection />
        <AlumniSection featuredAlumni={featuredAlumni} />
      </main>
      <Footer settings={settings} />
      <AuthDialog ref={registrationDialog} type="reg" />
      <AuthDialog ref={loginDialog} type="log" />
    </>
  );
}