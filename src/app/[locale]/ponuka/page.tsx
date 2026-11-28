import type {Metadata, ResolvingMetadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {PageHeader} from '@/components/page-header';
import {
  ServiceSection,
  type ServiceDetails,
  type ServiceNote,
  type ServiceHighlight
} from '@/components/service-section';
import {photoById} from '@/content/photos';
import {services, type Service} from '@/content/services';
import {buildMetadata} from '@/lib/metadata';

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata(
  {params}: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const {locale} = await params;
  return buildMetadata({locale, namespace: 'services', href: '/ponuka', parent});
}

export default async function ServicesPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  const t = await getTranslations('services');
  const tGallery = await getTranslations('gallery');

  /**
   * The facts a parent scans for, shown under each offer's heading. Age
   * always comes first: the confirmed range from `services.ts`, else the
   * offer's own wording (`items.<id>.age`), else "we'll settle the age by
   * phone". Duration likewise, then capacity, then any extra facts the
   * offer lists in `items.<id>.highlights`. Nothing here is invented.
   */
  function highlightsFor(service: Service): ServiceHighlight[] {
    const item = `items.${service.id}`;
    const facts: ServiceHighlight[] = [
      {
        icon: 'age',
        label: t('ageLabel'),
        value: service.ageRange
          ? t('ageValue', {min: service.ageRange.min, max: service.ageRange.max})
          : t.has(`${item}.age`)
            ? t(`${item}.age`)
            : t('agePending')
      }
    ];
    const duration = service.durationMinutes
      ? t('durationValue', {minutes: service.durationMinutes})
      : t.has(`${item}.duration`)
        ? t(`${item}.duration`)
        : null;
    if (duration) facts.push({icon: 'duration', label: t('durationLabel'), value: duration});
    if (service.capacity) {
      facts.push({
        icon: 'capacity',
        label: t('capacityLabel'),
        value: t('capacityValue', {count: service.capacity})
      });
    }
    if (t.has(`${item}.highlights`)) {
      facts.push(...(t.raw(`${item}.highlights`) as ServiceHighlight[]));
    }
    return facts;
  }

  return (
    <>
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        photoId="vozenie-na-koni"
        photoPosition="50% 55%"
      />

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 md:pb-20 md:pt-12">
        {/*
          Each offer as plain page text (see ServiceSection), not a card:
          its name as a heading, then photo and text side by side, the photo
          alternating left and right from md up. No rules between offers,
          just space, enough to separate them without long empty stretches.
        */}
        <div className="space-y-12 md:space-y-16">
          {services.map((service, index) => {
            const photo = service.photoId ? photoById(service.photoId) : undefined;
            const item = `items.${service.id}`;

            return (
                <ServiceSection
                  key={service.id}
                  photo={
                    photo
                      ? {
                          src: photo.src,
                          alt: tGallery(`photos.${photo.id}`),
                          position: photo.position
                        }
                      : undefined
                  }
                  photoRight={index % 2 === 1}
                  title={t(`${item}.title`)}
                  tagline={t.has(`${item}.tagline`) ? t(`${item}.tagline`) : undefined}
                  summary={
                    t.has(`${item}.summary`) ? t(`${item}.summary`) : t(`${item}.description`)
                  }
                  details={
                    t.has(`${item}.details`)
                      ? (t.raw(`${item}.details`) as ServiceDetails)
                      : null
                  }
                  note={
                    t.has(`${item}.note`)
                      ? {
                          ...(t.raw(`${item}.note`) as Omit<ServiceNote, 'href'>),
                          // Link out only when the offer lives on its own page.
                          href: service.href === '/ponuka' ? undefined : service.href
                        }
                      : undefined
                  }
                  labels={{readMore: t('readMore'), readLess: t('readLess')}}
                  highlights={highlightsFor(service)}
                />
            );
          })}
        </div>
      </section>
    </>
  );
}
