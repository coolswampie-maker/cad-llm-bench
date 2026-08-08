import type { Metadata } from 'next';
import { SITE_NAME, absUrl } from './site';
import { company, isFilled } from '~/content/company';

interface MetaInput {
  title: string;
  description: string;
  path: string;
  /** Не индексировать страницу */
  noindex?: boolean;
}

export function pageMeta({ title, description, path, noindex }: MetaInput): Metadata {
  const url = absUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'ru_RU',
      type: 'website',
    },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

/** Обрезает описание до безопасной для сниппета длины. */
export function clampDescription(text: string, max = 175): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, clean.lastIndexOf(' ', max))}…`;
}

// ───────────────────────── микроразметка ─────────────────────────

export function organizationJsonLd() {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.legalName,
    alternateName: company.shortName,
    url: absUrl('/'),
    description:
      'Оптовые поставки цветных металлов и сплавов промышленным предприятиям. ' +
      'Специализация — баббиты: поставка, подбор марки, переплавка и корректировка химического состава.',
  };
  if (isFilled(company.phone)) data.telephone = company.phone;
  if (isFilled(company.email)) data.email = company.email;
  if (isFilled(company.inn)) data.taxID = company.inn;

  const address: Record<string, string> = { '@type': 'PostalAddress', addressCountry: 'RU' };
  if (isFilled(company.street)) address.streetAddress = company.street;
  if (isFilled(company.city)) address.addressLocality = company.city;
  if (isFilled(company.region)) address.addressRegion = company.region;
  if (isFilled(company.postalCode)) address.postalCode = company.postalCode;
  if (Object.keys(address).length > 2) data.address = address;

  return data;
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absUrl(item.href),
    })),
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer.replace(/\s+/g, ' ').trim(),
      },
    })),
  };
}

interface ProductJsonLdInput {
  name: string;
  description: string;
  path: string;
  brand?: string;
  gost?: string;
  inStock?: boolean;
}

export function productJsonLd({ name, description, path, gost, inStock }: ProductJsonLdInput) {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: clampDescription(description, 300),
    url: absUrl(path),
    category: 'Цветные металлы и сплавы',
    brand: { '@type': 'Brand', name: company.brand },
    offers: {
      '@type': 'Offer',
      url: absUrl(path),
      priceCurrency: 'RUB',
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/PreOrder',
      // Цены на сайте не публикуются: продажа идёт по коммерческому предложению
      priceSpecification: {
        '@type': 'PriceSpecification',
        priceCurrency: 'RUB',
        valueAddedTaxIncluded: true,
      },
      seller: { '@type': 'Organization', name: company.shortName },
    },
  };
  if (gost) data.additionalProperty = { '@type': 'PropertyValue', name: 'Стандарт', value: gost };
  return data;
}

export function articleJsonLd(a: { title: string; excerpt: string; date: string; slug: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    datePublished: a.date,
    dateModified: a.date,
    mainEntityOfPage: absUrl(`/spravochnik/${a.slug}/`),
    author: { '@type': 'Organization', name: company.shortName },
    publisher: { '@type': 'Organization', name: company.shortName },
  };
}
