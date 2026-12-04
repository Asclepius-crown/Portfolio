const tech = {
  react: { name: 'React', logo: '/icons/react.svg' },
  javascript: { name: 'JavaScript', logo: '/icons/javascript.svg' },
  typescript: { name: 'TypeScript', logo: '/icons/typescript.svg' },
  node: { name: 'Node.js', logo: '/icons/nodedotjs.svg' },
  express: { name: 'Express.js', logo: '/icons/express.svg', logoId: 'express' },
  mongodb: { name: 'MongoDB', logo: '/icons/mongodb.svg' },
  tailwind: { name: 'Tailwind CSS', logo: '/icons/tailwindcss.svg' },
  recharts: { name: 'Recharts', icon: 'chart' },
  framerMotion: { name: 'Framer Motion', logo: '/icons/framer.svg', logoId: 'framer' },
  python: { name: 'Python', logo: '/icons/python.svg' },
  fastapi: { name: 'FastAPI', logo: '/icons/fastapi.svg' },
  sqlite: { name: 'SQLite', logo: '/icons/sqlite.svg', logoId: 'sqlite' },
  socketio: { name: 'Socket.io', logo: '/icons/socketdotio.svg', logoId: 'socketdotio' },
  jwt: { name: 'JWT', logo: '/icons/jsonwebtokens.svg' },
}

export const projects = [
  {
    number: '01',
    name: 'VahanScope',
    category: 'ENTERPRISE VEHICLE SALES ANALYTICS',
    description:
      'An enterprise vehicle sales analytics platform designed to transform large-scale sales data into actionable business insights through interactive dashboards and data visualizations.',
    image: {
      src: '/images/projects/vahanscope.png',
      width: 1909,
      height: 909,
      alt: 'VahanScope dashboard with sales KPIs, a regional performance chart, and vendor rankings.',
    },
    features: [
      'Sales analytics',
      'Regional performance',
      'Dealer/vendor insights',
      'Interactive dashboards',
      'Sales trends',
    ],
    stack: [
      tech.react,
      tech.javascript,
      tech.tailwind,
      tech.recharts,
      tech.framerMotion,
      tech.python,
      tech.fastapi,
      tech.sqlite,
    ],
    contribution:
      'Dashboard design, frontend development, and interactive data visualization.',
    links: [
      { label: 'Live Demo', href: 'https://vahanscope.netlify.app' },
    ],
  },
  {
    number: '02',
    name: 'QWERTY Quest',
    category: 'REAL-TIME MULTIPLAYER TYPING PLATFORM',
    description:
      'A real-time multiplayer typing platform where users compete in typing races, track performance and improve their typing speed through competitive gameplay.',
    image: {
      src: '/images/projects/qwerty-quest.png',
      width: 1445,
      height: 905,
      alt: 'QWERTY Quest typing race screen with live WPM, accuracy, time, and progress metrics.',
    },
    features: [
      'User authentication',
      'Multiplayer typing races',
      'Real-time matchmaking',
      'Player statistics',
      'Leaderboards',
    ],
    stack: [
      tech.react,
      tech.javascript,
      tech.node,
      tech.express,
      tech.mongodb,
      tech.socketio,
      tech.jwt,
    ],
    contribution:
      'Full-stack development across the React client and the Node.js / Socket.io server.',
    links: [
      { label: 'Live Demo', href: 'https://qwerty-quest-client.vercel.app/' },
      {
        label: 'GitHub · Client',
        href: 'https://github.com/Asclepius-crown/QWERTY-Quest-client',
      },
      {
        label: 'GitHub · Server',
        href: 'https://github.com/Asclepius-crown/QWERTY-Quest-server',
      },
    ],
  },
  {
    number: '03',
    name: 'Athenaeum',
    category: 'LIBRARY MANAGEMENT SYSTEM',
    description:
      'A full-stack library management system that brings catalog browsing, borrowing, reservations, and administrative workflows into one structured interface.',
    image: {
      src: '/images/projects/library-management.png',
      width: 1316,
      height: 885,
      alt: 'Athenaeum library admin dashboard with catalog metrics, genre breakdown, and user management.',
    },
    features: [
      'Book catalog & search',
      'Borrowing & reservations',
      'Admin dashboard',
      'Role-based access',
    ],
    stack: [
      tech.react,
      tech.typescript,
      tech.tailwind,
      tech.node,
      tech.express,
      tech.mongodb,
      tech.jwt,
    ],
    contribution:
      'Full-stack development across the React / TypeScript client and the Express / MongoDB API.',
    links: [
      {
        label: 'Live Demo',
        href: 'https://library-athenaeum-frontend.vercel.app/',
      },
      {
        label: 'GitHub · Frontend',
        href: 'https://github.com/Asclepius-crown/Library-athenaeum-frontend',
      },
      {
        label: 'GitHub · Backend',
        href: 'https://github.com/Asclepius-crown/Library-athenaeum-backend',
      },
    ],
  },
]
