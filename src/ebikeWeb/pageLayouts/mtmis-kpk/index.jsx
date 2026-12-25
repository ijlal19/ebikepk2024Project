import React from "react";
import { Box } from "@mui/material";
import Link from 'next/link';
import styles from "./index.module.scss";

export default function MtmisKpk() {
  return <Box className={styles.kpk_main}><Box className={styles.kpk}>
    <h1 className={styles.mtmis_kpk_heading}>MTMIS KPK: Vehicle Registration Information</h1>
    <Box className={styles.kpk_text}>
      <p className={styles.mtmis_kpk_paragraph}>Looking up a motorcycle registered in Khyber Pakhtunkhwa? Start with the provincial Excise department. This ebike.pk guide links to official resources; registration searches take place on the government website.</p>
      <h2>Official KP Excise resources</h2>
      <ul className={styles.mtmis_kpk_list}>
        <li><a href="https://www.kpexcise.gov.pk/new/" target="_blank" rel="noopener noreferrer">KP Excise official website and e-Services</a></li>
        <li><a href="https://www.kpexcise.gov.pk/mvregbooks/" target="_blank" rel="noopener noreferrer">Registration Book Information</a></li>
      </ul>
      <p className={styles.mtmis_kpk_paragraph}>The Registration Book Information page has selection fields and a registration-number field. Follow the labels and number format shown on that page. It is a separate service from a full vehicle-verification search.</p>
      <h2>If the vehicle-verification link does not open</h2>
      <p className={styles.mtmis_kpk_paragraph}>When checked on 25 December 2026, the older /mvrecords/ address redirected to the department homepage. A working vehicle search should not be assumed from that old link. Use the current e-Services menu, or the department contact directory if the service is unavailable.</p>
      <h2>If a record is missing or looks incorrect</h2>
      <p className={styles.mtmis_kpk_paragraph}>Recheck the registration number against your documents. A blank search result alone does not explain why a record is missing. Ask the relevant Excise office about the record rather than relying on a result from an unrelated province.</p>
      <h2>What an online result can tell you</h2>
      <p className={styles.mtmis_kpk_paragraph}>The official service cautions that information may not be complete or current and does not establish the genuineness of a vehicle or its documents. Treat an online lookup as one source of information.</p>
      <h2>Other provinces</h2>
      <p className={styles.mtmis_kpk_paragraph}>For a bike registered elsewhere, see our <Link href="/mtmis-punjab">Punjab</Link>, <Link href="/mtmis-sindh">Sindh</Link> or <Link href="/mtmis-islamabad">Islamabad</Link> guides.</p>
    </Box>
  </Box></Box>;
}
