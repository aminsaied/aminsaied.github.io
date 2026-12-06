import React from 'react';
import Layout from '@theme/Layout';
import WhitneyLab from '@site/src/components/WhitneyLab';

export default function WhitneyHomology() {
  return (
    <Layout
      title="Symmetry lab"
      description="An interactive Whitney homology playground. Relabel four points, uncover a hidden minus sign, and watch representations stabilize."
    >
      <WhitneyLab />
    </Layout>
  );
}
