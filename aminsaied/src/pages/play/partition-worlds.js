import React from 'react';
import Layout from '@theme/Layout';
import PartitionWorlds from '@site/src/components/PartitionWorlds';

export default function PartitionWorldsPage() {
  return <Layout noFooter title="Partition worlds"
    description="Explore partition puzzles, permutation mazes, ordered blocks and homology signals across six interactive worlds.">
    <PartitionWorlds />
  </Layout>;
}
