// === DOMAIN MOCK DATABASE ===

import {ICandidate} from '../interfaces/candidate.interface';
import {IJobDescription} from '../interfaces/job.interface';

// --- Mocked Candidates Collection ---
export const MOCK_CANDIDATES: ICandidate[] = [
    {
        id: 'c1',
        fullName: 'Artur Kihliuk',
        role: 'Software Developer (Full-Stack)',
        experienceYears: 4,
        skills: {
            technical: ['TypeScript', 'NestJS', 'React', 'Angular', 'Node.js', 'PostgreSQL', 'Prompt Engineering', 'LLM Integration', 'Jest', 'DDD', 'RESTful APIs'],
            languages: ['English', 'Polish', 'Ukrainian', 'Russian']
        },
        summary: 'Software Engineer with 4+ years of enterprise experience (Oil & Gas domain). Transitioning to a modern Full-Stack ecosystem. Highly proficient in AI-Assisted Development (LLMs, ChatGPT, Claude) for rapid code generation, refactoring, and architecture design. Strong background in complex system integrations and Agile.',
        projects: ['AI-Assisted Enterprise Platform (DDD, SOLID, NestJS/React, LLM)', 'Enterprise VDR Application,Quote,CIA3 (SAP S/4HANA integrations)']
    },
    {
        id: 'c2',
        fullName: 'Bob Smith',
        role: 'Java Backend Developer',
        experienceYears: 5,
        skills: {
            technical: ['Java', 'Spring Boot', 'MySQL', 'Docker'],
            languages: ['English']
        },
        summary: 'Experienced Java developer focusing on legacy banking systems. Looking to stay in pure backend roles.',
    },
    {
        id: 'c3',
        fullName: 'Elena Rostova',
        role: 'DevOps Engineer',
        experienceYears: 6,
        skills: {
            technical: ['AWS', 'Kubernetes', 'Terraform', 'CI/CD', 'Linux', 'Bash'],
            languages: ['English', 'Russian']
        },
        summary: 'Cloud infrastructure specialist. Passionate about automation, zero-downtime deployments, and infrastructure as code.',
    },
    {
        id: 'c4',
        fullName: 'David Lee',
        role: 'UI/UX Designer',
        experienceYears: 3,
        skills: {
            technical: ['Figma', 'Adobe XD', 'Prototyping', 'User Research', 'CSS'],
            languages: ['English', 'Spanish']
        },
        summary: 'Creative designer focused on user-centric interfaces. Strong background in wireframing and interactive prototyping.',
    },
    {
        id: 'c5',
        fullName: 'Sarah Connor',
        role: 'Agile Product Manager',
        experienceYears: 8,
        skills: {
            technical: ['Jira', 'Scrum', 'Roadmapping', 'A/B Testing', 'Stakeholder Management'],
            languages: ['English']
        },
        summary: 'Data-driven PM with a track record of launching B2B SaaS products. Excellent communicator bridging the gap between business and dev teams.',
    },
    // Added HR Candidate to test specific Vector Search cases
    {
        id: 'c6',
        fullName: 'Michael Scott',
        role: 'HR Director',
        experienceYears: 12,
        skills: {
            technical: ['Workday', 'BambooHR', 'Payroll Management', 'Conflict Resolution', 'Labor Law'],
            languages: ['English']
        },
        summary: 'People-oriented HR professional. Specialized in employee relations, payroll management, and corporate compliance.',
    },
    // Added Game Dev Candidate to test specific Vector Search cases
    {
        id: 'c7',
        fullName: 'Alex Chen',
        role: '3D Character Artist',
        experienceYears: 5,
        skills: {
            technical: ['Blender', 'ZBrush', 'Unreal Engine 5', 'Maya', 'Substance Painter'],
            languages: ['English', 'Mandarin']
        },
        summary: 'Highly creative 3D artist specializing in high-poly character sculpting and texturing for AAA gaming studios.',
    }
];

// --- Mocked Jobs Collection ---
export const MOCK_JOBS: IJobDescription[] = [
    // Perfect Matches
    {
        id: 'j1',
        title: 'Junior Software Engineer – AI Platform',
        company: 'NexusAI Innovations',
        requirements: [
            'Hands-on software development experience',
            'Practical experience using AI tools in day-to-day workflows (code gen, debugging)',
            'Develop frontend components using React',
            'Integrate LLM APIs (OpenAI, Anthropic) and Vector databases (RAG)',
            'Upper-Intermediate English',
            'Remote'
        ],
        niceToHave: ['Bachelor’s degree in computer science or equivalent'],
        description: 'Building a first-of-its-kind AI-Driven Integration Platform using LLMs and Agentic AI to automatically generate production-ready code. Responsibilities include building "The Sandbox" (web-based IDE), backend APIs, and writing unit tests to ensure reliable AI outputs.'
    },
    {
        id: 'j2',
        title: 'Senior Java Developer',
        company: 'FinTech Global',
        requirements: ['Java 17', 'Spring Boot', 'Microservices', 'SQL'],
        description: 'Maintaining and modernizing core banking transaction systems.'
    },
    {
        id: 'j3',
        title: 'Cloud Infrastructure Lead',
        company: 'CloudOps Inc',
        requirements: ['AWS', 'EKS (Kubernetes)', 'Terraform', 'GitLab CI'],
        description: 'Lead the migration of legacy monoliths to scalable cloud-native architectures.'
    },
    // Borderline / Debatable Matches (For AI edge-case testing)
    {
        id: 'j4',
        title: 'Machine Learning Engineer',
        company: 'DeepMind Labs',
        requirements: ['Python', 'PyTorch or TensorFlow', 'Deep Learning mathematics'],
        niceToHave: ['Experience with LLMs APIs'],
        description: 'Training foundational models from scratch. (Borderline for Artur: knows LLM APIs, but does not code in Python/PyTorch)'
    },
    {
        id: 'j5',
        title: 'Frontend React Developer',
        company: 'WebStudio',
        requirements: ['React', 'Redux', 'Tailwind', 'Figma to Code'],
        description: 'Pure frontend role. Pixel-perfect slicing. (Borderline for Artur: knows React, but wants AI/Full-stack. Borderline for David: designs UI, but does not write complex React logic).'
    },
    {
        id: 'j6',
        title: 'Technical Product Owner',
        company: 'SaaS Builder',
        requirements: ['Product Management', 'API design understanding', 'Agile'],
        description: 'Managing a team of backend developers. (Borderline for Sarah: might lack deep technical background. Borderline for Artur: requires no coding).'
    },
    {
        id: 'j7',
        title: 'DevSecOps Specialist',
        company: 'SecureNet',
        requirements: ['Kubernetes', 'AWS', 'Penetration Testing', 'OWASP'],
        description: 'Securing cloud perimeters. (Borderline for Elena: knows cloud infrastructure, but lacks cybersecurity certificates).'
    },
    // --- Specialized / Irrelevant Matches ---
    {
        id: 'j8',
        title: 'Legacy Mainframe Developer',
        company: 'OldBank',
        requirements: ['COBOL', 'Fortran', 'IBM Mainframe'],
        description: 'Support systems written in 1980. No modern tech.'
    },
    {
        id: 'j9',
        title: 'HR Director',
        company: 'PeopleFirst',
        requirements: ['Conflict resolution', 'Payroll management', 'Labor law knowledge'],
        description: 'Managing a team of recruiters and handling employee relations.'
    },
    {
        id: 'j10',
        title: '3D Character Artist',
        company: 'GameDev Studio',
        requirements: ['Blender', 'ZBrush', 'Unreal Engine 5'],
        description: 'Sculpting high-poly characters for AAA games.'
    }
];