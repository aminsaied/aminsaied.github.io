import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {usePluginData} from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import PostSummary from '@site/src/components/PostSummary';
import styles from './index.module.css';

export default function Home() {
  const {posts} = usePluginData('recent-blog-posts', 'default', {failfast: true});

  return (
    <Layout
      title="Home"
      description="Amin Saied. Machine learning, reinforcement learning with verifiable rewards, and mathematics.">
      <main className={styles.home}>
        <section className={styles.intro} aria-labelledby="intro-heading">
          <div>
            <h1 id="intro-heading" className={styles.name}>Amin Saied</h1>
            <p className={styles.bio}>
              I&apos;m a Member of Technical Staff on the Post-training
              team at Microsoft AI. These days I work on the MAI-Code model
              family where my focus is on applications to mathematics and science.
              I enjoy using Lean to build scalable, verifiable RL datasets.
              Before machine learning, I was a mathematician.
            </p>
            <div className={styles.socials} role="group" aria-label="Profile links">
              <a href="https://github.com/aminsaied">
                GitHub <span aria-hidden="true">&#8599;</span>
              </a>
              <a href="https://www.linkedin.com/in/amin-saied/">
                LinkedIn <span aria-hidden="true">&#8599;</span>
              </a>
              <a href="https://scholar.google.com/citations?user=XuR_6iUAAAAJ">
                Google Scholar <span aria-hidden="true">&#8599;</span>
              </a>
              <Link to="/experience">CV</Link>
            </div>
          </div>
          <figure className={styles.portrait}>
            <img
              src={useBaseUrl('/img/logo.svg')}
              alt="Portrait of Amin Saied"
              width="472"
              height="473"
              fetchPriority="high"
            />
            <figcaption>
              <a href="https://avatars.githubusercontent.com/u/13423197?v=4">
                Click here for more background
              </a>
            </figcaption>
          </figure>
        </section>

        {posts.length > 0 && (
          <section aria-labelledby="recent-heading">
            <div className={styles.recentHeading}>
              <h2 id="recent-heading">Recent</h2>
              <Link to="/blog">All posts <span aria-hidden="true">&#8594;</span></Link>
            </div>
            <ul className="post-list">
              {posts.map((post) => (
                <li key={post.permalink}>
                  <PostSummary post={post} heading="h3" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </Layout>
  );
}
