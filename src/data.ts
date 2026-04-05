import { CommentaryPost, Report, EducationPost, LiveCall, Member, Holding, ForumChannel, ChatMessage } from './types';

export const MOCK_CHANNELS: ForumChannel[] = [
  { id: 'general', name: 'General Discussion', description: 'Main hub for all members to discuss markets.', icon: 'MessageSquare', isPrivate: false },
  { id: 'inner-circle', name: 'Inner Circle', description: 'High-level strategy and private alpha.', icon: 'Crown', isPrivate: true },
  { id: 'crypto', name: 'Crypto & Web3', description: 'Decentralized finance and digital assets.', icon: 'Bitcoin', isPrivate: false },
  { id: 'tech', name: 'Tech Giants', description: 'Analysis of FAANG and emerging tech.', icon: 'Cpu', isPrivate: false },
];

export const MOCK_MESSAGES: ChatMessage[] = [
  { id: '1', channelId: 'general', author: 'Markus Vance', role: 'Admin', content: 'Welcome to the Verve community! Feel free to ask any questions here.', timestamp: '09:00 AM' },
  { id: '2', channelId: 'general', author: 'Sarah Miller', role: 'Paid', content: 'Excited to be here. What are we looking at for the open today?', timestamp: '09:05 AM' },
  { id: '3', channelId: 'inner-circle', author: 'Markus Vance', role: 'Admin', content: 'Just posted a new report on NVIDIA. The Blackwell architecture is a game changer.', timestamp: '10:00 AM' },
  { id: '4', channelId: 'inner-circle', author: 'Julian Devine', role: 'Admin', content: 'Agreed. The supply chain checks look incredibly strong.', timestamp: '10:15 AM' },
];

export const MOCK_COMMENTARY: CommentaryPost[] = [
  {
    id: '1',
    title: "The Fed's Pivot and What it Means for Tech Momentum",
    content: "Market volatility is expected to decrease as macro indicators stabilize. We are currently looking at a sustained rally in the semiconductor sector. Expect key support levels to hold throughout the quarter...",
    author: "Markus Vance",
    date: "Oct 24, 2023"
  },
  {
    id: '2',
    title: "Consumer Spending Resilience: A Deep Dive",
    content: "Despite inflationary pressures, high-end consumer spending remains robust. We're seeing strong performance in luxury retail and travel sectors. This suggests a bifurcated economy where premium brands continue to capture value...",
    author: "Elena Vance",
    date: "Oct 22, 2023"
  },
  {
    id: '3',
    title: "Energy Transition: Infrastructure Opportunities",
    content: "The shift towards renewable energy is creating massive demand for grid modernization. We are tracking several key players in the smart grid and battery storage space that are currently undervalued relative to their growth potential...",
    author: "Marcus Thorne",
    date: "Oct 20, 2023"
  }
];

export const MOCK_REPORTS: Report[] = [
  {
    id: '1',
    company: "The Neural Sovereign",
    sector: "Artificial Intelligence",
    date: "Oct 24, 2023",
    description: "An exhaustive exploration of decentralized AI infrastructure and the companies leading the charge in 2024.",
    content: "The intersection of blockchain and artificial intelligence represents the most significant shift in computing since the birth of the cloud. This report dissects the infrastructure layer currently being built to support verifiable, trustless machine learning.\n\nI. The Compute Arbitrage\nCurrently, AI training is gatekept by centralized hyperscalers. However, decentralized GPU networks are emerging that offer 70% lower costs by utilizing latent global compute. We analyze Akah, Render, and Nosana's market penetration.\n\nII. Model Provenance\nAs LLMs begin to generate the majority of public web content, the need for cryptographic signatures on model outputs becomes critical. ZK-ML (Zero-Knowledge Machine Learning) provides a path toward verifiable model execution without sacrificing trade secrets."
  },
  {
    id: '2',
    company: "Stripe Terminal Analysis",
    sector: "Fintech",
    date: "Oct 22, 2023",
    description: "Deep dive into physical hardware expansion and its impact on the private valuation trajectory.",
    content: "Stripe's expansion into physical point-of-sale hardware represents a strategic pivot towards omni-channel dominance. By bridging the gap between online and offline payments, Stripe is creating a unified data layer that is incredibly sticky for enterprise clients."
  },
  {
    id: '3',
    company: "Vercel: The Frontend OS",
    sector: "Cloud",
    date: "Oct 20, 2023",
    description: "How the platform-as-a-service model is cannibalizing AWS market share for enterprise startups.",
    content: "Vercel has successfully abstracted away the complexities of cloud infrastructure for frontend developers. Their 'Frontend Cloud' approach is becoming the default choice for modern web applications, significantly reducing time-to-market."
  }
];

export const MOCK_EDUCATION: EducationPost[] = [
  {
    id: '1',
    title: "Understanding Market Microstructure",
    tag: "Strategy",
    content: "Market microstructure is the study of the process and outcomes of exchanging assets under a specific set of rules. While the theory of economics often abstracts away the details of the exchange process, microstructure focuses on how specific trading mechanisms affect price formation, liquidity, and transaction costs."
  },
  {
    id: '2',
    title: "The Kelly Criterion in Modern Trading",
    tag: "Risk",
    content: "The Kelly Criterion is a mathematical formula used to determine the optimal size of a series of bets. In investing, it helps in deciding what percentage of your capital should be allocated to a specific investment based on the probability of winning and the win/loss ratio."
  },
  {
    id: '3',
    title: "Discounted Cash Flow (DCF) Modeling",
    tag: "Valuation",
    content: "A discounted cash flow (DCF) is a valuation method used to estimate the value of an investment based on its expected future cash flows. DCF analysis attempts to figure out the value of an investment today, based on projections of how much money it will generate in the future."
  }
];

export const MOCK_CALLS: LiveCall[] = [
  {
    id: '1',
    title: "Global Strategy Session",
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000).toISOString(),
    zoomLink: "https://zoom.us/j/123456789",
    isPast: false
  },
  {
    id: '2',
    title: "Mastering High-Ticket Sales Automation",
    date: "Oct 24, 2023",
    zoomLink: "#",
    isPast: true,
    replayLink: "https://vimeo.com/123456789"
  },
  {
    id: '3',
    title: "AI Workflow Integration for Modern Teams",
    date: "Oct 18, 2023",
    zoomLink: "#",
    isPast: true,
    replayLink: "https://vimeo.com/987654321"
  }
];

export const MOCK_MEMBERS: Member[] = [
  { id: '1', name: 'Julian Devine', email: 'admin@verve.com', role: 'Admin' },
  { id: '2', name: 'Sarah Miller', email: 'paid@verve.com', role: 'Paid' },
  { id: '3', name: 'Tom Kaine', email: 'free@verve.com', role: 'Free' }
];

export const MOCK_HOLDINGS: Holding[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', allocation: 42, value: 59997, return: 24.5 },
  { symbol: 'TSLA', name: 'Tesla, Inc.', sector: 'Automotive', allocation: 18, value: 25713, return: 112.8 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', sector: 'Semiconductors', allocation: 15, value: 21427, return: 82.4 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', allocation: 10, value: 14285, return: 35.2 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Discretionary', allocation: 8, value: 11428, return: 12.6 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Communication Services', allocation: 7, value: 10000, return: -5.4 }
];

export const CHART_DATA = [
  { name: 'Jan', value: 100 },
  { name: 'Feb', value: 110 },
  { name: 'Mar', value: 105 },
  { name: 'Apr', value: 120 },
  { name: 'May', value: 115 },
  { name: 'Jun', value: 130 },
  { name: 'Jul', value: 125 },
  { name: 'Aug', value: 140 },
  { name: 'Sep', value: 135 },
  { name: 'Oct', value: 150 },
  { name: 'Nov', value: 145 },
  { name: 'Dec', value: 160 },
];
