import { notFound } from "next/navigation";
import ProfileTabs from "../../../components/ProfileTabs";
import { getSite, pageUrl } from "../../../lib/content";

const TAB_TITLES = { about: "免費資源專區" };

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const site = await getSite();
  const name = TAB_TITLES[slug] || site.pages.find((p) => p.slug === slug)?.title || slug;
  const title = `${name}｜${site.profile.name}`;
  const url = pageUrl(`/tab/${slug}/`);
  const image = pageUrl(`/og/${slug}.jpg`);
  return { title, alternates: { canonical: url }, openGraph: { title, url, images: [image] }, twitter: { title, images: [image] } };
}

export async function generateStaticParams() {
  const site = await getSite();
  return site.pages.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export default async function TabPage({ params }) {
  const { slug } = await params;
  const site = await getSite();
  if (!site.pages.some((p) => p.slug === slug)) notFound();
  return <ProfileTabs site={site} activeSlug={slug} />;
}
