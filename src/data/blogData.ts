interface BlogCardMeta {
  id: string;
  category: string;
  title: string;
  cardExcerpt: string;
  image: string;
  imageAlt: string;
  readTime: string;
  searchKeywords: string;
}

export const BLOG_CARDS: BlogCardMeta[] = [
  {
    id: 'carbon-accounting-software',
    category: 'Carbon Accounting',
    title: 'Carbon Accounting Software: Getting a Handle on Climate Data',
    cardExcerpt:
      'SKYROCKETING DEMAND FOR CARBON ACCOUNTING SOFTWARE — The global market value of Carbon Accounting software is on the rise. Recent research predicts that the market, with a valuation at USD $12.73 billion in 2022, will undergo consistent growth in the ensuing years.',
    image: '/blog-carbon-neutral.jpg',
    imageAlt: 'Carbon Neutral circular leaf emblem',
    readTime: '3 min read',
    searchKeywords:
      'carbon accounting software climate data skyrocketing demand market value 12.73 15.31 64.39 22.8 cagr carbon neutral industries greenhouse gas ghg value chain net zero infographic'
  },
  {
    id: 'scope-2-dilemma',
    category: 'GHG Protocol & Scope 2',
    title: 'The Scope 2 Dilemma: Grid Reality vs. Green Contracts',
    cardExcerpt:
      'Navigating Scope 2 emissions often feels like choosing between the “physical reality” of your local power grid and the “contractual reality” of your green energy purchases.',
    image: '/blog-scope-diagram.jpg',
    imageAlt: 'Scope 1, Scope 2, and Scope 3 emissions diagram',
    readTime: '2 min read',
    searchKeywords:
      'scope 2 dilemma grid reality green contracts physical contractual ghg protocol dual reporting location-based market-based renewable energy greenwashing utility bills climate strategy'
  }
];
