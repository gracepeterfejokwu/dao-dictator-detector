
export function analyzeGovernance(proposals) {
  if (!Array.isArray(proposals) || proposals.length === 0) {
    throw new Error("No proposal records are available for analysis.");
  }

  const proposerCounts = new Map();
  const statusCounts = {};
  let anonymousVotingCount = 0;
  let publicVoteRecordCount = 0;

  for (const proposal of proposals) {
    const proposer = proposal.proposer || "Unknown";

    proposerCounts.set(
      proposer,
      (proposerCounts.get(proposer) || 0) + 1
    );

    const rawStatus = proposal.status;
    const status = Array.isArray(rawStatus)
      ? rawStatus[0]
      : String(rawStatus ?? "Unknown");

    statusCounts[status] = (statusCounts[status] || 0) + 1;

    if (proposal.vote_data?.public_voting === false) {
      anonymousVotingCount += 1;
    }

    if (Array.isArray(proposal.vote_data?.votes)) {
      publicVoteRecordCount += proposal.vote_data.votes.length;
    }
  }

  const total = proposals.length;

  const proposerDistribution = [...proposerCounts.entries()]
    .map(([address, count]) => ({
      address,
      count,
      share: count / total,
      percentage: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count);

  const hhi = proposerDistribution.reduce(
    (sum, proposer) => sum + proposer.share ** 2,
    0
  ) * 10000;

  return {
    totalProposals: total,
    uniqueProposers: proposerCounts.size,
    proposerDistribution,
    proposerHHI: Math.round(hhi),
    statusCounts,
    approvedCount: statusCounts.Approved || 0,
    cancelledCount: statusCounts.Cancelled || 0,
    anonymousVotingCount,
    publicVoteRecordCount,
    metricsScope: "proposal-origin concentration",
    votingPowerConcentration: null,
    voterConcentration: null,
  };
}
