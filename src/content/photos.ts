import type {StaticImageData} from 'next/image';
import carouselLeft from './images/carousel-left.jpg';
import carouselRight from './images/carousel-right.jpg';
import child from './images/child.jpg';
import detiVPrirode from './images/deti-v-prirode.jpg';
import ekocentrumPonuka from './images/ponuka-ekocentrum.jpeg';
import fotenieSKonmi from './images/fotenie-s-konmi.jpg';
import zimaPodHradom from './images/kone-pod-hradom-zima.jpg';
import lesnaPedagogika from './images/ponuka-lesna-pd.jpeg';
import senzorickeHryPonuka from './images/ponuka-senzoricke.jpeg';
import senzorickeHry from './images/senzoricke-hry.jpg';
import terapeutickeJazdenie from './images/ponuka-terapeuticke.jpeg';
import tvoriveDielnePonuka from './images/ponuka-tvorive.jpeg';
import zoznamovaniePonuka from './images/ponuka-zoznamovanie.jpeg';
import tvoriveDielne1 from './images/tvorive-dielne-1.jpg';
import tvoriveDielne2 from './images/tvorive-dielne-2.jpg';
import vozenieNaKoni from './images/vozenie-na-koni.jpg';
import zoznamovanieSKonmi from './images/zoznamovanie-s-konmi.jpg';

/**
 * The association's photographs.
 *
 * To add one: drop the file in `src/content/images/`, import it here, add a
 * record (with its season), and add its caption to `gallery.photos.<id>` in every
 * `messages/*.json`. Nothing else needs to change: the gallery, the cards
 * and the page headers all read from this list.
 *
 * The files are imported rather than served from `public/`, so each one gets
 * a URL with a hash of its contents. Browsers can then cache it for good
 * instead of asking "has this changed?" on every visit, which on weak rural
 * signal is a round trip per photo. The import also gives `next/image` the
 * real dimensions (so the page never jumps while a photo loads) and a tiny
 * blurred preview for `placeholder="blur"`, with nothing to keep by hand.
 */
/** The gallery shows the photos grouped by season, in this order. */
export const seasons = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof seasons)[number];

export type Photo = {
  id: string;
  /** The season the photo was taken in, judged by what is on it. */
  season: Season;
  src: StaticImageData;
  /**
   * CSS `object-position` for crops, when the subject is not where the crop
   * would keep it by default (cards keep the bottom, the gallery the center).
   * A portrait photo in a landscape slot needs this to keep the face.
   */
  position?: string;
};

export const photos: Photo[] = [
  // Spring
  {id: 'terapeuticke-jazdenie', season: 'spring', src: terapeutickeJazdenie, position: '50% 40%'},
  {id: 'child', season: 'spring', src: child},
  {id: 'fotenie-s-konmi', season: 'spring', src: fotenieSKonmi, position: '60% 25%'},
  {id: 'zoznamovanie-ponuka', season: 'spring', src: zoznamovaniePonuka, position: '50% 35%'},
  // Summer
  {id: 'deti-v-prirode', season: 'summer', src: detiVPrirode},
  {id: 'tvorive-dielne-1', season: 'summer', src: tvoriveDielne1, position: '50% 45%'},
  {id: 'lesna-pedagogika', season: 'summer', src: lesnaPedagogika, position: '50% 55%'},
  {id: 'senzoricke-hry-ponuka', season: 'summer', src: senzorickeHryPonuka, position: '50% 55%'},
  {id: 'tvorive-dielne-2', season: 'summer', src: tvoriveDielne2, position: '50% 50%'},
  // Autumn
  {id: 'vozenie-na-koni', season: 'autumn', src: vozenieNaKoni},
  {id: 'senzoricke-hry', season: 'autumn', src: senzorickeHry, position: '50% 20%'},
  {id: 'zoznamovanie-s-konmi', season: 'autumn', src: zoznamovanieSKonmi, position: '50% 35%'},
  {id: 'carousel-left', season: 'autumn', src: carouselLeft, position: '30% 60%'},
  {id: 'carousel-right', season: 'autumn', src: carouselRight, position: '30% 50%'},
  {id: 'tvorive-dielne-ponuka', season: 'autumn', src: tvoriveDielnePonuka, position: '50% 22%'},
  {id: 'ekocentrum-ponuka', season: 'autumn', src: ekocentrumPonuka, position: '50% 40%'},
  // Winter
  {id: 'zima-pod-hradom', season: 'winter', src: zimaPodHradom}
];

export function photoById(id: string): Photo | undefined {
  return photos.find((photo) => photo.id === id);
}
