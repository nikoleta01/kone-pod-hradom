import type {StaticImageData} from 'next/image';
import zaciatokZVysky from './images/ekovan-begi.jpg';
import vizualizacia from './images/ekovan-begi1.jpg';
import planArealu from './images/ekovan-begi2.jpg';
import zaciatokZoZeme from './images/ekovan-begi3.jpg';
import arealZVysky from './images/ekovan.jpg';
import jazdiarenPodHradom from './images/ekovan2.jpg';

/**
 * Progress updates on the Ekovan build, newest first, shown as a timeline in
 * the project status section of the Ekovan page. The first one is
 * highlighted as the latest.
 *
 * To add one: put it at the top with the day it was posted, and add its
 * `title`, `body` and one `imageAlt.<n>` per image (counting from 0) to
 * `ekovan.updates.<id>` in every `messages/*.json`.
 *
 * Images go two to a row and are never cropped, since project photos carry
 * the funding strip in a corner. Pair images of similar shape for even rows.
 */
export type EkovanUpdate = {
  id: string;
  /** Publish date, `YYYY-MM-DD`. */
  date: string;
  images: StaticImageData[];
  /** The full post on Facebook. Null shows no link on the update. */
  facebookUrl: string | null;
};

export const ekovanUpdates: EkovanUpdate[] = [
  {
    id: 'blizi-sa-finale',
    date: '2026-10-27',
    images: [arealZVysky, jazdiarenPodHradom],
    facebookUrl: null
  },
  {
    id: 'start-projektu',
    date: '2026-06-15',
    images: [zaciatokZVysky, zaciatokZoZeme, vizualizacia, planArealu],
    facebookUrl: null
  }
];
