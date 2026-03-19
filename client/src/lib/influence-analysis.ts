import type { PersonalityScores, PersonalityType } from "@shared/schema";
import { getDominantType, getSecondaryType } from "./scoring";

export interface InfluenceSection {
  title: string;
  icon: string;
  items: string[];
}

export interface CognitiveProfileData {
  systemLabel: string;
  systemValue: number;
  motivationalPrimary: string;
  drivers: { name: string; strength: number }[];
  tips: string[];
  detailedTips: string[];
}

export interface InfluencePrincipleData {
  principles: { name: string; relevance: number; isPrimary: boolean }[];
  topTactics: string[];
  detailedTips: string[];
}

export interface FramingData {
  approach: string;
  lossGainBalance: number;
  techniques: string[];
  detailedTips: string[];
}

export interface NetworkData {
  role: string;
  strategies: string[];
  detailedTips: string[];
}

export interface BiasData {
  biases: { name: string; description: string }[];
  mitigations: string[];
  detailedTips: string[];
}

export interface ActionPhase {
  title: string;
  description: string;
}

export interface ActionPlanData {
  phases: ActionPhase[];
  touchpoint: string;
  detailedTips: string[];
}

export interface NotesInsight {
  framework: string;
  icon: string;
  recommendation: string;
}

export interface RichInfluenceAnalysis {
  effectiveType: PersonalityType;
  isPersonalized: boolean;
  hasNotes: boolean;
  notesInsights: NotesInsight[];
  detectedThemeLabels: string[];
  cognitiveProfile: CognitiveProfileData;
  influencePrinciples: InfluencePrincipleData;
  framingStrategy: FramingData;
  networkPosition: NetworkData;
  cognitiveBiases: BiasData;
  actionPlan: ActionPlanData;
}

export interface InfluenceAnalysis {
  cognitiveProfile: InfluenceSection;
  influencePrinciples: InfluenceSection;
  framingStrategy: InfluenceSection;
  networkPosition: InfluenceSection;
  cognitiveBiases: InfluenceSection;
  actionPlan: InfluenceSection;
}

const systemThinkingByType: Record<PersonalityType, { primary: string; strategies: string[] }> = {
  Pioneer: {
    primary: "System 1 dominant",
    strategies: [
      "Pioneers operate primarily through System 1 (fast, intuitive) thinking. They respond to emotional appeals, vivid narratives, and bold visions rather than dense data.",
      "Present ideas as exciting stories with tangible future scenarios rather than spreadsheets or detailed reports.",
      "Use visionary language and creative framing to engage their pattern-recognition instinct.",
      "When seeking durable commitment, gradually shift to System 2 by co-creating analysis together so they feel ownership of the conclusions.",
      "Avoid presenting during high-stress periods if you need analytical buy-in; leverage their intuitive mode for initial enthusiasm instead.",
    ],
  },
  Driver: {
    primary: "System 2 dominant",
    strategies: [
      "Drivers engage through System 2 (deliberate, analytical) thinking. They prefer data-driven arguments, logical frameworks, and evidence-based reasoning.",
      "Present quantitative metrics, ROI projections, and competitive benchmarks to engage their analytical processing.",
      "Under time pressure, Drivers may shift to System 1 and rely on heuristics like past performance patterns. Use this strategically when seeking quick decisions.",
      "Frame proposals as experiments with measurable outcomes to satisfy their need for evidence and control.",
      "Respect their need for logical consistency. Contradictory information triggers deeper scrutiny rather than dismissal.",
    ],
  },
  Integrator: {
    primary: "Balanced System 1/2",
    strategies: [
      "Integrators use a balanced blend of System 1 (emotional, relationship-focused) and System 2 (consensus-building analysis). They process decisions through a social lens.",
      "Lead with the human impact of proposals before presenting supporting data. They need to feel the relational implications first.",
      "Use collaborative language ('we,' 'together,' 'our shared goal') to engage their social cognition pathways.",
      "When seeking deeper commitment, involve them in group analysis sessions where they can process with others.",
      "Avoid high-pressure or adversarial decision contexts. They perform best when given space to consult and reflect with trusted colleagues.",
    ],
  },
  Guardian: {
    primary: "System 2 dominant",
    strategies: [
      "Guardians rely heavily on System 2 (deliberate, structured) thinking. They need time, data, and thorough analysis before committing.",
      "Provide advance materials, detailed documentation, and structured agendas to engage their analytical depth.",
      "Under stress or time pressure, Guardians become more rigid and risk-averse rather than more flexible. Avoid forcing rapid decisions.",
      "Present proven approaches, case studies, and expert endorsements to satisfy their evidence threshold.",
      "Allow processing time between information delivery and decision requests. Follow up after meetings rather than pushing for on-the-spot commitment.",
    ],
  },
};

const motivationalDriversByType: Record<PersonalityType, { primary: string; strategies: string[] }> = {
  Pioneer: {
    primary: "Achievement + Power",
    strategies: [
      "Pioneers are driven by Achievement (ambitious, creative challenges) and Power (shaping direction, thought leadership).",
      "Frame initiatives as ambitious but achievable challenges that let them demonstrate creative competence.",
      "Emphasize visibility, thought leadership platforms, and opportunities to shape industry direction.",
      "Present opportunities to demonstrate pioneering innovation and be recognized as a trailblazer.",
    ],
  },
  Driver: {
    primary: "Achievement + Power",
    strategies: [
      "Drivers are strongly motivated by Achievement (measurable results, performance) and Power (influence, competitive positioning).",
      "Establish clear success metrics and milestones to satisfy their achievement drive.",
      "Highlight opportunities to expand influence, outperform competitors, and demonstrate superior results.",
      "Frame proposals as positioning them ahead of peers with measurable, competitive advantages.",
    ],
  },
  Integrator: {
    primary: "Affiliation + Achievement",
    strategies: [
      "Integrators are driven primarily by Affiliation (relationships, harmony, belonging) with secondary Achievement (team success).",
      "Build genuine personal connections and demonstrate shared values before proposing collaboration.",
      "Frame proposals as strengthening team cohesion and benefiting the broader group.",
      "Emphasize collaborative achievements and shared recognition rather than individual accomplishment.",
    ],
  },
  Guardian: {
    primary: "Achievement + Affiliation",
    strategies: [
      "Guardians are motivated by Achievement (thorough, quality work) and Affiliation (stability, trusted relationships).",
      "Provide structured frameworks with clear metrics that demonstrate systematic progress toward goals.",
      "Frame proposals as building reliable, proven systems that protect the team and organization.",
      "Emphasize duty, thoroughness, and the security of well-planned approaches with contingency planning.",
    ],
  },
};

type QuadrantKey = "champion" | "careful" | "emerging" | "cordial";

function getQuadrantKey(influence: number, alignment: number): QuadrantKey {
  if (influence === 2 && alignment === 2) return "champion";
  if (influence === 2 && alignment === 1) return "careful";
  if (influence === 1 && alignment === 2) return "emerging";
  return "cordial";
}

const cialdiniByQuadrantAndType: Record<QuadrantKey, Record<PersonalityType, { principles: string[]; tactics: string[] }>> = {
  champion: {
    Pioneer: {
      principles: ["Social Proof", "Commitment & Consistency"],
      tactics: [
        "Social Proof: Leverage their champion status by asking them to publicly endorse initiatives. Their visible support triggers cascade adoption among peers.",
        "Commitment & Consistency: Use the identity shift technique. Reinforce their self-image as a 'visionary champion' through labeling: 'As a forward-thinking leader who championed this...'",
        "Encourage public commitments through conference presentations, blog posts, or panel appearances that deepen consistency pressure.",
        "Use their momentum as social proof: 'Following your leadership, three other teams have adopted this approach.'",
      ],
    },
    Driver: {
      principles: ["Authority", "Scarcity"],
      tactics: [
        "Authority: Stack credentials and deploy institutional validation. Drivers respect demonstrated expertise and measurable track records.",
        "Scarcity: Create exclusive access opportunities. 'We're only partnering with five strategic leaders on this initiative' appeals to their competitive drive.",
        "Commitment escalation: Move them from advisory roles to public advocacy through graduated commitment sequences.",
        "Frame continued support as protecting their investment and competitive advantage. Loss framing resonates strongly.",
      ],
    },
    Integrator: {
      principles: ["Liking", "Reciprocity"],
      tactics: [
        "Liking: Deepen the personal relationship through genuine commonality. Invest in understanding their values, background, and team dynamics.",
        "Reciprocity: Provide ongoing value through personalized support, warm introductions, and exclusive insights that demonstrate genuine care.",
        "Leverage their champion status to build broader coalition support. Ask them to facilitate introductions within their network.",
        "Frame your requests as mutual benefit: 'This helps both our teams while strengthening the collaboration we've built.'",
      ],
    },
    Guardian: {
      principles: ["Authority", "Commitment & Consistency"],
      tactics: [
        "Authority: Deploy institutional credibility and expert endorsements. Guardians defer to validated expertise and proven methodologies.",
        "Commitment & Consistency: Secure written commitments. Request documented meeting notes, signed letters of intent, or strategic plan inclusions.",
        "Provide regular progress reports with measurable outcomes to reinforce their decision to champion was well-founded.",
        "Use effortful justification: involve them in committee work or position paper development to deepen commitment through effort.",
      ],
    },
  },
  careful: {
    Pioneer: {
      principles: ["Reciprocity", "Liking"],
      tactics: [
        "Reciprocity: Provide unsolicited value first. Share proprietary research, creative insights, or strategic connections before making any requests.",
        "Liking: Find genuine creative commonalities. Surface shared interests in innovation, strategic vision, or industry disruption.",
        "Use the rejection-then-retreat technique: propose an ambitious collaboration, then retreat to a smaller advisory role when initially declined.",
        "Timing is critical. The reciprocity window is limited. Make requests within days of providing significant value.",
      ],
    },
    Driver: {
      principles: ["Authority", "Scarcity"],
      tactics: [
        "Authority: Present with impeccable credentials and data. Drivers with low alignment need overwhelming evidence to reconsider their position.",
        "Scarcity: Impose genuine deadlines and competitive framing. 'Several companies in your space have expressed strong interest in this partnership.'",
        "Use anchoring: set high initial expectations to shift their reference point before negotiating toward your actual target.",
        "Deploy the foot-in-the-door technique: start with small data-sharing agreements before proposing larger collaboration.",
      ],
    },
    Integrator: {
      principles: ["Liking", "Social Proof"],
      tactics: [
        "Liking: Invest heavily in relationship building before any business proposals. Integrators with low alignment need trust before content.",
        "Social Proof: Show that respected peers and trusted colleagues have already endorsed your approach. Peer similarity maximizes social proof power.",
        "Use cooperative framing: structure interactions as joint problem-solving against shared challenges rather than adversarial negotiations.",
        "Increase contact frequency through regular, low-pressure touchpoints to build familiarity and trust through the mere exposure effect.",
      ],
    },
    Guardian: {
      principles: ["Authority", "Commitment & Consistency"],
      tactics: [
        "Authority: Deploy third-party validation from respected institutions, industry bodies, and academic sources. Self-claimed expertise is insufficient.",
        "Commitment & Consistency: Start with small, low-risk agreements that establish a pattern of cooperation and consistency pressure.",
        "Provide exhaustive risk analyses and contingency plans to address their primary concern: uncertainty and potential negative outcomes.",
        "Use institutional authority transfer: formally affiliate your initiative with respected organizations to borrow credibility.",
      ],
    },
  },
  emerging: {
    Pioneer: {
      principles: ["Social Proof", "Liking"],
      tactics: [
        "Social Proof: Create momentum narrative. Show that adoption is growing and frame their early support as joining a rising movement.",
        "Liking: Build a creative, energetic relationship. Include them in brainstorming sessions and innovation workshops.",
        "Help them build visibility by including them in high-profile initiatives. This strengthens both their influence and your alliance.",
        "Use cascading endorsements: sequence their public support after other early adopters to compound social proof.",
      ],
    },
    Driver: {
      principles: ["Scarcity", "Reciprocity"],
      tactics: [
        "Scarcity: Offer exclusive early access to data, tools, or opportunities. Frame as competitive advantage over higher-influence peers.",
        "Reciprocity: Help them achieve their own goals with measurable support. Build obligation through targeted, high-value favors.",
        "Coach them on effective internal advocacy using their results-oriented language to amplify your shared agenda upward.",
        "Track and share their impact metrics to help them demonstrate value to senior leaders, growing their influence over time.",
      ],
    },
    Integrator: {
      principles: ["Reciprocity", "Liking"],
      tactics: [
        "Reciprocity: Invest in their network by making valuable introductions. Personalized relationship-building creates strong obligation.",
        "Liking: Build genuine friendship through shared values and collaborative experiences. Deep similarity influences more than surface commonality.",
        "Leverage their natural coalition-building ability by empowering them to advocate for your shared goals within their peer groups.",
        "Create joint visibility opportunities where they can showcase their collaborative and interpersonal strengths to senior leaders.",
      ],
    },
    Guardian: {
      principles: ["Authority", "Reciprocity"],
      tactics: [
        "Authority: Provide them with expert resources, validated methodologies, and institutional backing they can reference in their own advocacy.",
        "Reciprocity: Share structured, proprietary analyses and research. Guardians value thorough information as a form of high-value currency.",
        "Help them develop detailed implementation plans they can present to higher-influence stakeholders, building their credibility.",
        "Support their professional development through access to training, certifications, or expert networks that enhance their authority.",
      ],
    },
  },
  cordial: {
    Pioneer: {
      principles: ["Social Proof", "Reciprocity"],
      tactics: [
        "Social Proof: Use light-touch social proof through general industry trends and widespread adoption stories. Low investment, broad reach.",
        "Reciprocity: Small-seed technique. Provide regular, modest value (industry insights, creative resources) that accumulates low-cost obligation.",
        "Keep interactions energetic but brief. Include them in general innovation updates without demanding significant time commitment.",
        "Monitor for signals that their influence or alignment is shifting. A cordial Pioneer can quickly become an emerging ally if inspired.",
      ],
    },
    Driver: {
      principles: ["Scarcity", "Social Proof"],
      tactics: [
        "Scarcity: Use information scarcity selectively. Share occasional exclusive competitive intelligence to maintain interest without over-investing.",
        "Social Proof: Highlight high-status adopters in their competitive peer group to create FOMO and potential alignment shifts.",
        "Keep interactions results-focused and brief. Respect their time by being concise and offering clear, measurable value propositions.",
        "Watch for competitive triggers that could shift their alignment. Drivers respond strongly to competitive threats from peers.",
      ],
    },
    Integrator: {
      principles: ["Liking", "Social Proof"],
      tactics: [
        "Liking: Maintain a warm, friendly relationship through regular, low-effort touchpoints. The mere exposure effect builds gradual trust.",
        "Social Proof: Share stories of how others have benefited from collaboration, especially stories with relational and team-building themes.",
        "Include them in group activities and team events that build familiarity without demanding strategic commitment.",
        "Their conflict-averse nature means they're unlikely to actively oppose you. Maintain goodwill as a long-term investment.",
      ],
    },
    Guardian: {
      principles: ["Authority", "Social Proof"],
      tactics: [
        "Authority: Share validated, well-sourced information periodically. Position yourself as a reliable, trustworthy information source.",
        "Social Proof: Provide case studies and precedent examples that demonstrate proven, low-risk success from similar organizations.",
        "Keep communications structured and professional. Even low-investment interactions should respect their preference for order.",
        "Monitor for organizational changes that might increase their influence or shift their priorities toward alignment with your goals.",
      ],
    },
  },
};

const framingByQuadrant: Record<QuadrantKey, { approach: string; techniques: string[] }> = {
  champion: {
    approach: "Gain Framing + Endowment Protection",
    techniques: [
      "Use endowment effect: reinforce what they've already gained through the partnership. 'You've built significant momentum here. This next step protects and extends that investment.'",
      "Segregate gains: present multiple benefits separately to maximize perceived value. 'This delivers strategic visibility AND competitive advantage AND team capability growth.'",
      "Frame continued support as protecting their established position. Near-miss exploitation: 'You're 80% toward full implementation. Pausing now means competitors overtake at the finish.'",
      "Use positive reference points: compare current state to where they were before the partnership began to reinforce the value of maintaining course.",
    ],
  },
  careful: {
    approach: "Loss Framing + Reference Point Shifting",
    techniques: [
      "Default loss framing: frame inaction as accepting certain losses. 'Without alignment here, you're leaving strategic value on the table that competitors will capture.'",
      "Reference point manipulation: redefine the neutral point so their current position appears as a deficit. 'The new industry baseline is X. Your current approach represents a gap from that standard.'",
      "Emphasize omission regret: 'The cost of not engaging is ongoing misalignment that compounds over time.' Frame action as preventing loss from inaction.",
      "Use comparison standard control: frame proposals against realistic competitor alternatives rather than ideal states to make your position appear more favorable.",
    ],
  },
  emerging: {
    approach: "Gain Framing + Momentum Building",
    techniques: [
      "Frame in gains domain to promote risk-averse commitment. 'This approach guarantees measurable improvement in your team's visibility and impact.'",
      "Silver lining technique: when presenting costs of growing influence, segregate the gains. 'This requires time investment, but provides immediate access to senior leadership forums.'",
      "Temporal reference shifting: compare to where they could be in the future. 'Imagine where you'll be in 12 months with this platform versus without it.'",
      "Use probability weighting: emphasize the near-certainty of positive outcomes from growing their influence. '95% of emerging allies who followed this path achieved measurable impact growth.'",
    ],
  },
  cordial: {
    approach: "Low-Investment Framing + Option Preservation",
    techniques: [
      "Frame engagement as preserving future options rather than demanding current commitment. 'Staying connected ensures you have access when the timing is right.'",
      "Use segregation of gains for any interaction: separate even small benefits to maximize perceived value from minimal investment.",
      "Avoid loss framing, which may feel manipulative at this engagement level. Keep framing positive, open, and low-pressure.",
      "Mental accounting: position your interactions as coming from their 'networking and industry awareness' budget, not their 'active project' budget.",
    ],
  },
};

const networkPositionByQuadrant: Record<QuadrantKey, { role: string; strategies: string[] }> = {
  champion: {
    role: "Central Connector / Opinion Leader",
    strategies: [
      "Champions function as Central Connectors with high-degree networks and Opinion Leaders whose endorsements carry disproportionate weight.",
      "Target them for broadcast: their visible support provides rapid information dissemination across the organization.",
      "Engineer influence cascades through them. Their adoption triggers sequential adoption among their network. Coordinate timing of their public endorsement.",
      "Protect their bridge position. They connect you to stakeholder segments you can't reach directly. Ensure your initiatives enhance rather than compromise their standing.",
      "Build coalition power through them: their formal authority, technical expertise, and social capital create resilient coalition foundations.",
    ],
  },
  careful: {
    role: "Structural Bridge / Gatekeeper",
    strategies: [
      "Misaligned high-influence stakeholders often occupy Structural Bridge positions, controlling cross-group information flow.",
      "Appeal to their gatekeeper role: frame alignment as enhancing their unique value in facilitating important connections between groups.",
      "Use weak tie activation: leverage distant connections in their network who may be more open to your position to create indirect influence pathways.",
      "Opposition fragmentation: address them individually before they can coordinate with other misaligned stakeholders. Exploit existing tensions within opposition.",
      "Pre-commitment extraction: secure private agreements before any public coalition forming. Bilateral meetings emphasizing their unique strategic value.",
    ],
  },
  emerging: {
    role: "Peripheral Influencer / Emerging Bridge",
    strategies: [
      "Emerging allies are Peripheral Influencers who are more susceptible to external influence due to weaker existing network reinforcement.",
      "Their lower current status makes them eager for alliance with external support. Invest in building their network centrality.",
      "Use them as entry points into tightly-knit groups they belong to. Their trusted insider status provides access your external position doesn't.",
      "Build their bridge potential by connecting them across groups, increasing their betweenness centrality and value to the broader network.",
      "Sequential activation: position them as early adopters whose support provides social proof for the early majority.",
    ],
  },
  cordial: {
    role: "Peripheral Node / Passive Observer",
    strategies: [
      "Cordial stakeholders occupy peripheral network positions with limited direct connections to decision-making centers.",
      "Low-cost monitoring: track their network position for changes that might signal increasing influence or alignment shifts.",
      "Maintain minimal viable relationship to preserve future options. Weak ties to peripheral nodes can become valuable during organizational restructuring.",
      "Their independence from core network dynamics means they may offer contrarian perspectives. Occasionally tap their unique viewpoint.",
      "Critical mass dynamics: once your initiative reaches 10-25% adoption, even peripheral nodes begin yielding to normative pressure.",
    ],
  },
};

const cognitiveBiasesByType: Record<PersonalityType, { biases: string[]; mitigations: string[] }> = {
  Pioneer: {
    biases: [
      "Availability Heuristic: Pioneers overweight vivid, recent, emotionally charged examples. Use concrete success stories over statistical abstractions.",
      "Optimism Bias: They naturally overestimate positive outcomes. Channel this by framing proposals as exciting opportunities while privately planning for contingencies.",
      "Anchoring: Set ambitious initial anchors that match their visionary thinking. Pioneers are drawn to bold numbers and big-picture metrics.",
    ],
    mitigations: [
      "Avoid backfire effect: don't attack their creative ideas directly. Reframe your position as an extension of their vision rather than a contradiction.",
      "Use emotional amplification carefully: 'This threatens the innovation legacy you're building' carries more weight than neutral market data.",
      "Personal connection increases availability: reference mutual contacts and specific shared experiences to make your arguments concrete.",
    ],
  },
  Driver: {
    biases: [
      "Anchoring & Adjustment: Drivers anchor heavily on initial numbers and data points. Set favorable quantitative anchors early in conversations.",
      "Confirmation Bias: Once they form a data-driven conclusion, they selectively seek supporting evidence. Position your proposal as extending their existing analytical conclusions.",
      "Sunk Cost Sensitivity: Despite their analytical nature, Drivers feel sunk costs. 'You've already invested X in this direction. Changing course means those investments won't generate returns.'",
    ],
    mitigations: [
      "Deploy multiple anchors across dimensions: price, timeline, performance metrics, resource requirements. Each anchor shapes expectations independently.",
      "Use priming questions: 'Would you consider investing more than $X?' establishes an anchor regardless of their answer.",
      "Frame proposals as data-driven extensions of their prior commitments to leverage confirmation bias constructively.",
    ],
  },
  Integrator: {
    biases: [
      "Social Proof Sensitivity: Integrators are highly responsive to peer behavior and group consensus. Show broad adoption among respected colleagues.",
      "Liking Bias: They weight information more heavily from people they personally like and trust. Invest in the relationship before presenting data.",
      "Bandwagon Effect: They're drawn to join growing movements, especially those emphasizing team unity and collaborative benefits.",
    ],
    mitigations: [
      "Avoid negative social proof: never highlight that 'many teams are failing to adopt' this approach. Instead: 'Leading teams are successfully implementing this.'",
      "Use similarity maximization: showcase adoption by stakeholders who are similar to them in role, values, and team orientation.",
      "Personal connection is key: reference mutual contacts and shared experiences to make abstract proposals feel concrete and trustworthy.",
    ],
  },
  Guardian: {
    biases: [
      "Status Quo Bias: Guardians strongly prefer current approaches and require significant evidence to justify change. Frame proposals as incremental improvements, not disruptions.",
      "Loss Aversion: They feel potential losses approximately 2x more intensely than equivalent gains. Use loss framing strategically: 'Without this, you risk...'",
      "Probability Overweighting: They overweight low-probability risks. Provide thorough risk assessments with specific mitigation plans to address tail-risk concerns.",
    ],
    mitigations: [
      "Endowment effect: let them experience benefits through trial access or pilot programs before asking for full commitment. Once they 'own' the advantage, losing it feels painful.",
      "Provide confirming evidence aligned with their existing beliefs. Position your proposal as a natural extension: 'Given your commitment to quality, this naturally follows...'",
      "Use institutional authority transfer and expert endorsement to satisfy their high evidence threshold.",
    ],
  },
};

function getActionPlan(
  quadrant: QuadrantKey,
  engagement: number,
  stakeholderType: PersonalityType | null,
  stakeholderName: string,
): InfluenceSection {
  const phases: string[] = [];

  if (engagement === 1) {
    phases.push(
      `Phase 1 - Intelligence Gathering: Research ${stakeholderName}'s background, decision patterns, professional pressures, and network connections. Review their past decisions and public statements.`,
    );
    phases.push(
      "Phase 2 - Initial Contact: Provide unsolicited value before making any requests. Share relevant insights, make useful introductions, or offer consulting time to build reciprocity.",
    );
    if (quadrant === "careful") {
      phases.push(
        "Phase 3 - Trust Building: Schedule listening-focused conversations to understand their priorities. Frame every interaction around their success criteria, not yours.",
      );
    } else {
      phases.push(
        "Phase 3 - Relationship Development: Increase touchpoint frequency through regular briefings, casual check-ins, and industry event encounters to build familiarity.",
      );
    }
  } else if (engagement === 2) {
    phases.push(
      "Phase 1 - Deepening Engagement: Move beyond transactional interactions. Invite collaborative analysis sessions where they help shape conclusions, creating ownership.",
    );
    if (stakeholderType === "Pioneer" || stakeholderType === "Driver") {
      phases.push(
        "Phase 2 - Commitment Escalation: Use foot-in-the-door progression. Move from informal support to active advisory role to public endorsement through graduated requests.",
      );
    } else {
      phases.push(
        "Phase 2 - Coalition Building: Leverage their network connections. Ask them to facilitate introductions and co-present proposals to stakeholders you need to reach.",
      );
    }
    phases.push(
      "Phase 3 - Public Commitment: Seek opportunities for them to make visible commitments. Conference presentations, published positions, or strategic plan inclusions all deepen consistency pressure.",
    );
  } else {
    phases.push(
      "Phase 1 - Reinforcement: Provide regular positive reinforcement through recognition, early wins, and peer validation. Make their commitment feel valued and well-founded.",
    );
    phases.push(
      "Phase 2 - Empowerment: Empower them to advocate independently. Equip them with data, talking points, and success stories tailored to their communication style.",
    );
    phases.push(
      "Phase 3 - Cascade Engineering: Leverage their committed status to influence others. Coordinate their public endorsement with broader communication to maximize cascade effect.",
    );
  }

  const touchpoint = engagement === 1
    ? "Touchpoint cadence: Weekly light touches (article shares, brief messages), bi-weekly substantive conversations for the next 60 days."
    : engagement === 2
      ? "Touchpoint cadence: Weekly check-ins with monthly strategic reviews. Track movement on the commitment ladder from engaged toward committed."
      : "Touchpoint cadence: Regular strategic sessions with ad-hoc support. Monitor for signs of commitment fatigue and provide proactive reinforcement.";

  phases.push(touchpoint);

  return {
    title: "Action Plan",
    icon: "clipboard",
    items: phases,
  };
}

export function generateInfluenceAnalysis(
  userScores: PersonalityScores,
  stakeholderScores: PersonalityScores | null,
  stakeholderName: string,
  influence: number,
  alignment: number,
  engagement: number,
): InfluenceAnalysis {
  const quadrant = getQuadrantKey(influence, alignment);
  const stakeholderType = stakeholderScores ? getDominantType(stakeholderScores) : null;
  const userType = getDominantType(userScores);

  const effectiveType: PersonalityType = stakeholderType || (
    quadrant === "champion" ? "Pioneer" :
    quadrant === "careful" ? "Driver" :
    quadrant === "emerging" ? "Integrator" :
    "Guardian"
  );

  const cogData = systemThinkingByType[effectiveType];
  const motData = motivationalDriversByType[effectiveType];
  const typeLabel = stakeholderType
    ? `${stakeholderName}'s assessed ${effectiveType} personality`
    : `estimated ${effectiveType} profile based on ${quadrant} quadrant`;
  const cognitiveProfile: InfluenceSection = {
    title: "Psychological Profile",
    icon: "brain",
    items: [
      `Cognitive Style: ${cogData.primary} — ${typeLabel}`,
      ...cogData.strategies.slice(0, 3),
      `Motivational Drivers: ${motData.primary}`,
      ...motData.strategies.slice(0, 2),
    ],
  };

  const cialdiniData = cialdiniByQuadrantAndType[quadrant][effectiveType];
  const influencePrinciples: InfluenceSection = {
    title: "Influence Principles",
    icon: "sparkles",
    items: [
      `Primary Principles: ${cialdiniData.principles.join(" + ")} (Cialdini) — tailored for ${effectiveType} in ${quadrant} quadrant`,
      ...cialdiniData.tactics,
    ],
  };

  const framingData = framingByQuadrant[quadrant];
  const framingStrategy: InfluenceSection = {
    title: "Framing Strategy",
    icon: "frame",
    items: [
      `Approach: ${framingData.approach} (Kahneman & Tversky's Prospect Theory)`,
      ...framingData.techniques,
    ],
  };

  const networkData = networkPositionByQuadrant[quadrant];
  const networkPosition: InfluenceSection = {
    title: "Network Position",
    icon: "network",
    items: [
      `Role: ${networkData.role}`,
      ...networkData.strategies,
    ],
  };

  const biasData = cognitiveBiasesByType[effectiveType];
  const cognitiveBiases: InfluenceSection = {
    title: "Cognitive Bias Awareness",
    icon: "eye",
    items: [
      `Key biases for ${effectiveType} types${stakeholderType ? ` (${stakeholderName}'s profile)` : ""}:`,
      ...biasData.biases,
      ...biasData.mitigations.slice(0, 2),
    ],
  };

  const actionPlan = getActionPlan(quadrant, engagement, stakeholderType, stakeholderName);

  return {
    cognitiveProfile,
    influencePrinciples,
    framingStrategy,
    networkPosition,
    cognitiveBiases,
    actionPlan,
  };
}

const systemValueByType: Record<PersonalityType, number> = {
  Pioneer: 15,
  Driver: 80,
  Integrator: 50,
  Guardian: 85,
};

const motivationalDriversMap: Record<PersonalityType, { name: string; strength: number }[]> = {
  Pioneer: [
    { name: "Achievement", strength: 85 },
    { name: "Power", strength: 75 },
    { name: "Affiliation", strength: 35 },
  ],
  Driver: [
    { name: "Achievement", strength: 90 },
    { name: "Power", strength: 85 },
    { name: "Affiliation", strength: 25 },
  ],
  Integrator: [
    { name: "Affiliation", strength: 90 },
    { name: "Achievement", strength: 60 },
    { name: "Power", strength: 30 },
  ],
  Guardian: [
    { name: "Achievement", strength: 80 },
    { name: "Affiliation", strength: 65 },
    { name: "Power", strength: 30 },
  ],
};

const ALL_CIALDINI_PRINCIPLES = [
  "Reciprocity",
  "Commitment & Consistency",
  "Social Proof",
  "Authority",
  "Liking",
  "Scarcity",
] as const;

const lossGainByQuadrant: Record<QuadrantKey, number> = {
  champion: 80,
  careful: 25,
  emerging: 75,
  cordial: 65,
};

export interface NoteThemes {
  hasDeadline: boolean;
  hasResistance: boolean;
  hasBudget: boolean;
  hasTeam: boolean;
  hasProject: boolean;
  hasMeeting: boolean;
  hasCompetition: boolean;
  hasTrust: boolean;
  hasRisk: boolean;
  hasGoals: boolean;
  raw: string;
  extractedContext: string[];
  detectedThemeLabels: string[];
}

function extractSentenceContaining(text: string, pattern: RegExp): string | null {
  const sentences = text.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.length > 5);
  for (const s of sentences) {
    if (pattern.test(s)) return s;
  }
  const match = text.match(pattern);
  if (match) {
    const idx = text.indexOf(match[0]);
    const start = Math.max(0, text.lastIndexOf(' ', Math.max(0, idx - 30)));
    const end = Math.min(text.length, text.indexOf(' ', idx + match[0].length + 30));
    return text.slice(start, end === -1 ? undefined : end).trim();
  }
  return null;
}

export function parseNoteThemes(notes: string): NoteThemes {
  const lower = notes.toLowerCase();
  const themes: NoteThemes = {
    hasDeadline: /deadline|timeline|urgent|asap|by\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|q[1-4]|end\s+of)|due\s+date|time\s+(?:sensitive|critical|constraint)|hurry|rush/i.test(lower),
    hasResistance: /resist|pushback|disagree|oppose|skeptic|reluctant|concern|hesitat|block|object|not\s+(?:on\s+board|supporti|interest|convinced)|against|reject|refuse|unwilling|friction/i.test(lower),
    hasBudget: /budget|cost|funding|price|expensive|invest|roi|financ|spend|money|capital|allocation|afford|cheap|resource\s+constrain/i.test(lower),
    hasTeam: /team|group|department|division|colleagues|staff|reports\s+to|manages|direct\s+reports|org|headcount|hire|workforce/i.test(lower),
    hasProject: /project|initiative|program|launch|rollout|implementation|deliverable|migration|transformation|upgrade|redesign|sprint/i.test(lower),
    hasMeeting: /meeting|call|presentation|demo|pitch|review|one-on-one|1:1|catch\s*up|sync|standup|workshop|session|agenda/i.test(lower),
    hasCompetition: /compet|rival|alternative|vendor|option|benchmark|compare|market\s+share|threat|disrupt/i.test(lower),
    hasTrust: /trust|relationship|rapport|friend|mentor|ally|champion|supporter|credib|reliable|dependab|loyal|faith/i.test(lower),
    hasRisk: /risk|concern|worry|fear|doubt|uncertain|cautious|careful|liability|compliance|regulat|audit|security|vulnerab/i.test(lower),
    hasGoals: /goal|objective|target|kpi|metric|outcome|result|success|priority|focus\s+area|strategic|mission|vision|north\s+star/i.test(lower),
    raw: notes,
    extractedContext: [],
    detectedThemeLabels: [],
  };

  const themeExtractions: { flag: keyof NoteThemes; label: string; pattern: RegExp }[] = [
    { flag: "hasDeadline", label: "Time Pressure", pattern: /deadline|timeline|urgent|asap|due\s+date|time\s+(?:sensitive|critical)|by\s+\w+/i },
    { flag: "hasResistance", label: "Resistance", pattern: /resist|pushback|disagree|oppose|skeptic|reluctant|concern|hesitat|block|not\s+(?:on\s+board|support|interest|convinced)|against|reject|unwilling|friction/i },
    { flag: "hasBudget", label: "Budget & Resources", pattern: /budget|cost|funding|price|expensive|invest|roi|financ|spend|money|capital|afford/i },
    { flag: "hasTeam", label: "Team Dynamics", pattern: /team|group|department|division|colleagues|staff|reports\s+to|manages|direct\s+reports|headcount/i },
    { flag: "hasProject", label: "Project Context", pattern: /project|initiative|program|launch|rollout|implementation|deliverable|migration|transformation/i },
    { flag: "hasMeeting", label: "Upcoming Interaction", pattern: /meeting|call|presentation|demo|pitch|review|one-on-one|1:1|sync|workshop|session/i },
    { flag: "hasCompetition", label: "Competitive Landscape", pattern: /compet|rival|alternative|vendor|benchmark|compare|market\s+share|threat/i },
    { flag: "hasTrust", label: "Trust & Relationship", pattern: /trust|relationship|rapport|friend|mentor|ally|champion|supporter|credib|reliable/i },
    { flag: "hasRisk", label: "Risk & Concerns", pattern: /risk|concern|worry|fear|doubt|uncertain|cautious|liability|compliance|regulat|security/i },
    { flag: "hasGoals", label: "Goals & Objectives", pattern: /goal|objective|target|kpi|metric|outcome|result|success|priority|strategic/i },
  ];

  for (const te of themeExtractions) {
    if (themes[te.flag]) {
      themes.detectedThemeLabels.push(te.label);
      const extracted = extractSentenceContaining(notes, te.pattern);
      if (extracted) themes.extractedContext.push(extracted);
    }
  }

  return themes;
}

function generateCognitiveDetailedTips(
  userType: PersonalityType,
  effectiveType: PersonalityType,
  stakeholderName: string,
  notes: NoteThemes | null,
): string[] {
  const tips: string[] = [];
  const you = userType;
  const them = effectiveType;

  const interactionMap: Record<string, Record<string, string[]>> = {
    Pioneer: {
      Pioneer: [
        `Match energy: As a fellow Pioneer, open with bold ideas and creative visions to build instant rapport with ${stakeholderName}`,
        `Watch for idea competition: Two Pioneers can end up competing for the most exciting idea instead of converging. Propose a shared creative challenge`,
        `Anchor conversations with one concrete next step to prevent exciting discussions from evaporating without action`,
      ],
      Driver: [
        `Lead with data when presenting to ${stakeholderName}: translate your creative vision into measurable outcomes they can evaluate`,
        `Prepare concise executive summaries rather than expansive brainstorms. Drivers value efficiency over exploration`,
        `Challenge them constructively: Drivers respect people who push back with evidence. Don't shy away from respectful debate`,
      ],
      Integrator: [
        `Start meetings with ${stakeholderName} by asking about their team and how people are feeling before pivoting to your agenda`,
        `Frame your proposals around team benefit and collaborative wins rather than individual innovation or disruption`,
        `Give them time to consult others before expecting a decision. Pushing for immediate commitment creates resistance`,
      ],
      Guardian: [
        `Send ${stakeholderName} your materials at least 48 hours before meetings so they can prepare their analysis`,
        `Present your ideas with a clear risk assessment and implementation timeline rather than just the exciting vision`,
        `Use proven case studies and expert endorsements to build credibility. Guardians trust evidence over enthusiasm`,
      ],
    },
    Driver: {
      Pioneer: [
        `Open with the strategic opportunity before diving into data. ${stakeholderName} as a Pioneer needs to feel inspired before analyzing`,
        `Use visual storytelling and bold projections rather than dense spreadsheets to engage their intuitive processing`,
        `Allow space for creative tangents then guide back to your agenda. Controlling the conversation too tightly will disengage them`,
      ],
      Driver: [
        `Come prepared with benchmarks and competitive data when meeting ${stakeholderName}. Fellow Drivers expect rigorous preparation`,
        `Be direct about what you need and what you're offering. Skip the small talk and get to the value proposition`,
        `Establish clear accountability metrics early. Both of you operate best with measurable commitments`,
      ],
      Integrator: [
        `Soften your direct communication style when working with ${stakeholderName}. Lead with questions rather than conclusions`,
        `Invest in genuine personal connection before business discussions. Ask about their perspectives and really listen`,
        `Acknowledge the human impact of your proposals: who benefits, who might be affected, and how you'll support the team through changes`,
      ],
      Guardian: [
        `Prepare thorough documentation for ${stakeholderName}: detailed agendas, supporting data, and clear risk assessments`,
        `Allow processing time: don't push for decisions in the meeting. Follow up after they've had time to review`,
        `Demonstrate stability and reliability: consistent follow-through builds trust faster than impressive one-time presentations`,
      ],
    },
    Integrator: {
      Pioneer: [
        `Bring energy and openness to conversations with ${stakeholderName}. Match their enthusiasm before steering toward consensus`,
        `Frame your requests as exciting collaborative opportunities rather than procedural requirements`,
        `Accept that they may move quickly on decisions. Instead of seeking full consensus, align on principles and let them run`,
      ],
      Driver: [
        `Be more direct than your natural style with ${stakeholderName}. State your position clearly and lead with your recommendation`,
        `Prepare quantitative evidence for your proposals. Drivers weigh data more heavily than relational arguments`,
        `Don't take their directness personally. Their challenging questions are problem-solving, not criticism of you`,
      ],
      Integrator: [
        `Build on your natural rapport with ${stakeholderName}. Your shared Integrator style creates strong foundational trust`,
        `Be intentional about moving past relationship-building to concrete action. Two Integrators can over-discuss without deciding`,
        `Leverage your shared value of team harmony by co-creating proposals that benefit both your teams`,
      ],
      Guardian: [
        `Provide ${stakeholderName} with structured information and allow them to review privately before discussing`,
        `Combine your natural empathy with concrete data and evidence to meet their analytical needs`,
        `Be patient with their need for detail and process. Rushing a Guardian creates anxiety, not speed`,
      ],
    },
    Guardian: {
      Pioneer: [
        `Prepare yourself for spontaneous conversations with ${stakeholderName}. They may shift topics quickly and introduce new ideas on the fly`,
        `Present your analysis as supporting their creative vision rather than constraining it. Frame guardrails as enablers`,
        `Add a touch of vision and possibility to your naturally structured presentations to engage their imagination`,
      ],
      Driver: [
        `Lead with your conclusion when meeting ${stakeholderName}, then provide supporting detail. Drivers want the answer first`,
        `Prepare competitive analysis and performance benchmarks that speak to their results-oriented mindset`,
        `Be concise: edit your thorough analysis down to key points and offer the detailed appendix only if they want it`,
      ],
      Integrator: [
        `Open conversations with ${stakeholderName} by asking about their team before presenting your structured analysis`,
        `Frame your proposals in terms of how they help people and strengthen relationships, not just how they reduce risk`,
        `Show flexibility in your process when their team dynamics require it. Rigid timelines may conflict with their collaborative needs`,
      ],
      Guardian: [
        `Exchange detailed documentation with ${stakeholderName} in advance. Fellow Guardians appreciate thorough preparation from both sides`,
        `Build trust through consistent, reliable follow-through. Your shared value of dependability is your strongest bond`,
        `Watch for analysis paralysis: two Guardians can over-analyze. Agree on decision criteria upfront to prevent indefinite review cycles`,
      ],
    },
  };

  tips.push(...(interactionMap[you]?.[them] || []));

  if (notes) {
    if (notes.hasDeadline) {
      tips.push(`Timeline pressure: Since there's a deadline involved, ${them === "Pioneer" ? `create urgency through exciting milestones rather than pressure. Frame it as: "We have a window to be first movers"` : them === "Driver" ? `present the timeline with clear milestones and accountability checkpoints. They'll respect well-structured urgency` : them === "Integrator" ? `explain how meeting this deadline benefits the team and give ${stakeholderName} time to prepare their people for the pace` : `provide a detailed project plan with contingencies. Guardians handle deadlines well when they feel the plan is thorough`}`);
    }
    if (notes.hasResistance) {
      tips.push(`Addressing resistance: ${them === "Pioneer" ? `Reframe the situation as an exciting challenge to solve together. Ask ${stakeholderName}: "What would make this irresistible?"` : them === "Driver" ? `Present data that contradicts their objections. Ask: "What evidence would change your mind?" and deliver it` : them === "Integrator" ? `Address concerns privately first, not in group settings. Ask ${stakeholderName} what worries them and genuinely listen before responding` : `Provide thorough risk analysis with mitigations for every concern. Written follow-ups after conversations demonstrate your seriousness`}`);
    }
    if (notes.hasBudget) {
      tips.push(`Budget considerations: ${them === "Pioneer" ? `Frame the investment as unlocking future potential: "This positions us to capture a much larger opportunity"` : them === "Driver" ? `Present a clear ROI analysis with conservative and optimistic scenarios. Include competitive cost comparisons` : them === "Integrator" ? `Show how the investment benefits the team and reduces strain. Frame costs in terms of people impact, not just numbers` : `Provide detailed cost breakdowns with contingency reserves. Show historical precedent for similar investments delivering returns`}`);
    }
    if (notes.hasCompetition) {
      tips.push(`Competitive dynamics: ${them === "Pioneer" ? `Position your approach as the innovative choice that puts ${stakeholderName} ahead of conventional alternatives` : them === "Driver" ? `Provide head-to-head competitive benchmarks and show clear performance advantages in metrics they care about` : them === "Integrator" ? `Focus on long-term partnership value rather than feature comparisons. Emphasize the relationship and support aspects competitors can't match` : `Offer detailed comparison matrices with risk profiles for each option. Guardians want to see every alternative evaluated systematically`}`);
    }
    if (notes.hasMeeting) {
      tips.push(`Meeting preparation: ${them === "Pioneer" ? `Keep agendas flexible and start with the most exciting topic to capture ${stakeholderName}'s energy. Save details for follow-up materials` : them === "Driver" ? `Send a tight agenda in advance with clear objectives. Respect their time by starting and ending on schedule` : them === "Integrator" ? `Allow time for relationship-building at the start. Ask about their team and priorities before diving into your agenda` : `Send all materials 48+ hours ahead. Include an agenda, background documents, and expected decisions so they can prepare thoroughly`}`);
    }
    if (notes.hasRisk) {
      tips.push(`Risk management: ${them === "Pioneer" ? `Acknowledge risks briefly, then pivot to the upside potential. Too much risk discussion will disengage ${stakeholderName}` : them === "Driver" ? `Quantify risks with probability estimates and potential impact numbers. Present mitigation strategies alongside each risk` : them === "Integrator" ? `Frame risks in terms of impact on people and relationships. Show how your plan protects the team from negative outcomes` : `This aligns with ${stakeholderName}'s natural strength. Provide exhaustive risk analysis and invite their input on mitigation strategies`}`);
    }
    if (notes.hasGoals) {
      tips.push(`Goal alignment: Frame your proposals in terms of ${stakeholderName}'s specific objectives. ${them === "Pioneer" ? `Show how this advances their innovation agenda and creates exciting new possibilities` : them === "Driver" ? `Map directly to their KPIs and show measurable progress toward their targets` : them === "Integrator" ? `Connect to their team-building and people development goals` : `Demonstrate how this supports their systematic improvement and quality objectives`}`);
    }
    if (notes.hasTeam) {
      tips.push(`Team dynamics: ${them === "Pioneer" ? `Engage ${stakeholderName}'s team through brainstorming sessions that feel inclusive and creative` : them === "Driver" ? `Understand their team structure and who has decision-making authority to avoid bypassing their chain of command` : them === "Integrator" ? `Respect that ${stakeholderName} will consult their team before committing. Offer to present to their group directly if it helps` : `Provide materials that ${stakeholderName} can share with their team for review. Structured information cascades well in their organized environment`}`);
    }
    if (notes.hasTrust) {
      tips.push(`Trust building: ${them === "Pioneer" ? `Show genuine interest in ${stakeholderName}'s creative vision. Champions who feel understood become powerful advocates` : them === "Driver" ? `Deliver on small promises consistently. Drivers track follow-through and reliability as trust indicators` : them === "Integrator" ? `Invest in personal connection beyond business. Remember personal details and ask about things that matter to ${stakeholderName}` : `Demonstrate thoroughness and attention to detail. Guardians build trust through observed competence over time, not charisma`}`);
    }
  }

  return tips;
}

function generateInfluenceDetailedTips(
  userType: PersonalityType,
  effectiveType: PersonalityType,
  quadrant: QuadrantKey,
  stakeholderName: string,
  notes: NoteThemes | null,
): string[] {
  const cialdiniData = cialdiniByQuadrantAndType[quadrant][effectiveType];
  const tips = cialdiniData.tactics.slice(2);

  if (notes?.hasResistance) {
    tips.push(`Resistance counter: Use the "feel, felt, found" pattern: "I understand you feel [concern]. Others in similar positions felt the same way. What they found was [positive outcome]."`);
  }
  if (notes?.hasBudget) {
    tips.push(`Cost justification: ${effectiveType === "Driver" ? "Present an ROI calculator showing payback period and net value. Drivers respond to financial proof over promises" : effectiveType === "Guardian" ? "Provide detailed total cost of ownership comparison with current approach. Include hidden costs of inaction" : effectiveType === "Pioneer" ? "Frame the investment as seed funding for a larger opportunity. Show the asymmetric upside potential" : "Show how the investment benefits the broader team. Use testimonials from similar organizations about the people impact"}`);
  }
  if (notes?.hasCompetition) {
    tips.push(`Competitive lever: ${effectiveType === "Driver" ? `Use scarcity: "Your competitor is evaluating this same approach. Moving first secures exclusive positioning"` : effectiveType === "Pioneer" ? `Frame as innovation leadership: "This puts you at the forefront before others catch up"` : `Differentiate through relationship quality: "Others offer similar capabilities, but our track record of partnership makes us unique"`}`);
  }

  return tips;
}

function generateFramingDetailedTips(
  effectiveType: PersonalityType,
  quadrant: QuadrantKey,
  stakeholderName: string,
  notes: NoteThemes | null,
): string[] {
  const fData = framingByQuadrant[quadrant];
  const tips = fData.techniques.slice(2);

  if (notes?.hasDeadline) {
    tips.push(`Deadline framing: ${quadrant === "careful" || quadrant === "cordial" ? `"Each week of delay costs [specific metric]. Acting by [deadline] preserves the full opportunity window"` : `"Meeting the [deadline] timeline locks in benefits that become harder to achieve later. Here's the milestone plan to get there"`}`);
  }
  if (notes?.hasRisk) {
    tips.push(`Risk framing: ${effectiveType === "Guardian" || effectiveType === "Driver" ? `Present a risk matrix with probability and impact scores. Frame your proposal as risk reduction: "This approach reduces exposure by [X]%"` : `Minimize risk emphasis and lead with opportunity: "The biggest risk is missing this window. Here's how we manage the downside while capturing the upside"`}`);
  }

  return tips;
}

function generateNetworkDetailedTips(
  quadrant: QuadrantKey,
  stakeholderName: string,
  notes: NoteThemes | null,
): string[] {
  const nData = networkPositionByQuadrant[quadrant];
  const tips = nData.strategies.slice(2);

  if (notes?.hasTeam) {
    tips.push(`Team network: Map ${stakeholderName}'s team connections to identify informal influencers within their group. These secondary contacts can reinforce your message through their trusted internal channel`);
  }

  return tips;
}

function generateBiasDetailedTips(
  effectiveType: PersonalityType,
  notes: NoteThemes | null,
): string[] {
  const bData = cognitiveBiasesByType[effectiveType];
  const tips = bData.mitigations.slice(2);

  if (notes?.hasResistance) {
    tips.push(`Overcoming status quo bias: Instead of arguing against their current position, add your proposal as a small enhancement to what they already have. "Keep everything you're doing today — this simply adds [specific benefit]"`);
  }

  return tips;
}

function generateActionDetailedTips(
  quadrant: QuadrantKey,
  engagement: number,
  effectiveType: PersonalityType,
  stakeholderName: string,
  notes: NoteThemes | null,
): string[] {
  const tips: string[] = [];

  if (engagement === 1) {
    tips.push(`First impression: ${effectiveType === "Pioneer" ? `Lead with an insight or trend they haven't heard before. Pioneers remember people who surprise them intellectually` : effectiveType === "Driver" ? `Come prepared with one specific, relevant data point that demonstrates your credibility and value` : effectiveType === "Integrator" ? `Find a mutual connection for a warm introduction. Cold outreach is much less effective with relationship-oriented types` : `Send a well-structured introductory brief by email before requesting a meeting. Let them research you on their own terms`}`);
  }

  if (notes?.hasMeeting) {
    tips.push(`Meeting follow-up: Within 24 hours of meeting ${stakeholderName}, send a concise summary with agreed actions, your committed next steps, and the proposed timeline for your next interaction`);
  }

  if (notes?.hasGoals) {
    tips.push(`Goal tracking: Create a shared success tracker with ${stakeholderName} that maps your collaboration milestones to their specific objectives. Review progress together in each interaction`);
  }

  return tips;
}

export function generateRichInfluenceAnalysis(
  userScores: PersonalityScores,
  stakeholderScores: PersonalityScores | null,
  stakeholderName: string,
  influence: number,
  alignment: number,
  engagement: number,
  notes?: string,
): RichInfluenceAnalysis {
  const quadrant = getQuadrantKey(influence, alignment);
  const stakeholderType = stakeholderScores ? getDominantType(stakeholderScores) : null;
  const userType = getDominantType(userScores);

  const effectiveType: PersonalityType = stakeholderType || (
    quadrant === "champion" ? "Pioneer" :
    quadrant === "careful" ? "Driver" :
    quadrant === "emerging" ? "Integrator" :
    "Guardian"
  );

  const noteThemes = notes && notes.trim().length > 0 ? parseNoteThemes(notes) : null;

  const cogData = systemThinkingByType[effectiveType];
  const motData = motivationalDriversByType[effectiveType];
  const cognitiveProfile: CognitiveProfileData = {
    systemLabel: cogData.primary,
    systemValue: systemValueByType[effectiveType],
    motivationalPrimary: motData.primary,
    drivers: motivationalDriversMap[effectiveType],
    tips: cogData.strategies.slice(0, 2),
    detailedTips: generateCognitiveDetailedTips(userType, effectiveType, stakeholderName, noteThemes),
  };

  const cialdiniData = cialdiniByQuadrantAndType[quadrant][effectiveType];
  const primarySet = new Set(cialdiniData.principles);
  const principles = ALL_CIALDINI_PRINCIPLES.map((name) => ({
    name,
    relevance: primarySet.has(name) ? 90 : (name === "Authority" && effectiveType === "Guardian" ? 60 : 30),
    isPrimary: primarySet.has(name),
  }));
  const influencePrinciples: InfluencePrincipleData = {
    principles,
    topTactics: cialdiniData.tactics.slice(0, 2),
    detailedTips: generateInfluenceDetailedTips(userType, effectiveType, quadrant, stakeholderName, noteThemes),
  };

  const fData = framingByQuadrant[quadrant];
  const framingStrategy: FramingData = {
    approach: fData.approach,
    lossGainBalance: lossGainByQuadrant[quadrant],
    techniques: fData.techniques.slice(0, 2),
    detailedTips: generateFramingDetailedTips(effectiveType, quadrant, stakeholderName, noteThemes),
  };

  const nData = networkPositionByQuadrant[quadrant];
  const networkPosition: NetworkData = {
    role: nData.role,
    strategies: nData.strategies.slice(0, 2),
    detailedTips: generateNetworkDetailedTips(quadrant, stakeholderName, noteThemes),
  };

  const bData = cognitiveBiasesByType[effectiveType];
  const biases = bData.biases.map((b) => {
    const colonIdx = b.indexOf(":");
    return {
      name: colonIdx > 0 ? b.slice(0, colonIdx) : b,
      description: colonIdx > 0 ? b.slice(colonIdx + 1).trim() : b,
    };
  });
  const cognitiveBiases: BiasData = {
    biases,
    mitigations: bData.mitigations.slice(0, 2),
    detailedTips: generateBiasDetailedTips(effectiveType, noteThemes),
  };

  const rawPlan = getActionPlan(quadrant, engagement, stakeholderType, stakeholderName);
  const phases: ActionPhase[] = rawPlan.items
    .filter((item) => item.startsWith("Phase"))
    .map((item) => {
      const dashIdx = item.indexOf(" - ");
      return {
        title: dashIdx > 0 ? item.slice(0, dashIdx) : "Phase",
        description: dashIdx > 0 ? item.slice(dashIdx + 3) : item,
      };
    });
  const touchpointLine = rawPlan.items.find((item) => item.startsWith("Touchpoint")) || "";
  const actionPlan: ActionPlanData = {
    phases,
    touchpoint: touchpointLine.replace("Touchpoint cadence: ", ""),
    detailedTips: generateActionDetailedTips(quadrant, engagement, effectiveType, stakeholderName, noteThemes),
  };

  const notesInsights = noteThemes ? generateInfluenceNotesInsights(noteThemes, effectiveType, userType, stakeholderName, quadrant, engagement) : [];

  return {
    effectiveType,
    isPersonalized: !!stakeholderType,
    hasNotes: !!noteThemes,
    notesInsights,
    detectedThemeLabels: noteThemes ? noteThemes.detectedThemeLabels : [],
    cognitiveProfile,
    influencePrinciples,
    framingStrategy,
    networkPosition,
    cognitiveBiases,
    actionPlan,
  };
}

function findNoteExcerpt(raw: string, pattern: RegExp, maxLen = 80): string {
  const sentences = raw.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.length > 3);
  for (const s of sentences) {
    if (pattern.test(s)) {
      return s.length > maxLen ? s.slice(0, maxLen).trim() + "..." : s;
    }
  }
  return "";
}

function generateInfluenceNotesInsights(
  notes: NoteThemes,
  effectiveType: PersonalityType,
  userType: PersonalityType,
  stakeholderName: string,
  quadrant: QuadrantKey,
  engagement: number,
): NotesInsight[] {
  const insights: NotesInsight[] = [];
  const raw = notes.raw;

  if (notes.hasDeadline) {
    const excerpt = findNoteExcerpt(raw, /deadline|timeline|urgent|asap|due\s+date|time\s+(?:sensitive|critical)|by\s+\w+/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "Kahneman · System Thinking",
      icon: "brain",
      recommendation: effectiveType === "Pioneer"
        ? `Your notes mention time pressure.${ctx} This activates ${stakeholderName}'s System 1 (fast, intuitive) thinking — use this window to pitch bold ideas while their intuitive mode is engaged. Create exciting milestone narratives rather than deadline pressure.`
        : effectiveType === "Driver"
        ? `Your notes mention time pressure.${ctx} Under deadlines, ${stakeholderName} will rely on performance heuristics. Present clear decision frameworks with measurable checkpoints so their deliberate System 2 stays engaged despite the urgency.`
        : effectiveType === "Integrator"
        ? `Your notes mention time pressure.${ctx} Deadlines stress ${stakeholderName}'s consensus-building process. Provide a structured timeline showing when team input is needed and pre-schedule the collaboration touchpoints they require.`
        : `Your notes mention time pressure.${ctx} Urgency conflicts with ${stakeholderName}'s need for thorough analysis. Send all materials immediately with a clear decision framework and explicit risk assessments to accelerate their careful processing.`,
    });
    insights.push({
      framework: "Prospect Theory · Framing",
      icon: "frame",
      recommendation: quadrant === "careful" || quadrant === "cordial"
        ? `Given the time pressure in your notes, use loss framing: "Each week of delay costs [specific metric]. Acting by [date] preserves the full opportunity window." Loss framing is ~2x more motivating for stakeholders who aren't yet fully aligned with your goals.`
        : `Given the time pressure in your notes, use opportunity framing: "Meeting this timeline locks in benefits that become harder to achieve later." Gain framing works well because ${stakeholderName} already supports your direction.`,
    });
  }

  if (notes.hasResistance) {
    const excerpt = findNoteExcerpt(raw, /resist|pushback|disagree|oppose|skeptic|reluctant|concern|hesitat|block|not\s+(?:on\s+board|support|interest|convinced)|against|reject|unwilling|friction/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "Cialdini · Influence Principles",
      icon: "shield",
      recommendation: effectiveType === "Pioneer"
        ? `Your notes indicate resistance or pushback.${ctx} Counter this with Social Proof: "Leaders like [respected peer] initially had similar concerns but found [positive outcome]." Pioneers are most swayed by peer innovation narratives and stories of others who took the leap.`
        : effectiveType === "Driver"
        ? `Your notes indicate resistance or pushback.${ctx} Address this with Authority and data: ask "${stakeholderName}, what specific evidence would change your assessment?" Then deliver precisely that evidence with credible, authoritative sources.`
        : effectiveType === "Integrator"
        ? `Your notes indicate resistance or pushback.${ctx} Use Liking: meet privately with ${stakeholderName}, listen to their concerns with genuine empathy, and reframe your proposal around team benefit and relational safety. Their resistance often stems from protecting their people.`
        : `Your notes indicate resistance or pushback.${ctx} Use Commitment & Consistency: start with a small, low-risk agreement ${stakeholderName} can commit to. Each small "yes" builds consistency pressure toward larger alignment — Guardians honor their commitments.`,
    });
    insights.push({
      framework: "Cognitive Bias · Mitigation",
      icon: "lightbulb",
      recommendation: `The resistance you described may involve Status Quo Bias — a preference for the current state simply because it's familiar. Instead of arguing against ${stakeholderName}'s current position, add your proposal as an enhancement: "Keep everything you're doing today — this simply adds [specific benefit] with minimal disruption."`,
    });
  }

  if (notes.hasBudget) {
    const excerpt = findNoteExcerpt(raw, /budget|cost|funding|price|expensive|invest|roi|financ|spend|money|capital|afford/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "McClelland · Motivational Drivers",
      icon: "target",
      recommendation: effectiveType === "Pioneer"
        ? `Your notes mention financial considerations.${ctx} Appeal to ${stakeholderName}'s Achievement drive: frame the investment as seed funding for a much larger opportunity. "This $X unlocks a $Y potential that positions us ahead of the market."`
        : effectiveType === "Driver"
        ? `Your notes mention financial considerations.${ctx} Satisfy ${stakeholderName}'s Achievement and Power drives: present a rigorous ROI analysis with conservative and optimistic scenarios, plus competitive cost comparisons showing market positioning advantage.`
        : effectiveType === "Integrator"
        ? `Your notes mention financial considerations.${ctx} Connect the budget to ${stakeholderName}'s Affiliation drive: show how the investment benefits team development, reduces strain on people, and enables more collaborative ways of working.`
        : `Your notes mention financial considerations.${ctx} Address ${stakeholderName}'s Achievement drive: provide detailed total cost of ownership comparison, including hidden costs of inaction and systematic risk-adjusted returns.`,
    });
    insights.push({
      framework: "Prospect Theory · Framing",
      icon: "frame",
      recommendation: `For the financial concerns in your notes: people feel losses ~2x more strongly than equivalent gains (Prospect Theory). ${quadrant === "careful" ? `For ${stakeholderName}, emphasize what they lose by NOT investing: "The cost of inaction is [specific consequences]." Loss aversion is your strongest lever here.` : `For ${stakeholderName}, balance gain framing with protection: "This investment delivers [gains] while protecting against [risks]." Their existing alignment means gains resonate well.`}`,
    });
  }

  if (notes.hasCompetition) {
    const excerpt = findNoteExcerpt(raw, /compet|rival|alternative|vendor|benchmark|compare|market\s+share|threat/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "Cialdini · Scarcity & Social Proof",
      icon: "shield",
      recommendation: effectiveType === "Driver"
        ? `Your notes mention competitive dynamics.${ctx} Leverage Scarcity with ${stakeholderName}: "Your direct competitor is evaluating this same approach. Moving first secures exclusive positioning and measurable first-mover advantage." Drivers respond strongly to competitive positioning.`
        : effectiveType === "Pioneer"
        ? `Your notes mention competitive dynamics.${ctx} Frame this as innovation leadership for ${stakeholderName}: "This puts you at the forefront before others catch up. Being first defines the narrative." Pioneers want to lead, not follow.`
        : effectiveType === "Guardian"
        ? `Your notes mention competitive dynamics.${ctx} Use Social Proof: provide ${stakeholderName} a detailed comparison matrix with risk profiles for each option. Guardians make competitive decisions through systematic evaluation of every alternative.`
        : `Your notes mention competitive dynamics.${ctx} Differentiate through relationship quality: "Others offer similar capabilities, but our collaborative track record and team alignment make us uniquely positioned to deliver." Integrators value partnership over specs.`,
    });
  }

  if (notes.hasMeeting) {
    const excerpt = findNoteExcerpt(raw, /meeting|call|presentation|demo|pitch|review|one-on-one|1:1|sync|workshop|session/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "Kahneman · System Thinking",
      icon: "brain",
      recommendation: effectiveType === "Pioneer"
        ? `Your notes mention an upcoming interaction.${ctx} Prep strategy: Keep agendas flexible. Start with your most exciting insight to activate ${stakeholderName}'s fast-thinking System 1. Save detailed analysis for follow-up materials they can review at their own pace.`
        : effectiveType === "Driver"
        ? `Your notes mention an upcoming interaction.${ctx} Prep strategy: Send a tight 3-point agenda 24 hours ahead. Lead with your bottom-line recommendation, support with 2-3 key data points. Respect ${stakeholderName}'s time by ending on schedule.`
        : effectiveType === "Integrator"
        ? `Your notes mention an upcoming interaction.${ctx} Prep strategy: Allow 5-10 minutes for personal connection at the start. Frame every agenda item around team impact. End by asking ${stakeholderName}: "Who else should we include in the next conversation?"`
        : `Your notes mention an upcoming interaction.${ctx} Prep strategy: Send all materials 48+ hours ahead with an agenda, background data, and expected decision points. Follow up with written minutes — ${stakeholderName} values documented agreements.`,
    });
    insights.push({
      framework: "Network Position · Strategy",
      icon: "network",
      recommendation: `Based on the interaction mentioned in your notes: After meeting ${stakeholderName}, send a concise summary within 24 hours listing agreed actions, your committed next steps, and a proposed date for the next interaction. ${engagement === 1 ? "This follow-through is critical for building trust at this early stage of the relationship." : engagement === 2 ? "Consistent follow-through reinforces the developing relationship." : "This maintains the high trust you've already established."}`,
    });
  }

  if (notes.hasTeam) {
    const excerpt = findNoteExcerpt(raw, /team|group|department|division|colleagues|staff|reports\s+to|manages|direct\s+reports|headcount/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "Network Position · Social Mapping",
      icon: "network",
      recommendation: `Your notes reference team or group dynamics.${ctx} ${effectiveType === "Integrator" ? `As an Integrator, ${stakeholderName} will consult their team before any major decision. Offer to present directly to their group to address collective concerns — this shows respect for their collaborative approach.` : effectiveType === "Driver" ? `Map ${stakeholderName}'s team hierarchy and decision-making authority. Avoid bypassing their chain of command, which Drivers view as a power challenge. Work through proper channels.` : effectiveType === "Pioneer" ? `Engage ${stakeholderName}'s team through creative brainstorming sessions. Pioneers appreciate when you help energize and inspire their people with fresh thinking.` : `Provide structured materials that ${stakeholderName} can share with their team for systematic review. Guardians value information that cascades clearly through organized channels.`}`,
    });
  }

  if (notes.hasRisk) {
    const excerpt = findNoteExcerpt(raw, /risk|concern|worry|fear|doubt|uncertain|cautious|liability|compliance|regulat|security/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "Prospect Theory · Loss Aversion",
      icon: "frame",
      recommendation: effectiveType === "Guardian" || effectiveType === "Driver"
        ? `Your notes mention risk or concerns.${ctx} Present a risk matrix with probability and impact scores for ${stakeholderName}. Frame your proposal as risk reduction: "This approach reduces exposure while maintaining current benefits." Quantified risk analysis resonates strongly with their analytical approach.`
        : `Your notes mention risk or concerns.${ctx} Lead with opportunity rather than risk when speaking with ${stakeholderName}: "The biggest risk is missing this window. Here's how we manage the downside while capturing the upside." ${effectiveType === "Pioneer" ? "Too much risk discussion demotivates Pioneers — keep the focus on exciting possibilities." : "Frame any risks in terms of their impact on people and relationships, which resonates with Integrators."}`,
    });
    insights.push({
      framework: "Cognitive Bias · Awareness",
      icon: "lightbulb",
      recommendation: `Given the risks/concerns in your notes, watch for ${effectiveType === "Guardian" ? `Analysis Paralysis: ${stakeholderName}'s thoroughness may cause indefinite review cycles. Set clear decision criteria upfront with a specific evaluation deadline to prevent endless analysis.` : effectiveType === "Driver" ? `Overconfidence Bias: ${stakeholderName} may dismiss risks they feel they can control. Present scenarios where similar confident leaders were surprised by outcomes they underestimated.` : effectiveType === "Pioneer" ? `Optimism Bias: ${stakeholderName} may underestimate the risks while overestimating the opportunities. Gently introduce realistic scenarios alongside the exciting vision.` : `Groupthink: ${stakeholderName} may prioritize team harmony over critical evaluation of these concerns. Create safe space for independent risk assessment before group discussion.`}`,
    });
  }

  if (notes.hasGoals) {
    const excerpt = findNoteExcerpt(raw, /goal|objective|target|kpi|metric|outcome|result|success|priority|strategic/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "McClelland · Goal Alignment",
      icon: "target",
      recommendation: effectiveType === "Pioneer"
        ? `Your notes mention goals or objectives.${ctx} Connect your proposals to ${stakeholderName}'s innovation and vision goals. Show how your initiative advances their creative agenda and creates exciting new possibilities they can champion.`
        : effectiveType === "Driver"
        ? `Your notes mention goals or objectives.${ctx} Map your proposals directly to ${stakeholderName}'s KPIs and performance targets. Show measurable progress toward the specific success metrics they care about with concrete data points.`
        : effectiveType === "Integrator"
        ? `Your notes mention goals or objectives.${ctx} Link your proposals to ${stakeholderName}'s team-building and development goals. Show how your initiative strengthens collaborative relationships and people development.`
        : `Your notes mention goals or objectives.${ctx} Demonstrate how your proposals support ${stakeholderName}'s quality, reliability, and systematic improvement objectives. Use their own success criteria as the evaluation framework.`,
    });
  }

  if (notes.hasTrust) {
    const excerpt = findNoteExcerpt(raw, /trust|relationship|rapport|friend|mentor|ally|champion|supporter|credib|reliable/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "Cialdini · Liking & Reciprocity",
      icon: "shield",
      recommendation: effectiveType === "Pioneer"
        ? `Your notes touch on trust or relationship dynamics.${ctx} Strengthen trust with ${stakeholderName} by showing genuine interest in their creative vision and ideas. Champions who feel intellectually valued become powerful, loyal advocates.`
        : effectiveType === "Driver"
        ? `Your notes touch on trust or relationship dynamics.${ctx} Build trust with ${stakeholderName} through consistent, measurable follow-through on every promise. Drivers track reliability as their primary trust metric — small broken promises destroy trust faster than big wins build it.`
        : effectiveType === "Integrator"
        ? `Your notes touch on trust or relationship dynamics.${ctx} Deepen trust with ${stakeholderName} through genuine personal connection beyond business. Remember personal details, ask about things that matter to them, and invest in the relationship itself.`
        : `Your notes touch on trust or relationship dynamics.${ctx} Earn trust with ${stakeholderName} by demonstrating thoroughness and attention to detail over time. Guardians build trust through observed competence, not charisma — consistency matters more than charm.`,
    });
  }

  if (notes.hasProject) {
    const excerpt = findNoteExcerpt(raw, /project|initiative|program|launch|rollout|implementation|deliverable|migration|transformation/i);
    const ctx = excerpt ? ` You noted: "${excerpt}"` : "";
    insights.push({
      framework: "Action Planning · Engagement",
      icon: "clipboard",
      recommendation: engagement === 1
        ? `Your notes reference a specific project or initiative.${ctx} Move ${stakeholderName} from Aware to Engaged by involving them in a specific, bounded deliverable where their input adds clear value. ${effectiveType === "Pioneer" ? "Give them a creative challenge within the project." : effectiveType === "Driver" ? "Assign them a measurable objective with clear accountability." : effectiveType === "Integrator" ? "Invite them to a collaborative working session with the team." : "Ask them to review a specific document or risk assessment."}`
        : engagement === 2
        ? `Your notes reference a specific project or initiative.${ctx} Deepen ${stakeholderName}'s engagement by giving them visible ownership of a key workstream. ${effectiveType === "Pioneer" ? "Let them define the innovation direction." : effectiveType === "Driver" ? "Make them accountable for a critical deliverable." : effectiveType === "Integrator" ? "Position them as the relationship bridge between teams." : "Task them with quality assurance or methodology design."}`
        : `Your notes reference a specific project or initiative.${ctx} Maintain ${stakeholderName}'s committed involvement by sharing both successes and challenges transparently. Committed stakeholders disengage when they feel out of the loop on difficulties.`,
    });
  }

  if (insights.length === 0 && notes.raw.trim().length > 0) {
    const preview = raw.length > 100 ? raw.slice(0, 100).trim() + "..." : raw;
    insights.push({
      framework: "Contextual Analysis",
      icon: "brain",
      recommendation: `You wrote: "${preview}" — Based on this context, approach ${stakeholderName} by ${effectiveType === "Pioneer" ? "leading with vision and creative possibilities, keeping conversations dynamic and forward-looking. Pioneers respond to energy and innovation narratives." : effectiveType === "Driver" ? "being direct and results-oriented, leading with data and measurable outcomes. Drivers value efficiency and evidence." : effectiveType === "Integrator" ? "investing in personal connection first, framing everything around team benefit and collaborative value. Integrators need to feel the human dimension." : "providing structured, evidence-based information in advance, allowing time for thorough analysis. Guardians need to process before committing."}`,
    });
  }

  return insights;
}
