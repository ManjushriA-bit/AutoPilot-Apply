export interface ResumeAnalysis {
  summary: string;
  skills: string[];
  projects: { name: string; description: string }[];
  strengths: string[];
  experienceLevel: string;
}

export interface JobMatch {
  id?: string;
  company: string;
  role: string;
  score: number;
  location: string;
  reason: string;
  status: "recommended" | "applied" | "skipped";
}

export interface SkillGap {
  targetRole: string;
  missingSkills: string[];
  currentLevel: number;
  targetLevel: number;
  roadmap: { step: number; title: string; description: string }[];
}

export function analyzeResume(): ResumeAnalysis {
  return {
    summary:
      "Experienced Computer Science student with strong interest in backend development and software engineering. Demonstrated proficiency in Python, FastAPI, and database design through academic projects and internships.",
    skills: [
      "Python",
      "FastAPI",
      "React",
      "SQL",
      "JavaScript",
      "Git",
      "TypeScript",
      "PostgreSQL",
      "Docker",
      "Node.js",
    ],
    projects: [
      {
        name: "Smart Medicine Box",
        description:
          "IoT-based healthcare solution that automatically dispenses medication and sends reminders to patients and caregivers.",
      },
      {
        name: "Waste Management System",
        description:
          "AI-based waste segregation system using computer vision to classify and sort recyclable materials.",
      },
      {
        name: "Task Tracker API",
        description:
          "RESTful API built with FastAPI and PostgreSQL for managing projects and tasks with authentication.",
      },
    ],
    strengths: [
      "Backend Development",
      "API Development",
      "Problem Solving",
      "Database Design",
      "Python Programming",
      "Version Control",
    ],
    experienceLevel: "Student",
  };
}

export function matchJobs(): JobMatch[] {
  return [
    {
      company: "Razorpay",
      role: "Backend Intern",
      score: 92,
      location: "Bangalore, India",
      reason: "Strong Python and Backend skills. Your experience with FastAPI and database design aligns perfectly with their payment processing stack.",
      status: "recommended",
    },
    {
      company: "Zoho",
      role: "Software Intern",
      score: 89,
      location: "Chennai, India",
      reason: "Excellent full-stack potential. Your React and Python skills match their SaaS product development needs.",
      status: "recommended",
    },
    {
      company: "PhonePe",
      role: "Python Intern",
      score: 87,
      location: "Bangalore, India",
      reason: "Strong Python proficiency. Your understanding of APIs and databases fits their fintech backend requirements.",
      status: "recommended",
    },
    {
      company: "Swiggy",
      role: "Backend Intern",
      score: 81,
      location: "Bangalore, India",
      reason: "Good backend foundation. Your experience with FastAPI and system design aligns with their microservices architecture.",
      status: "recommended",
    },
    {
      company: "Flipkart",
      role: "SDE Intern",
      score: 78,
      location: "Bangalore, India",
      reason: "Solid programming skills. Could benefit from more distributed systems knowledge for their scale.",
      status: "recommended",
    },
    {
      company: "Google",
      role: "SRE Intern",
      score: 45,
      location: "Mountain View, CA",
      reason: "Requires 2+ years of experience with distributed systems and production infrastructure. Consider building more ops experience.",
      status: "skipped",
    },
  ];
}

export function generateCoverLetter(company: string, role: string): string {
  return `Dear ${company} Hiring Team,

I am writing to express my strong interest in the ${role} position at ${company}. As a Computer Science student with hands-on experience in backend development, API design, and database management, I believe my technical skills and passion for building impactful software make me an excellent candidate for this role.

During my academic journey, I have developed a solid foundation in Python, FastAPI, React, and SQL. My project experience includes building an IoT-based Smart Medicine Box and an AI-powered Waste Management System, both of which required end-to-end development skills—from designing the system architecture to implementing and deploying the solution.

What excites me most about ${company} is the opportunity to work on meaningful problems at scale. I am particularly drawn to your team's work on building reliable, user-centric products, and I am eager to contribute my skills in backend development and problem-solving to help drive your mission forward.

I thrive in collaborative environments and am committed to continuous learning. Whether it's picking up a new framework, optimizing database queries, or debugging complex issues, I approach every challenge with curiosity and determination.

I would welcome the opportunity to discuss how my skills and enthusiasm align with ${company}'s goals. Thank you for considering my application—I look forward to the possibility of contributing to your team.

Best regards,
[Your Name]`;
}

export function analyzeSkillGap(targetRole: string): SkillGap {
  const gaps: Record<string, SkillGap> = {
    "Backend Developer": {
      targetRole: "Backend Developer",
      missingSkills: ["Docker", "AWS", "CI/CD", "System Design"],
      currentLevel: 72,
      targetLevel: 90,
      roadmap: [
        {
          step: 1,
          title: "Docker Basics",
          description:
            "Learn containerization fundamentals, Dockerfile writing, and docker-compose for multi-service apps.",
        },
        {
          step: 2,
          title: "AWS Fundamentals",
          description:
            "Understand EC2, S3, Lambda, and RDS. Deploy a simple application to the cloud.",
        },
        {
          step: 3,
          title: "CI/CD Pipelines",
          description:
            "Set up GitHub Actions for automated testing, building, and deployment workflows.",
        },
        {
          step: 4,
          title: "System Design Basics",
          description:
            "Study load balancing, caching, message queues, and database sharding patterns.",
        },
      ],
    },
    "Full Stack Developer": {
      targetRole: "Full Stack Developer",
      missingSkills: ["Next.js", "GraphQL", "Redis", "Testing"],
      currentLevel: 55,
      targetLevel: 85,
      roadmap: [
        {
          step: 1,
          title: "Next.js Proficiency",
          description:
            "Master server-side rendering, API routes, and the App Router pattern.",
        },
        {
          step: 2,
          title: "GraphQL Basics",
          description:
            "Learn schema design, resolvers, and integrating GraphQL with React and Node.js.",
        },
        {
          step: 3,
          title: "Redis & Caching",
          description:
            "Implement caching strategies, session management, and pub/sub with Redis.",
        },
        {
          step: 4,
          title: "Testing Fundamentals",
          description:
            "Write unit tests with Jest, integration tests, and component tests with Testing Library.",
        },
      ],
    },
    "Data Engineer": {
      targetRole: "Data Engineer",
      missingSkills: ["Spark", "Kafka", "Airflow", "Data Modeling"],
      currentLevel: 40,
      targetLevel: 80,
      roadmap: [
        {
          step: 1,
          title: "Apache Spark",
          description:
            "Learn distributed data processing with PySpark, RDDs, and DataFrames.",
        },
        {
          step: 2,
          title: "Apache Kafka",
          description:
            "Understand event streaming, producers/consumers, and real-time data pipelines.",
        },
        {
          step: 3,
          title: "Apache Airflow",
          description:
            "Build and schedule data workflows with DAGs and task dependencies.",
        },
        {
          step: 4,
          title: "Data Modeling",
          description:
            "Study dimensional modeling, star/snowflake schemas, and data warehouse design.",
        },
      ],
    },
  };

  return (
    gaps[targetRole] || {
      targetRole,
      missingSkills: ["Cloud", "DevOps", "Testing", "Architecture"],
      currentLevel: 60,
      targetLevel: 85,
      roadmap: [
        {
          step: 1,
          title: "Cloud Fundamentals",
          description: "Learn cloud computing basics and deployment strategies.",
        },
        {
          step: 2,
          title: "DevOps Practices",
          description: "Understand CI/CD, containerization, and infrastructure as code.",
        },
        {
          step: 3,
          title: "Testing Strategies",
          description:
            "Master unit, integration, and end-to-end testing patterns.",
        },
        {
          step: 4,
          title: "Software Architecture",
          description:
            "Study design patterns, microservices, and enterprise architecture.",
        },
      ],
    }
  );
}
