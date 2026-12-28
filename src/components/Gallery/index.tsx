import type {ReactNode} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Link from '@docusaurus/Link';

import styles from './styles.module.css';

/** One picture: its file under static/, what it shows, a short title, and where reading on goes. */
export type Tile = {
  src: string;
  alt: string;
  title: string;
  text?: string;
  to?: string;
};

type Props = {
  tiles: Tile[];
  /** How many across on a wide page: 2 or 3. */
  columns?: 2 | 3;
};

function Picture({src, alt}: {src: string; alt: string}) {
  const url = useBaseUrl(src);
  return <img src={url} alt={alt} loading="lazy" />;
}

/** A grid of screenshots, each with a title and a line, for pages that show the product. */
export default function Gallery({tiles, columns = 3}: Props): ReactNode {
  return (
    <div className={columns === 2 ? `${styles.grid} ${styles.two}` : styles.grid}>
      {tiles.map((t) => {
        const body = (
          <>
            <div className={styles.pic}>
              <Picture src={t.src} alt={t.alt} />
            </div>
            <div className={styles.words}>
              <strong>{t.title}</strong>
              {t.text && <span>{t.text}</span>}
            </div>
          </>
        );
        return t.to ? (
          <Link key={t.src} className={styles.tile} to={t.to}>
            {body}
          </Link>
        ) : (
          <div key={t.src} className={styles.tile}>
            {body}
          </div>
        );
      })}
    </div>
  );
}
