import {
  getBanners,
  getNav,
  getSettings,
  getLeaders,
  getResources,
  getFeaturedAlumni
} from "@/lib/content.js";
import HomeShell from "./HomeShell";

export default async function Home() {
  const [banners, nav, settings, leaders, resources, featuredAlumni] = await Promise.all([
    getBanners(),
    getNav(),
    getSettings(),
    getLeaders(),
    getResources(),
    getFeaturedAlumni(),
  ]);

  return (
    <HomeShell
      banners={banners}
      nav={nav}
      settings={settings}
      leaders={leaders}
      resources={resources}
      featuredAlumni={featuredAlumni}
    />
  );
}