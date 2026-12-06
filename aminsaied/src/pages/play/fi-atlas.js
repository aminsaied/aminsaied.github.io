import React from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import FIAtlas from '@site/src/components/FIAtlas';

export default function FIAtlasPage() {
  return <Layout noFooter title="The FI Atlas"
    description="A visual and proof adventure from finite sets to FI-modules, restriction, and principal free FI-modules.">
    <Head><meta name="robots" content="noindex, nofollow" /></Head>
    <FIAtlas />
  </Layout>;
}
