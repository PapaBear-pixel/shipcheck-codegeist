// Forge UI Kit 2 frontend (src/frontend/index.jsx).
// Rendered inside Jira by Forge; calls the resolver in src/resolvers/index.js.
// This file is NOT executed by the local demo — demo/public/app.js is the
// standalone preview of the same screens (see README).
import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text, SectionMessage, ProgressBar, Stack, Box, Heading, Lozenge } from '@forge/react';
import { invoke } from '@forge/bridge';

const BAR_LABELS = { completion: 'Done', blockers: 'No blockers', ownership: 'Owned', freshness: 'Fresh', spec: 'Spec linked' };

function ReadinessView() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => { invoke('getReadiness', {}).then(setReport).catch((e) => setError(String(e))); }, []);
  if (error) return <SectionMessage title="ShipCheck couldn't load" appearance="warning"><Text>{error}</Text></SectionMessage>;
  if (!report) return <Text>Loading release readiness…</Text>;
  const tone = report.score >= 85 ? 'success' : report.score >= 65 ? 'inprogress' : 'removed';
  return (
    <Stack space="space.200">
      <Heading size="medium">{report.verdict} — {report.score}/100</Heading>
      <Lozenge appearance={tone}>{report.version} · {report.counts.done}/{report.counts.total} done · {report.counts.openBlockers} blockers</Lozenge>
      {Object.entries(report.breakdown).map(([k, v]) => (
        <Box key={k}>
          <Text>{BAR_LABELS[k]}: {v}/{report.weights[k]}</Text>
          <ProgressBar value={v / report.weights[k]} />
        </Box>
      ))}
      {report.recommendations.map((r, i) => <Text key={i}>• {r}</Text>)}
      {report.source === 'sample-data' && (
        <SectionMessage title="Sample data" appearance="information">
          <Text>Pick a project version to score your live Jira data.</Text>
        </SectionMessage>
      )}
    </Stack>
  );
}

ForgeReconciler.render(<React.StrictMode><ReadinessView /></React.StrictMode>);
