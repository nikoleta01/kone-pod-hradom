import type {StaticImageData} from 'next/image';
import vianocneFotenie from './images/fotenie.jpg';

/**
 * The association's news, newest first.
 *
 * To add a post: put it at the top of the list with its publish date, and
 * add its `title` and `body` to `news.posts.<id>` in every
 * `messages/*.json`, plus `imageAlt` when it has an image. The homepage
 * shows the newest post in full and the next two as short dated lines.
 *
 * Images are shown whole, never cropped: news images are often posters
 * with their own lettering. A poster's `imageAlt` should repeat its text.
 */

/**
 * A post about something happening on a given day. Its date leads the post
 * instead of the publish date; the price is formatted per language.
 */
export type NewsEvent = {
  /** `YYYY-MM-DD`. */
  date: string;
  durationMinutes?: number;
  priceEur?: number;
};

/**
 * Where the post was also published in full, one link per network. Without
 * a `postUrl` the link goes to the association's profile on that network
 * (from `site.ts`).
 */
export type NewsSource = {
  network: 'facebook' | 'instagram';
  postUrl: string | null;
};

export type NewsPost = {
  id: string;
  /**
   * A seasonal watermark drawn faintly into the newest post's card, for
   * posts that call for it. Leave it out for ordinary news.
   */
  decoration?: 'christmas-tree';
  /** Publish date, `YYYY-MM-DD`. */
  date: string;
  event?: NewsEvent;
  image?: StaticImageData;
  sources?: NewsSource[];
};

export const news: NewsPost[] = [
  {
    id: 'vianocne-fotenie-december',
    decoration: 'christmas-tree',
    date: '2026-12-04',
    event: {date: '2026-12-05', durationMinutes: 20, priceEur: 70},
    image: vianocneFotenie,
    sources: [
      {
        network: 'facebook',
        postUrl:
          'https://www.facebook.com/photo/?fbid=122177609612664165&set=a.122149393838664165'
      },
      {network: 'instagram', postUrl: 'https://www.instagram.com/p/DgdGkhGM_6l/'}
    ]
  }
];
