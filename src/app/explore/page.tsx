'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Search,
  Filter,
  Grid,
  List,
  ArrowUp,
  X,
  Hash,
  TrendingUp,
  Clock,
  Star,
  BookOpen,
  Users,
  Code,
  Server,
  Smartphone,
  Cloud,
  Shield,
  Cpu,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { ArticleCard } from '@/components/article-card'
import { ArticleListItem } from '@/components/article-list-item'
import { LoadingSkeleton } from '@/components/loading-skeleton'
import { EmptyState } from '@/components/empty-state'
import { foremAPI } from '@/lib/forem-api'
import type { ArticleIndex, ArticlesQuery, Tag } from '@/types/forem-api'

type ViewMode = 'grid' | 'list'
type SortOption = 'alphabetical' | 'popular' | 'newest'

interface FilterState {
  tags: string[]
  readingTime: string[]
  dateRange: string
  contentType: string[]
  author: string
}

interface TagWithCount extends Tag {
  articleCount: number
  description?: string
  category?: string
}

interface TagCategory {
  name: string
  icon: React.ComponentType<any>
  color: string
  tags: string[]
}

export default function ExplorePage() {
  const [articles, setArticles] = useState<ArticleIndex[]>([])
  const [tags, setTags] = useState<TagWithCount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [totalCount, setTotalCount] = useState(0)

  // UI State
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [sortBy, setSortBy] = useState<SortOption>('popular')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [activeTab, setActiveTab] = useState<'articles' | 'tags'>('tags')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  // Filters
  const [filters, setFilters] = useState<FilterState>({
    tags: [],
    readingTime: [],
    dateRange: '',
    contentType: [],
    author: '',
  })

  // Tag categories
  const tagCategories: TagCategory[] = [
    {
      name: 'Programming Languages',
      icon: Code,
      color: 'bg-blue-500',
      tags: [
        'javascript',
        'python',
        'java',
        'go',
        'rust',
        'typescript',
        'php',
        'ruby',
        'csharp',
        'cpp',
        'swift',
        'kotlin',
      ],
    },
    {
      name: 'Frontend Development',
      icon: BookOpen,
      color: 'bg-green-500',
      tags: [
        'react',
        'vue',
        'angular',
        'css',
        'html',
        'webdev',
        'frontend',
        'tailwindcss',
        'bootstrap',
        'sass',
      ],
    },
    {
      name: 'Backend Development',
      icon: Server,
      color: 'bg-purple-500',
      tags: [
        'nodejs',
        'django',
        'spring',
        'laravel',
        'rails',
        'express',
        'graphql',
        'rest',
        'api',
        'backend',
      ],
    },
    {
      name: 'DevOps & Cloud',
      icon: Cloud,
      color: 'bg-cyan-500',
      tags: [
        'docker',
        'kubernetes',
        'aws',
        'devops',
        'ci',
        'cd',
        'monitoring',
        'cloud',
        'terraform',
        'ansible',
      ],
    },
    {
      name: 'Mobile Development',
      icon: Smartphone,
      color: 'bg-pink-500',
      tags: [
        'reactnative',
        'flutter',
        'ios',
        'android',
        'mobile',
        'swift',
        'kotlin',
        'ionic',
        'capacitor',
      ],
    },
    {
      name: 'AI & Data Science',
      icon: Cpu,
      color: 'bg-orange-500',
      tags: [
        'ai',
        'machinelearning',
        'datascience',
        'python',
        'tensorflow',
        'pytorch',
        'pandas',
        'numpy',
        'jupyter',
      ],
    },
    {
      name: 'Security & Blockchain',
      icon: Shield,
      color: 'bg-red-500',
      tags: [
        'security',
        'blockchain',
        'cybersecurity',
        'cryptocurrency',
        'web3',
        'smartcontract',
        'ethereum',
        'solidity',
      ],
    },
  ]

  // Load view preference from localStorage
  useEffect(() => {
    const savedView = localStorage.getItem('explore-view-mode') as ViewMode
    if (savedView) {
      setViewMode(savedView)
    }
  }, [])

  // Save view preference to localStorage
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode)
    localStorage.setItem('explore-view-mode', mode)
  }

  // Handle scroll for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Fetch tags with article counts
  const fetchTags = useCallback(async () => {
    setLoading(true)
    try {
      const response = await foremAPI.getTags(1, 100)
      if (response.error) {
        setError(response.error)
        return
      }

      if (response.data) {
        // Get article counts for each tag
        const tagsWithCounts = await Promise.all(
          response.data.map(async tag => {
            try {
              const articlesResponse = await foremAPI.getArticles({
                tag: tag.name,
                per_page: 1,
              })
              const articleCount = articlesResponse.data?.length || 0
              return {
                ...tag,
                articleCount,
                description: getTagDescription(tag.name),
                category: getTagCategory(tag.name),
              }
            } catch {
              return {
                ...tag,
                articleCount: 0,
                description: getTagDescription(tag.name),
                category: getTagCategory(tag.name),
              }
            }
          })
        )
        setTags(tagsWithCounts)
      }
    } catch (err) {
      setError('Failed to fetch tags')
    } finally {
      setLoading(false)
    }
  }, [])

  // Helper function to get tag category
  const getTagCategory = (tagName: string): string => {
    for (const category of tagCategories) {
      if (category.tags.includes(tagName)) {
        return category.name
      }
    }
    return 'Other'
  }

  // Helper function to get tag descriptions
  const getTagDescription = (tagName: string): string => {
    const descriptions: Record<string, string> = {
      javascript: 'Dynamic programming language for web development',
      react: 'Popular JavaScript library for building user interfaces',
      python:
        'Versatile programming language for data science and web development',
      webdev: 'General web development topics and best practices',
      css: 'Cascading Style Sheets for web styling',
      html: 'HyperText Markup Language for web structure',
      nodejs: 'JavaScript runtime for server-side development',
      typescript: 'Typed superset of JavaScript',
      vue: 'Progressive JavaScript framework',
      angular: 'Platform for building web applications',
      php: 'Server-side scripting language',
      ruby: 'Dynamic, open-source programming language',
      java: 'Object-oriented programming language',
      go: 'Compiled programming language by Google',
      rust: 'Systems programming language focused on safety',
      docker: 'Containerization platform',
      kubernetes: 'Container orchestration system',
      aws: 'Amazon Web Services cloud platform',
      git: 'Distributed version control system',
      api: 'Application Programming Interfaces',
      database: 'Data storage and management systems',
      testing: 'Software testing methodologies and tools',
      security: 'Information security and best practices',
      ai: 'Artificial Intelligence and Machine Learning',
      blockchain: 'Distributed ledger technology',
      mobile: 'Mobile application development',
      devops: 'Development and operations practices',
      career: 'Career development and advice',
      tutorial: 'Educational content and guides',
      news: 'Latest developments in tech',
      opensource: 'Open source software and communities',
      productivity: 'Tools and techniques for better work',
      design: 'User interface and user experience design',
      performance: 'Application performance optimization',
      accessibility: 'Making web accessible to all users',
      beginners: 'Content for new developers',
      architecture: 'System design and architecture patterns',
      cloud: 'Cloud computing and services',
      frontend: 'Client-side web development',
      backend: 'Server-side development and APIs',
      fullstack: 'Full-stack development',
      ios: 'iOS application development',
      android: 'Android application development',
      flutter: 'UI toolkit for building natively compiled applications',
      reactnative: 'Framework for building native apps with React',
      graphql: 'Query language for APIs',
      rest: 'Representational State Transfer APIs',
      microservices: 'Microservice architecture',
      serverless: 'Serverless computing',
      machinelearning: 'Machine learning algorithms and applications',
      datascience: 'Data analysis and science',
      cybersecurity: 'Digital security and protection',
      iot: 'Internet of Things',
      gaming: 'Game development',
      vr: 'Virtual reality development',
      ar: 'Augmented reality development',
      fintech: 'Financial technology',
      healthcare: 'Healthcare technology',
      education: 'Educational technology',
      ecommerce: 'E-commerce development',
      cms: 'Content Management Systems',
      wordpress: 'WordPress development',
      django: 'Python web framework',
      flask: 'Lightweight Python web framework',
      spring: 'Java application framework',
      laravel: 'PHP web framework',
      rails: 'Ruby web framework',
      express: 'Fast, unopinionated Node.js web framework',
      nextjs: 'React framework for production',
      nuxtjs: 'Vue.js framework',
      svelte: 'Cybernetically enhanced web apps',
      deno: 'Secure runtime for JavaScript and TypeScript',
      bun: 'Fast JavaScript runtime',
      tailwindcss: 'Utility-first CSS framework',
      bootstrap: 'Popular CSS framework',
      sass: 'CSS preprocessor',
      webpack: 'Static module bundler',
      vite: 'Next generation frontend tooling',
      eslint: 'JavaScript linting utility',
      prettier: 'Code formatter',
      jest: 'JavaScript testing framework',
      cypress: 'End-to-end testing framework',
      playwright: 'Browser automation framework',
      mongodb: 'NoSQL document database',
      postgresql: 'Advanced open source relational database',
      mysql: 'Popular open source database',
      redis: 'In-memory data structure store',
      elasticsearch: 'Distributed search and analytics engine',
      firebase: 'Platform for mobile and web application development',
      supabase: 'Open source Firebase alternative',
      vercel: 'Platform for frontend frameworks',
      netlify: 'Web hosting and serverless backend services',
      heroku: 'Cloud platform for applications',
      digitalocean: 'Cloud infrastructure provider',
      linode: 'Cloud hosting provider',
      github: 'Development platform for version control',
      gitlab: 'DevOps platform',
      bitbucket: 'Git repository management solution',
      vscode: 'Code editor by Microsoft',
      vim: 'Highly configurable text editor',
      emacs: 'Extensible text editor',
      intellij: 'IDE for Java and other languages',
      pycharm: 'Python IDE',
      webstorm: 'JavaScript IDE',
      sublime: 'Sophisticated text editor',
      atom: 'Hackable text editor',
      figma: 'Collaborative interface design tool',
      sketch: 'Digital design toolkit',
      adobe: 'Creative software suite',
      notion: 'All-in-one workspace',
      slack: 'Business communication platform',
      discord: 'Voice and text chat platform',
      trello: 'Collaboration tool',
      jira: 'Issue tracking and project management',
      confluence: 'Collaboration tool for teams',
      zoom: 'Video conferencing platform',
      microsoft: 'Microsoft technologies',
      google: 'Google technologies',
      apple: 'Apple technologies',
      linux: 'Open source operating system',
      windows: 'Microsoft Windows',
      macos: 'Apple macOS',
      ubuntu: 'Popular Linux distribution',
      bash: 'Unix shell and command language',
      powershell: 'Task automation framework',
      regex: 'Regular expressions',
      algorithms: 'Algorithm design and analysis',
      datastructures: 'Data structures',
      oop: 'Object-oriented programming',
      functional: 'Functional programming',
      tdd: 'Test-driven development',
      agile: 'Agile software development',
      scrum: 'Framework for agile development',
      kanban: 'Visual workflow management method',
      ci: 'Continuous integration',
      cd: 'Continuous deployment',
      monitoring: 'Application monitoring',
      logging: 'Application logging',
      debugging: 'Debugging techniques',
      refactoring: 'Code refactoring',
      codequality: 'Code quality practices',
      bestpractices: 'Development best practices',
      patterns: 'Design patterns',
      solid: 'SOLID principles',
      clean: 'Clean code principles',
      dry: "Don't Repeat Yourself",
      kiss: 'Keep It Simple, Stupid',
      yagni: "You Aren't Gonna Need It",
      boyscout: 'Boy Scout Rule',
      pairprogramming: 'Pair programming',
      mobprogramming: 'Mob programming',
      remote: 'Remote work',
      freelance: 'Freelance development',
      startup: 'Startup culture',
      entrepreneurship: 'Entrepreneurship',
      leadership: 'Technical leadership',
      mentoring: 'Mentoring and coaching',
      community: 'Developer communities',
      conferences: 'Tech conferences',
      meetups: 'Local tech meetups',
      hackathons: 'Coding competitions',
      coding: 'General coding topics',
      programming: 'Programming concepts',
      software: 'Software development',
      technology: 'Technology trends',
      innovation: 'Technological innovation',
      future: 'Future of technology',
      ethics: 'Technology ethics',
      diversity: 'Diversity in tech',
      inclusion: 'Inclusive practices',
      mentalhealth: 'Mental health in tech',
      burnout: 'Preventing burnout',
      worklifebalance: 'Work-life balance',
      learning: 'Continuous learning',
      selfimprovement: 'Personal development',
      motivation: 'Developer motivation',
      inspiration: 'Inspirational content',
      success: 'Success stories',
      failure: 'Learning from failure',
      challenges: 'Coding challenges',
      puzzles: 'Programming puzzles',
      interviews: 'Technical interviews',
      resume: 'Resume building',
      portfolio: 'Developer portfolios',
      networking: 'Professional networking',
      linkedin: 'Professional networking platform',
      twitter: 'Social media for developers',
      reddit: 'Community discussions',
      stackoverflow: 'Q&A platform',
      devto: 'Developer community',
      medium: 'Publishing platform',
      youtube: 'Video content platform',
      twitch: 'Live streaming platform',
      podcast: 'Developer podcasts',
      books: 'Programming books',
      courses: 'Online courses',
      tutorials: 'Learning resources',
      documentation: 'Technical documentation',
      blogs: 'Developer blogs',
      newsletters: 'Tech newsletters',
      magazines: 'Tech magazines',
      research: 'Academic research',
      papers: 'Research papers',
      standards: 'Technical standards',
      specifications: 'Technical specifications',
      rfc: 'Request for Comments',
      w3c: 'World Wide Web Consortium',
      ecma: 'European Computer Manufacturers Association',
      ietf: 'Internet Engineering Task Force',
      iso: 'International Organization for Standardization',
      unicode: 'Character encoding standard',
      http: 'Hypertext Transfer Protocol',
      https: 'Secure HTTP',
      tcp: 'Transmission Control Protocol',
      udp: 'User Datagram Protocol',
      ip: 'Internet Protocol',
      dns: 'Domain Name System',
      ssl: 'Secure Sockets Layer',
      tls: 'Transport Layer Security',
      oauth: 'Open Authorization',
      jwt: 'JSON Web Tokens',
      cors: 'Cross-Origin Resource Sharing',
      websockets: 'WebSocket protocol',
      pwa: 'Progressive Web Apps',
      spa: 'Single Page Applications',
      mpa: 'Multi Page Applications',
      ssr: 'Server-Side Rendering',
      csr: 'Client-Side Rendering',
      hydration: 'React hydration',
      isomorphic: 'Isomorphic JavaScript',
      universal: 'Universal JavaScript',
      jamstack: 'JavaScript, APIs, and Markup',
      edge: 'Edge computing',
      cdn: 'Content Delivery Network',
      caching: 'Caching strategies',
      optimization: 'Performance optimization',
      seo: 'Search Engine Optimization',
      analytics: 'Web analytics',
      tracking: 'User tracking',
      privacy: 'Data privacy',
      gdpr: 'General Data Protection Regulation',
      ccpa: 'California Consumer Privacy Act',
      cookies: 'HTTP cookies',
      localstorage: 'Local storage',
      sessionstorage: 'Session storage',
      indexeddb: 'Indexed database',
      webassembly: 'Binary instruction format',
      wasm: 'WebAssembly',
      webgl: 'Web Graphics Library',
      canvas: 'HTML5 Canvas',
      svg: 'Scalable Vector Graphics',
      animation: 'Web animations',
      transitions: 'CSS transitions',
      transforms: 'CSS transforms',
      flexbox: 'CSS Flexible Box Layout',
      grid: 'CSS Grid Layout',
      responsive: 'Responsive design',
      mobilefirst: 'Mobile-first design',
      breakpoint: 'CSS breakpoints',
      mediaqueries: 'CSS media queries',
      viewport: 'Viewport meta tag',
      retina: 'High-resolution displays',
      touch: 'Touch interfaces',
      gesture: 'Touch gestures',
      haptic: 'Haptic feedback',
      voice: 'Voice interfaces',
      speech: 'Speech recognition',
      nlp: 'Natural Language Processing',
      chatbot: 'Conversational AI',
      automation: 'Process automation',
      scripting: 'Automation scripts',
      cli: 'Command Line Interface',
      terminal: 'Terminal applications',
      shell: 'Shell scripting',
      makefile: 'Build automation',
      grunt: 'JavaScript task runner',
      gulp: 'Streaming build system',
      npm: 'Node Package Manager',
      yarn: 'Package manager',
      pnpm: 'Fast package manager',
      npx: 'Package runner',
      packagejson: 'Package configuration',
      lockfile: 'Dependency lock files',
      semantic: 'Semantic versioning',
      changelog: 'Change logs',
      release: 'Software releases',
      deployment: 'Application deployment',
      rollback: 'Deployment rollback',
      staging: 'Staging environments',
      production: 'Production environments',
      environment: 'Environment management',
      configuration: 'Application configuration',
      secrets: 'Secret management',
      encryption: 'Data encryption',
      authentication: 'User authentication',
      authorization: 'Access control',
      session: 'User sessions',
      cookie: 'Session cookies',
      token: 'Authentication tokens',
      passport: 'Authentication middleware',
      bcrypt: 'Password hashing',
      argon2: 'Password hashing algorithm',
      rate: 'Rate limiting',
      throttle: 'Request throttling',
      firewall: 'Network security',
      vpn: 'Virtual Private Network',
      ssh: 'Secure Shell',
      letsencrypt: 'Free SSL certificates',
      certbot: 'SSL certificate manager',
      nginx: 'Web server',
      apache: 'Web server',
      iis: 'Internet Information Services',
      tomcat: 'Java application server',
      pm2: 'Process manager',
      supervisor: 'Process control system',
      systemd: 'System and service manager',
      compose: 'Docker Compose',
      swarm: 'Docker Swarm',
      helm: 'Kubernetes package manager',
      istio: 'Service mesh',
      envoy: 'Edge and service proxy',
      traefik: 'Modern HTTP reverse proxy',
      haproxy: 'High availability load balancer',
      varnish: 'HTTP accelerator',
      squid: 'Caching proxy server',
      memcached: 'Distributed memory object caching',
      rabbitmq: 'Message broker',
      kafka: 'Distributed streaming platform',
      nats: 'Cloud native messaging',
      zeromq: 'High-performance messaging',
      grpc: 'RPC framework',
      protobuf: 'Protocol buffers',
      avro: 'Data serialization',
      json: 'JavaScript Object Notation',
      xml: 'Extensible Markup Language',
      yaml: "YAML Ain't Markup Language",
      toml: "Tom's Obvious Minimal Language",
      ini: 'Configuration file format',
      csv: 'Comma-separated values',
      parquet: 'Columnar storage format',
      orc: 'Optimized Row Columnar',
      delta: 'Delta Lake',
      iceberg: 'Apache Iceberg',
      hudi: 'Hadoop Upserts Deletes and Incrementals',
      presto: 'Distributed SQL query engine',
      trino: 'Distributed SQL query engine',
      spark: 'Unified analytics engine',
      hadoop: 'Distributed storage and processing',
      flink: 'Stream processing framework',
      storm: 'Distributed computation',
      beam: 'Unified model for batch and streaming',
      airflow: 'Workflow orchestration',
      prefect: 'Workflow orchestration',
      dagster: 'Data orchestration',
      dbt: 'Data transformation',
      great: 'Data quality',
      soda: 'Data quality monitoring',
      monte: 'Data lineage',
      amundsen: 'Data discovery',
      datahub: 'Metadata platform',
      atlas: 'Data governance',
      sentry: 'Error tracking',
      rollbar: 'Error tracking',
      bugsnag: 'Error tracking',
      honeycomb: 'Observability platform',
      datadog: 'Monitoring platform',
      newrelic: 'Application monitoring',
      prometheus: 'Monitoring system',
      grafana: 'Analytics platform',
      kibana: 'Data visualization',
      tableau: 'Business intelligence',
      powerbi: 'Business analytics',
      looker: 'Business intelligence',
      metabase: 'Business intelligence',
      superset: 'Data exploration',
      redash: 'Data visualization',
      plotly: 'Data visualization',
      d3: 'Data visualization library',
      chartjs: 'Simple charts',
      highcharts: 'Interactive charts',
      echarts: 'Interactive charts',
      recharts: 'React charts',
      victory: 'React charts',
      nivo: 'React charts',
      visx: 'Low-level visualization',
      threejs: '3D graphics',
      babylonjs: '3D engine',
      aframe: 'WebVR framework',
      webxr: 'WebXR Device API',
      opencv: 'Computer vision',
      tensorflow: 'Machine learning framework',
      pytorch: 'Machine learning framework',
      keras: 'Deep learning API',
      scikitlearn: 'Machine learning library',
      pandas: 'Data analysis library',
      numpy: 'Scientific computing',
      matplotlib: 'Plotting library',
      seaborn: 'Statistical visualization',
      jupyter: 'Interactive computing',
      colab: 'Google Colab',
      kaggle: 'Data science platform',
      huggingface: 'NLP models',
      spacy: 'NLP library',
      nltk: 'Natural Language Toolkit',
      gensim: 'Topic modeling',
      transformers: 'NLP transformers',
      bert: 'Bidirectional Encoder Representations',
      gpt: 'Generative Pre-trained Transformer',
      llama: 'Large Language Model',
      stable: 'Stable Diffusion',
      diffusion: 'Diffusion models',
      gan: 'Generative Adversarial Networks',
      vae: 'Variational Autoencoders',
      rnn: 'Recurrent Neural Networks',
      lstm: 'Long Short-Term Memory',
      cnn: 'Convolutional Neural Networks',
      attention: 'Attention mechanism',
      transfer: 'Transfer learning',
      reinforcement: 'Reinforcement learning',
      supervised: 'Supervised learning',
      unsupervised: 'Unsupervised learning',
      clustering: 'Clustering algorithms',
      classification: 'Classification algorithms',
      regression: 'Regression algorithms',
      anomaly: 'Anomaly detection',
      recommendation: 'Recommendation systems',
      cv: 'Computer Vision',
      robotics: 'Robotics',
      drones: 'Drone technology',
      sensors: 'Sensor technology',
      arduino: 'Microcontroller platform',
      raspberrypi: 'Single-board computer',
      esp32: 'Microcontroller',
      particle: 'IoT platform',
      adafruit: 'Maker electronics',
      sparkfun: 'Maker electronics',
      pololu: 'Robotics electronics',
      lego: 'LEGO Mindstorms',
      vex: 'VEX Robotics',
      first: 'FIRST Robotics',
      ros: 'Robot Operating System',
      gazebo: 'Robot simulation',
      unity: 'Game engine',
      unreal: 'Game engine',
      godot: 'Game engine',
      gamemaker: 'Game development',
      construct: 'Visual game development',
      pygame: 'Python game library',
      phaser: 'HTML5 game framework',
      pixi: '2D webGL renderer',
      cocos2d: 'Game engine',
      corona: 'Cross-platform development',
      xamarin: 'Cross-platform mobile',
      ionic: 'Hybrid mobile apps',
      cordova: 'Mobile development framework',
      capacitor: 'Cross-platform native runtime',
      nativescript: 'Native mobile apps',
      expo: 'Platform for React Native',
      metro: 'JavaScript bundler',
      fastlane: 'Mobile deployment',
      appcenter: 'Mobile DevOps',
      testflight: 'iOS beta testing',
      googleplay: 'Android app distribution',
      appstore: 'iOS app distribution',
      apk: 'Android application package',
      ipa: 'iOS app archive',
      provisioning: 'iOS code signing',
      keystore: 'Android signing',
      adb: 'Android Debug Bridge',
      xcode: 'iOS development',
      androidstudio: 'Android development',
      dart: 'Programming language',
      kotlin: 'Programming language',
      swift: 'Programming language',
      objectivec: 'Programming language',
      csharp: 'Programming language',
      c: 'Programming language',
      cpp: 'Programming language',
      scala: 'Programming language',
      clojure: 'Programming language',
      haskell: 'Programming language',
      elixir: 'Programming language',
      erlang: 'Programming language',
      lua: 'Programming language',
      perl: 'Programming language',
      r: 'Programming language',
      matlab: 'Programming language',
      julia: 'Programming language',
      sql: 'Database language',
      nosql: 'Non-relational databases',
      cypher: 'Graph query language',
      sparql: 'RDF query language',
      xpath: 'XML path language',
      xquery: 'XML query language',
      scss: 'CSS preprocessor',
      less: 'CSS preprocessor',
      stylus: 'CSS preprocessor',
      postcss: 'CSS post-processor',
      tailwind: 'CSS framework',
      foundation: 'CSS framework',
      bulma: 'CSS framework',
      materialize: 'CSS framework',
      uikit: 'CSS framework',
      spectre: 'CSS framework',
      milligram: 'CSS framework',
      skeleton: 'CSS framework',
      pure: 'CSS framework',
      tachyons: 'CSS framework',
      basscss: 'CSS framework',
      picnic: 'CSS framework',
      chota: 'CSS framework',
      min: 'CSS framework',
      shoelace: 'CSS framework',
      fast: 'CSS framework',
      pattern: 'CSS framework',
      concise: 'CSS framework',
      tacit: 'CSS framework',
      wing: 'CSS framework',
      cirrus: 'CSS framework',
      turret: 'CSS framework',
      hiq: 'CSS framework',
      axon: 'CSS framework',
      astronaut: 'CSS framework',
      pandoc: 'Document converter',
      markdown: 'Markup language',
      latex: 'Document preparation',
      asciidoc: 'Text document format',
      restructuredtext: 'Text document format',
      textile: 'Textile markup',
      bbcode: 'Bulletin board code',
      wiki: 'Wiki markup',
      mediawiki: 'MediaWiki markup',
      creole: 'Wiki markup',
      tiddlywiki: 'Personal wiki',
      dokuwiki: 'Wiki software',
      asana: 'Work management',
      monday: 'Work management',
      clickup: 'Project management',
      basecamp: 'Project management',
      teamwork: 'Project management',
      wrike: 'Project management',
      smartsheet: 'Collaboration software',
      airtable: 'Spreadsheet-database hybrid',
      evernote: 'Note taking',
      onenote: 'Note taking',
      roam: 'Note taking',
      obsidian: 'Knowledge management',
      logseq: 'Knowledge management',
      zettlr: 'Markdown editor',
      typora: 'Markdown editor',
      marktext: 'Markdown editor',
      ghostwriter: 'Markdown editor',
      remarkable: 'Markdown editor',
      bear: 'Note taking',
      craft: 'Document editor',
      coda: 'Document editor',
      amazon: 'Amazon services',
      facebook: 'Facebook services',
      instagram: 'Instagram services',
      tiktok: 'TikTok services',
      snapchat: 'Snapchat services',
      pinterest: 'Pinterest services',
      teams: 'Microsoft Teams',
      meet: 'Google Meet',
      hangouts: 'Google Hangouts',
      skype: 'Skype',
      webex: 'Webex',
      gotomeeting: 'GoToMeeting',
      bluejeans: 'BlueJeans',
      ringcentral: 'RingCentral',
      twilio: 'Communications API',
      sendgrid: 'Email delivery',
      mailgun: 'Email service',
      postmark: 'Email delivery',
      mandrill: 'Email service',
      sparkpost: 'Email delivery',
      ses: 'Amazon SES',
      mailchimp: 'Email marketing',
      campaign: 'Email marketing',
      klaviyo: 'Email marketing',
      drip: 'Email marketing',
      convertkit: 'Email marketing',
      substack: 'Newsletter platform',
      ghost: 'CMS platform',
      drupal: 'CMS platform',
      joomla: 'CMS platform',
      squarespace: 'Website builder',
      wix: 'Website builder',
      weebly: 'Website builder',
      shopify: 'E-commerce platform',
      woocommerce: 'E-commerce plugin',
      magento: 'E-commerce platform',
      bigcommerce: 'E-commerce platform',
      opencart: 'E-commerce platform',
      prestashop: 'E-commerce platform',
      thirtybees: 'E-commerce platform',
      sylius: 'E-commerce platform',
      spree: 'E-commerce platform',
      solidus: 'E-commerce platform',
      reaction: 'E-commerce platform',
      medusa: 'E-commerce platform',
      saleor: 'E-commerce platform',
      commercejs: 'E-commerce API',
      snipcart: 'E-commerce solution',
      stripe: 'Payment processing',
      paypal: 'Payment processing',
      braintree: 'Payment processing',
      square: 'Payment processing',
      adyen: 'Payment processing',
      checkout: 'Payment processing',
      mollie: 'Payment processing',
      klarna: 'Payment solution',
      afterpay: 'Payment solution',
      affirm: 'Payment solution',
      laybuy: 'Payment solution',
      zip: 'Payment solution',
      humm: 'Payment solution',
      atome: 'Payment solution',
      grabpay: 'Payment solution',
      paynow: 'Payment solution',
      promptpay: 'Payment solution',
      zalo: 'Payment solution',
      momo: 'Payment solution',
      viettel: 'Payment solution',
      zalopay: 'Payment solution',
      wechat: 'Payment solution',
      alipay: 'Payment solution',
      unionpay: 'Payment solution',
      applepay: 'Apple Pay',
      googlepay: 'Google Pay',
      samsungpay: 'Samsung Pay',
      bitcoin: 'Cryptocurrency',
      ethereum: 'Cryptocurrency',
      litecoin: 'Cryptocurrency',
      dogecoin: 'Cryptocurrency',
      cardano: 'Cryptocurrency',
      polkadot: 'Cryptocurrency',
      chainlink: 'Cryptocurrency',
      solana: 'Cryptocurrency',
      avalanche: 'Cryptocurrency',
      polygon: 'Cryptocurrency',
      binance: 'Cryptocurrency',
      tron: 'Cryptocurrency',
      eos: 'Cryptocurrency',
      neo: 'Cryptocurrency',
      cosmos: 'Cryptocurrency',
      terra: 'Cryptocurrency',
      algorand: 'Cryptocurrency',
      stellar: 'Cryptocurrency',
      xrp: 'Cryptocurrency',
      monero: 'Cryptocurrency',
      zcash: 'Cryptocurrency',
      dash: 'Cryptocurrency',
      decred: 'Cryptocurrency',
      zcoin: 'Cryptocurrency',
      pivx: 'Cryptocurrency',
      navcoin: 'Cryptocurrency',
      particl: 'Cryptocurrency',
      firo: 'Cryptocurrency',
      vertcoin: 'Cryptocurrency',
      ravencoin: 'Cryptocurrency',
      grin: 'Cryptocurrency',
      mimblewimble: 'Privacy coin protocol',
      confidential: 'Confidential transactions',
      ringct: 'Ring confidential transactions',
      zeroknowledge: 'Zero-knowledge proofs',
      bulletproofs: 'Bulletproofs',
      mimblewimblecoin: 'MimbleWimble Coin',
      grincash: 'Grin Cash',
      epic: 'Epic Cash',
      tari: 'Tari protocol',
      moneroocean: 'Monero mining pool',
      nanopool: 'Mining pool',
      ethermine: 'Ethereum mining pool',
      f2pool: 'Mining pool',
      poolin: 'Mining pool',
      antpool: 'Mining pool',
      viabtc: 'Mining pool',
      btccom: 'Mining pool',
      slushpool: 'Mining pool',
      ckpool: 'Mining pool',
      kanopool: 'Mining pool',
      suprnova: 'Mining pool',
      zpool: 'Mining pool',
      ahashpool: 'Mining pool',
      hashrefinery: 'Mining pool',
      miningpoolhub: 'Mining pool',
      nicehash: 'Hashing marketplace',
      miningrigrentals: 'Mining rig rentals',
      genesis: 'Mining hosting',
      iqmining: 'Cloud mining',
      hashflare: 'Cloud mining',
      hashnest: 'Cloud mining',
      bitfury: 'Mining hardware',
      bitmain: 'Mining hardware',
      innosilicon: 'Mining hardware',
      pangolin: 'Mining hardware',
      halong: 'Mining hardware',
      ebang: 'Mining hardware',
      whatsminer: 'Mining hardware',
      antminer: 'Mining hardware',
      dragonmint: 'Mining hardware',
      avalon: 'Mining hardware',
      moonlander: 'Mining hardware',
      gridseed: 'Mining hardware',
      zeon: 'Mining hardware',
      blackminer: 'Mining hardware',
      futurebit: 'Mining hardware',
      spondoolies: 'Mining hardware',
      dayun: 'Mining hardware',
      strongu: 'Mining hardware',
      obelisk: 'Mining hardware',
      fusion: 'Mining hardware',
      goldshell: 'Mining hardware',
      iker: 'Mining hardware',
      multminer: 'Mining hardware',
      baikal: 'Mining hardware',
      ttminer: 'Mining software',
      lolminer: 'Mining software',
      nbminer: 'Mining software',
      trex: 'Mining software',
      phoenix: 'Mining software',
      gminer: 'Mining software',
      rigel: 'Mining software',
      bzminer: 'Mining software',
      nanominer: 'Mining software',
      xmrig: 'Mining software',
      cpuminer: 'CPU mining software',
      ccminer: 'CUDA mining software',
      ethminer: 'Ethereum mining software',
      claymore: 'Dual mining software',
      optiminer: 'Mining software',
      sgminer: 'Mining software',
      bfminer: 'Mining software',
      cgminer: 'Mining software',
      bfgminer: 'Mining software',
      minerd: 'Mining software',
      cpumineropt: 'Optimized CPU miner',
      randomx: 'Proof-of-work algorithm',
      ethash: 'Ethereum proof-of-work',
      kawpow: 'Proof-of-work algorithm',
      progpow: 'Programmatic proof-of-work',
      tensority: 'Proof-of-work algorithm',
      cuckaroo: 'Proof-of-work algorithm',
      cuckatoo: 'Proof-of-work algorithm',
      cuckoo: 'Proof-of-work algorithm',
      equihash: 'Memory-hard proof-of-work',
      x11: 'Proof-of-work algorithm',
      x16r: 'Proof-of-work algorithm',
      x16rv2: 'Proof-of-work algorithm',
      x17: 'Proof-of-work algorithm',
      x21s: 'Proof-of-work algorithm',
      x22i: 'Proof-of-work algorithm',
      quark: 'Proof-of-work algorithm',
      qubit: 'Proof-of-work algorithm',
      scrypt: 'Proof-of-work algorithm',
      scryptn: 'Proof-of-work algorithm',
      lyra2: 'Proof-of-work algorithm',
      lyra2v2: 'Proof-of-work algorithm',
      lyra2v3: 'Proof-of-work algorithm',
      lyra2z: 'Proof-of-work algorithm',
      yescrypt: 'Proof-of-work algorithm',
      yescryptr16: 'Proof-of-work algorithm',
      yescryptr24: 'Proof-of-work algorithm',
      yescryptr32: 'Proof-of-work algorithm',
      yescryptr8: 'Proof-of-work algorithm',
      sha256: 'SHA-256 hash function',
      sha256d: 'Double SHA-256',
      sha3: 'SHA-3 hash function',
      keccak: 'Keccak hash function',
      blake2: 'Blake2 hash function',
      blake2b: 'Blake2b hash function',
      blake2s: 'Blake2s hash function',
      skein: 'Skein hash function',
      groestl: 'Grøstl hash function',
      jh: 'JH hash function',
      cubehash: 'CubeHash hash function',
      echo: 'Echo hash function',
      luffa: 'Luffa hash function',
      shavite: 'Shavite hash function',
      simd: 'SIMD hash function',
      hamsi: 'Hamsi hash function',
      fugue: 'Fugue hash function',
      shabal: 'Shabal hash function',
      whirlpool: 'Whirlpool hash function',
      tiger: 'Tiger hash function',
      ripemd: 'RIPEMD hash function',
      gost: 'GOST hash function',
      streebog: 'Streebog hash function',
      sm3: 'SM3 hash function',
      haval: 'HAVAL hash function',
      md5: 'MD5 hash function',
      cryptocurrency: 'Digital currency',
      wallet: 'Cryptocurrency wallet',
      exchange: 'Cryptocurrency exchange',
      trading: 'Cryptocurrency trading',
      defi: 'Decentralized Finance',
      dex: 'Decentralized Exchange',
      dao: 'Decentralized Autonomous Organization',
      nft: 'Non-Fungible Token',
      metaverse: 'Virtual reality space',
      web3: 'Next generation internet',
      dapp: 'Decentralized Application',
      smartcontract: 'Self-executing contract',
      oracles: 'Blockchain oracles',
      layer1: 'Base blockchain layer',
      layer2: 'Scaling solutions',
      sidechain: 'Parallel blockchain',
      plasma: 'Scaling solution',
      rollup: 'Layer 2 scaling',
      optimistic: 'Optimistic rollups',
      zksync: 'Zero-knowledge rollups',
      arbitrum: 'Layer 2 scaling',
      aave: 'DeFi protocol',
      compound: 'DeFi protocol',
      uniswap: 'DEX protocol',
      sushiswap: 'DEX protocol',
      pancakeswap: 'DEX protocol',
      curve: 'DeFi protocol',
      balancer: 'DeFi protocol',
      yearn: 'DeFi protocol',
      makerdao: 'DeFi protocol',
      synthetix: 'DeFi protocol',
      umbr: 'DeFi protocol',
      ren: 'DeFi protocol',
      thorchain: 'Cross-chain DEX',
      osmosis: 'Cosmos DEX',
      crescent: 'Cosmos DEX',
      gravity: 'Cosmos DEX',
      kujira: 'Cosmos DEX',
      mars: 'Cosmos lending',
      umee: 'Cosmos lending',
      kava: 'Cosmos lending',
      hard: 'Kava protocol',
      swap: 'Kava protocol',
      luna: 'Terra token',
      ust: 'Terra stablecoin',
      mir: 'Mirror protocol',
      mco2: 'Moss Carbon Credit',
      anc: 'Anchor protocol',
      aUST: 'Anchor UST',
      psi: 'Nebula protocol',
      pylon: 'Pylon protocol',
      loop: 'Loop protocol',
      orion: 'Orion money',
      starTerra: 'StarTerra',
      terraWorld: 'Terra World',
      tfloki: 'Terra Floki',
      tca: 'Terra Cat',
      tdt: 'Terra Doge',
      tshiba: 'Terra Shiba',
      tsafe: 'Terra Safe',
      tbtc: 'Terra BTC',
      teth: 'Terra ETH',
      tusd: 'TrueUSD',
      tusdt: 'Tether USD',
      usdc: 'USD Coin',
      usdt: 'Tether USD',
      dai: 'Dai stablecoin',
      frax: 'Frax stablecoin',
      lusd: 'Liqudity USD',
      susd: 'Synth USD',
      busd: 'Binance USD',
      cusd: 'Celo USD',
      ceur: 'Celo EUR',
      creal: 'Celo Real',
      usdp: 'Pax Dollar',
      usdx: 'USDX stablecoin',
      gusd: 'Gemini Dollar',
      husd: 'HUSD stablecoin',
      eurs: 'STASIS EURS',
      jeur: 'Jarvis EUR',
      seur: 'Synth EUR',
      tryb: 'BiLira',
      brl: 'Brazilian Real',
      cad: 'Canadian Dollar',
      chf: 'Swiss Franc',
      cny: 'Chinese Yuan',
      czk: 'Czech Koruna',
      dkk: 'Danish Krone',
      eur: 'Euro',
      gbp: 'British Pound',
      hkd: 'Hong Kong Dollar',
      huf: 'Hungarian Forint',
      idr: 'Indonesian Rupiah',
      ils: 'Israeli Shekel',
      inr: 'Indian Rupee',
      jpy: 'Japanese Yen',
      krw: 'South Korean Won',
      mxn: 'Mexican Peso',
      myr: 'Malaysian Ringgit',
      nok: 'Norwegian Krone',
      nzd: 'New Zealand Dollar',
      pln: 'Polish Zloty',
      rub: 'Russian Ruble',
      sek: 'Swedish Krona',
      sgd: 'Singapore Dollar',
      thb: 'Thai Baht',
      try: 'Turkish Lira',
    }
    return (
      descriptions[tagName] ||
      `${
        tagName.charAt(0).toUpperCase() + tagName.slice(1)
      } development and technologies`
    )
  }

  // Initialize data
  useEffect(() => {
    fetchTags()
  }, [fetchTags])

  // Filtered and sorted tags
  const filteredAndSortedTags = useMemo(() => {
    let filtered = tags

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        tag =>
          tag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tag.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(tag => tag.category === selectedCategory)
    }

    // Sort tags
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.articleCount - a.articleCount
        case 'alphabetical':
          return a.name.localeCompare(b.name)
        case 'newest':
          // For now, sort by article count as proxy for "newest"
          return b.articleCount - a.articleCount
        default:
          return b.articleCount - a.articleCount
      }
    })

    return filtered
  }, [tags, searchQuery, selectedCategory, sortBy])

  // Popular tags
  const popularTags = filteredAndSortedTags.slice(0, 10)

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold mb-2">
            Explore Topics & Technologies
          </h1>
          <p className="text-muted-foreground text-lg">
            Browse articles by programming languages, frameworks, and
            development categories
          </p>
        </div>
      </div>

      {/* Control Bar */}
      <div className="border-b bg-background sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search tags..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Category Filter */}
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {tagCategories.map(category => (
                  <SelectItem key={category.name} value={category.name}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort Dropdown */}
            <Select
              value={sortBy}
              onValueChange={(value: SortOption) => setSortBy(value)}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="alphabetical">Alphabetical</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="container mx-auto px-4 py-8">
        {error && (
          <div className="text-center py-8">
            <p className="text-destructive">{error}</p>
            <Button onClick={fetchTags} className="mt-4">
              Try Again
            </Button>
          </div>
        )}

        {!error && (
          <>
            {/* Most Popular Tags Section */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-5 w-5" />
                <h2 className="text-2xl font-semibold">Most Popular Tags</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {popularTags.map(tag => (
                  <div
                    key={tag.name}
                    className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() =>
                      (window.location.href = `/explore?tag=${tag.name}`)
                    }
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Hash className="h-4 w-4 text-muted-foreground" />
                      <Badge variant="secondary" className="text-xs">
                        {tag.articleCount}
                      </Badge>
                    </div>
                    <h3 className="font-medium text-sm mb-1">{tag.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {tag.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Categories Grid */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-6">
                Browse by Category
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tagCategories.map(category => {
                  const IconComponent = category.icon
                  const categoryTags = filteredAndSortedTags
                    .filter(tag => tag.category === category.name)
                    .slice(0, 6)

                  return (
                    <div
                      key={category.name}
                      className="bg-card border rounded-lg p-6"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div
                          className={`p-2 rounded-lg ${category.color} text-white`}
                        >
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-semibold">
                          {category.name}
                        </h3>
                      </div>

                      <div className="space-y-2">
                        {categoryTags.map(tag => (
                          <div
                            key={tag.name}
                            className="flex items-center justify-between p-2 rounded hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() =>
                              (window.location.href = `/explore?tag=${tag.name}`)
                            }
                          >
                            <span className="text-sm font-medium">
                              {tag.name}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {tag.articleCount}
                            </Badge>
                          </div>
                        ))}
                      </div>

                      {categoryTags.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                          No tags found
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* All Tags Grid */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold">All Tags</h2>
                <div className="text-sm text-muted-foreground">
                  {filteredAndSortedTags.length} tags found
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-card border rounded-lg p-4 animate-pulse"
                    >
                      <div className="h-4 bg-muted rounded mb-2"></div>
                      <div className="h-3 bg-muted rounded mb-1"></div>
                      <div className="h-3 bg-muted rounded w-3/4"></div>
                    </div>
                  ))}
                </div>
              ) : filteredAndSortedTags.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredAndSortedTags.map(tag => (
                    <div
                      key={tag.name}
                      className="bg-card border rounded-lg p-4 hover:shadow-md transition-all cursor-pointer group"
                      onClick={() =>
                        (window.location.href = `/explore?tag=${tag.name}`)
                      }
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Hash className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                          <h3 className="font-medium text-sm">{tag.name}</h3>
                        </div>
                        <Badge
                          variant="secondary"
                          className="text-xs group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                        >
                          {tag.articleCount}
                        </Badge>
                      </div>

                      <p className="text-xs text-muted-foreground line-clamp-3 mb-2">
                        {tag.description}
                      </p>

                      {tag.category && (
                        <Badge variant="outline" className="text-xs">
                          {tag.category}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Back to Top Button */}
      {showBackToTop && (
        <Button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-8 z-50"
          size="icon"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
