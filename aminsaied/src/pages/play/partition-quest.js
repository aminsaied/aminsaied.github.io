import React from 'react';
import Layout from '@theme/Layout';
import PartitionQuest from '@site/src/components/PartitionQuest';

export default function PartitionQuestPage() {
  return (
    <Layout
      title="Partition Quest"
      description="Eight puzzle levels about partitions, intervals, group actions, ordered blocks, and hidden homology signs. Build the mathematics by playing."
    >
      <PartitionQuest />
    </Layout>
  );
}
