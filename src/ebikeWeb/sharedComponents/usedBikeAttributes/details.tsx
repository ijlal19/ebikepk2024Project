import React from 'react';
import { CityArr } from '@/ebikeWeb/constants/globalData';
import { formatAttributeRows } from '@/ebikeWeb/utils/usedBikeAttributes';
import styles from './details.module.scss';

export default function UsedBikeAttributesDetails({ ad, overview = [] }: { ad: any; overview?: Array<[string, string]> }) {
  const rows = [...overview, ...formatAttributeRows(ad, CityArr)];
  if (!rows.length) return null;
  const pairs = Array.from({ length: Math.ceil(rows.length / 2) }, (_, index) => rows.slice(index * 2, index * 2 + 2));
  return <section className={styles.section} aria-labelledby="bike-specifications-heading">
    <div className={styles.heading}>
      <h2 id="bike-specifications-heading">Bike specifications</h2>
      <p>Listing details supplied by the seller.</p>
    </div>
    <table className={styles.table}>
      <caption className={styles.caption}>Specifications and listing information</caption>
      <tbody>{pairs.map((pair, rowIndex) => <tr key={pair[0][0]}>{pair.map(([label, value], columnIndex) => {
        const headerId = `bike-spec-${rowIndex}-${columnIndex}`;
        return <React.Fragment key={label}><th scope="row" id={headerId}>{label}</th><td headers={headerId}>{value}</td></React.Fragment>;
      })}{pair.length === 1 && <td colSpan={2} className={styles.empty} aria-hidden="true"/>}</tr>)}</tbody>
    </table>
  </section>;
}
