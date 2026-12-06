import React from 'react';
import Layout from '@theme/Layout';
import PartitionBuilder from '@site/src/components/PartitionBuilder';

export default function PartitionBuilderPage() {
  return (
    <Layout noFooter title="Build the lattice"
      description="Build partition lattices on three, four or five points. Type a grouping or roll the die to fill one in.">
      <PartitionBuilder />
    </Layout>
  );
}
