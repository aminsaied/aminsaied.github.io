import React from 'react';
import Layout from '@theme/Layout';
import {workHighlights} from '../data/work';
import styles from './experience.module.css';

export default function CV() {
  return (
    <Layout
      title="CV"
      description="Work and experience in machine learning, AI safety, experimentation, and mathematics.">
      <main className={styles.experience}>
        <header className="page-heading">
          <h1 id="work-heading">CV</h1>
        </header>
        <ol className={styles.timeline} aria-labelledby="work-heading">
          {workHighlights.map((work) => (
            <li key={work.id} className={styles.role}>
              <div className={styles.period}>
                <span>{work.dates}</span>
                {work.current && <span className={styles.current}>Current</span>}
              </div>
              <div>
                <h2>{work.team}</h2>
                <p className={styles.jobTitle}>{work.role}</p>
                {work.description && (
                  <p className={styles.description}>{work.description}</p>
                )}
                {work.pendingDetails && (
                  <p className="draft-note">{work.pendingDetails}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </main>
    </Layout>
  );
}
