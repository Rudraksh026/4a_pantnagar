import { getBanners, getNav, getSettings } from "@/lib/content.js";
import HomeShell from "./HomeShell";

export default async function Home() {
  const [banners, nav, settings] = await Promise.all([
    getBanners(),
    getNav(),
    getSettings(),
  ]);

  return <HomeShell banners={banners} nav={nav} settings={settings} />;
}