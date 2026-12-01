import type { SkillGuide } from './skill-guides-types';

export const INFRA_SKILL_GUIDES: SkillGuide[] = [
  {
    slug: 'computer-architecture',
    name: 'Computer Architecture and Organization',
    kind: 'technical',
    domain: 'Computer Science',
    demand: 'Foundational',
    short_description:
      'Understand how computer systems are structured and how the CPU, memory, instruction sets, and input/output components work together to execute programs.',
    importance: {
      summary:
        'Computer Architecture explains the hardware foundations behind software execution. It is useful for understanding operating systems, performance optimization, embedded systems, processor design, and technical interviews.',
      where_used: [
        'Computer hardware and processor design',
        'Operating system development',
        'Embedded systems',
        'Performance optimization',
        'Compiler and systems programming',
        'Computer architecture research',
        'GATE Computer Science preparation',
        'Technical interviews',
      ],
    },
    types: [
      {
        name: 'Instruction Set Architecture',
        description: 'Defines the instructions and programmer-visible behavior supported by a processor.',
        items: ['RISC', 'CISC', 'Instruction Formats', 'Addressing Modes', 'Registers'],
      },
      {
        name: 'Memory Architecture',
        description: 'Describes how data and instructions are stored and accessed by a computer.',
        items: ['Cache Memory', 'Main Memory', 'Virtual Memory', 'Memory Hierarchy', 'Associative Memory'],
      },
      {
        name: 'Processor Architecture',
        description: 'Explains the internal organization and execution mechanisms of a CPU.',
        items: ['ALU', 'Control Unit', 'Registers', 'Instruction Pipeline', 'Superscalar Processing'],
      },
      {
        name: 'Input/Output Architecture',
        description: 'Describes how processors communicate with external devices and transfer data.',
        items: ['Programmed I/O', 'Interrupt-Driven I/O', 'DMA', 'I/O Controllers', 'Bus Architecture'],
      },
    ],
    topics: [
      {
        slug: 'computer-system-fundamentals',
        title: 'Computer System Fundamentals',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'A computer system consists of hardware and software components that work together to process data. The basic organization includes the CPU, memory, input devices, output devices, and storage.',
        key_points: [
          'Hardware includes physical components such as the CPU, RAM, and storage.',
          'Software provides instructions that control hardware.',
          'The CPU executes instructions and processes data.',
          'Memory stores instructions and data required during execution.',
          'Input and output devices enable communication with the external environment.',
          'The system bus connects major computer components.',
        ],
        code_example: {
          title: 'Understanding Data Processing',
          language: 'python',
          code: 'a = 10\nb = 20\nresult = a + b\nprint(result)',
          output: '30',
        },
        complexity_or_syntax:
          "A program's execution involves fetching instructions, decoding them, processing data, and storing results.",
        practice_questions: [
          {
            q: 'What are the main components of a computer system?',
            a: 'CPU, memory, input devices, output devices, and secondary storage.',
          },
          {
            q: 'What is the difference between hardware and software?',
            a: 'Hardware refers to physical computer components, while software consists of programs and instructions executed by the hardware.',
          },
        ],
      },
      {
        slug: 'cpu-organization',
        title: 'CPU Organization and Instruction Execution',
        difficulty: 'Beginner',
        estimated_hours: 6,
        explanation:
          'The Central Processing Unit executes program instructions using its arithmetic logic unit, control unit, and registers. The instruction cycle describes the steps involved in processing an instruction.',
        key_points: [
          'The ALU performs arithmetic and logical operations.',
          'The control unit coordinates instruction execution.',
          'Registers provide fast storage inside the CPU.',
          'The Program Counter stores the address of the next instruction.',
          'The Instruction Register holds the current instruction.',
          'The instruction cycle commonly includes fetch, decode, and execute.',
          'CPU clock frequency indicates clock cycles per second.',
        ],
        code_example: {
          title: 'Basic Instruction Execution',
          language: 'text',
          code: 'Fetch: Read instruction from memory\nDecode: Identify the operation\nExecute: Perform the operation\nStore: Save the result',
          output: 'Instruction processed through the execution cycle',
        },
        complexity_or_syntax:
          'CPU performance depends on factors such as clock frequency, instructions per cycle, instruction count, and memory behavior.',
        practice_questions: [
          {
            q: 'What is the function of the Program Counter?',
            a: 'It holds the address of the next instruction to be fetched or executed.',
          },
          {
            q: 'What is the difference between the ALU and the Control Unit?',
            a: 'The ALU performs arithmetic and logical operations, while the Control Unit directs and coordinates instruction execution.',
          },
        ],
      },
      {
        slug: 'instruction-set-and-addressing-modes',
        title: 'Instruction Set Architecture and Addressing Modes',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Instruction Set Architecture defines the machine instructions, registers, data types, and addressing behavior visible to software. Addressing modes specify how an instruction locates its operands.',
        key_points: [
          'An instruction generally contains an operation and operand information.',
          'RISC architectures typically use simpler instructions and a load/store design.',
          'CISC architectures support a wider variety of complex instructions.',
          'Immediate addressing stores the operand directly in the instruction.',
          'Register addressing uses a CPU register as an operand.',
          'Direct addressing specifies a memory address.',
          'Indirect addressing uses a location or register that contains the operand address.',
        ],
        code_example: {
          title: 'Illustrating Addressing Modes',
          language: 'text',
          code: 'MOV R1, #10 ; Immediate value 10\nMOV R1, R2 ; Register operand\nLOAD R1, [1000] ; Direct memory address',
          output: 'Examples of immediate, register, and direct addressing',
        },
        complexity_or_syntax:
          'Assembly syntax varies by processor architecture. Addressing modes determine how effective operand addresses are calculated.',
        practice_questions: [
          {
            q: 'What is the difference between RISC and CISC?',
            a: 'RISC generally emphasizes simpler instructions and load/store operations, while CISC supports more complex instruction forms. Modern processors may combine ideas from both.',
          },
          { q: 'What is immediate addressing?', a: 'The operand value is encoded directly within the instruction.' },
        ],
      },
      {
        slug: 'memory-hierarchy-and-cache',
        title: 'Memory Hierarchy and Cache Memory',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Memory hierarchy organizes storage according to speed, capacity, and cost. Cache memory stores frequently or recently accessed data close to the CPU to reduce average memory access time.',
        key_points: [
          'Registers are typically the fastest storage available to the CPU.',
          'Cache is generally faster than main memory but smaller.',
          'RAM stores programs and data currently in use.',
          'Secondary storage provides persistent data storage.',
          'Temporal locality means recently accessed data may be accessed again.',
          'Spatial locality means nearby memory locations may be accessed soon.',
          'Cache mapping includes direct, associative, and set-associative methods.',
          'Cache hits and misses affect system performance.',
        ],
        code_example: {
          title: 'Memory Hierarchy',
          language: 'text',
          code: 'Fastest and smallest\n  Registers\n  L1 Cache\n  L2 Cache\n  L3 Cache\n  Main Memory (RAM)\n  SSD / HDD\nSlowest and generally largest',
          output: 'A simplified memory hierarchy',
        },
        complexity_or_syntax:
          'Average memory access time can be estimated using hit time and miss penalty: AMAT = Hit Time + Miss Rate × Miss Penalty.',
        practice_questions: [
          {
            q: 'Why is cache memory used?',
            a: 'It reduces average memory access time by keeping frequently or recently accessed data closer to the CPU.',
          },
          { q: 'What is temporal locality?', a: 'The tendency for recently accessed data or instructions to be accessed again in the near future.' },
        ],
      },
      {
        slug: 'pipeline-and-parallelism',
        title: 'Instruction Pipelining and Parallel Processing',
        difficulty: 'Advanced',
        estimated_hours: 8,
        explanation:
          'Pipelining overlaps instruction execution stages to improve processor throughput. Parallel processing uses multiple execution resources or processors to perform work concurrently.',
        key_points: [
          'A basic pipeline may contain fetch, decode, execute, memory, and write-back stages.',
          'Pipelining improves throughput but does not necessarily reduce the latency of one instruction.',
          'Structural hazards occur when hardware resources conflict.',
          'Data hazards occur when instructions depend on one another.',
          'Control hazards arise from branches and changes in instruction flow.',
          'Forwarding and stalling help manage pipeline hazards.',
          'Superscalar processors can issue multiple instructions per cycle.',
          'Multicore processors contain multiple processing cores.',
        ],
        code_example: {
          title: 'Five-Stage Instruction Pipeline',
          language: 'text',
          code: 'Cycle 1: I1-F\nCycle 2: I1-D | I2-F\nCycle 3: I1-E | I2-D | I3-F\nCycle 4: I1-M | I2-E | I3-D | I4-F\nCycle 5: I1-W | I2-M | I3-E | I4-D | I5-F',
          output: 'Multiple instructions occupy different pipeline stages simultaneously',
        },
        complexity_or_syntax:
          'Ideal pipeline throughput approaches one completed instruction per cycle after the pipeline is filled, assuming no stalls and balanced stages.',
        practice_questions: [
          {
            q: 'What is pipelining?',
            a: 'It is a technique that overlaps the execution stages of multiple instructions to improve processor throughput.',
          },
          { q: 'What are the three major pipeline hazards?', a: 'Structural hazards, data hazards, and control hazards.' },
        ],
      },
      {
        slug: 'input-output-and-dma',
        title: 'Input/Output Organization and DMA',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Input/output organization describes how a computer communicates with external devices. Different I/O techniques manage data transfers between devices, memory, and the CPU.',
        key_points: [
          'Programmed I/O requires the CPU to manage transfer operations.',
          'Interrupt-driven I/O allows devices to notify the CPU when attention is required.',
          'Direct Memory Access transfers data between devices and memory with limited CPU involvement.',
          'I/O controllers manage communication with peripheral devices.',
          'Interrupts help respond to asynchronous events.',
          'Buses provide communication paths between system components.',
        ],
        code_example: {
          title: 'DMA Transfer Concept',
          language: 'text',
          code: '1. CPU configures DMA controller\n2. DMA controller transfers data\n3. CPU continues other work\n4. DMA signals completion using an interrupt',
          output: 'Data transfer occurs without requiring the CPU to manage every byte',
        },
        complexity_or_syntax:
          'DMA is especially useful for large data transfers because it reduces CPU overhead compared with fully programmed I/O.',
        practice_questions: [
          {
            q: 'What is DMA?',
            a: 'Direct Memory Access allows an I/O device to transfer data to or from memory with limited CPU intervention.',
          },
          {
            q: 'What is the difference between programmed I/O and interrupt-driven I/O?',
            a: 'Programmed I/O typically relies on CPU polling, while interrupt-driven I/O lets a device notify the CPU when service is required.',
          },
        ],
      },
      {
        slug: 'performance-and-modern-architecture',
        title: 'Computer Performance and Modern Architecture',
        difficulty: 'Advanced',
        estimated_hours: 7,
        explanation:
          'Computer performance analysis evaluates how efficiently a processor executes workloads. Modern architecture uses techniques such as multicore processing, parallelism, and specialized accelerators to improve performance.',
        key_points: [
          'CPU execution time depends on instruction count, CPI, and clock cycle time.',
          'CPI means cycles per instruction.',
          "Amdahl's Law estimates the benefit of improving part of a system.",
          'Multicore processors execute workloads across multiple cores.',
          'GPUs are designed for highly parallel workloads.',
          'Power consumption and thermal limits influence processor design.',
          'Benchmarking compares performance under defined workloads.',
        ],
        code_example: {
          title: 'CPU Execution Time',
          language: 'python',
          code: 'instruction_count = 1_000_000\ncpi = 2\nclock_rate = 1_000_000_000\n\nexecution_time = (instruction_count * cpi) / clock_rate\nprint(execution_time)',
          output: '0.002',
        },
        complexity_or_syntax:
          'CPU Time = Instruction Count × CPI × Clock Cycle Time, or equivalently Instruction Count × CPI ÷ Clock Rate.',
        practice_questions: [
          { q: 'What is CPI?', a: 'CPI is the average number of clock cycles required to execute one instruction.' },
          {
            q: "What does Amdahl's Law explain?",
            a: 'It explains the maximum overall speedup achievable by improving or parallelizing only part of a system.',
          },
        ],
      },
    ],
    linked_career_slugs: ['computer-engineer', 'software-engineer', 'embedded-systems-engineer', 'hardware-engineer', 'systems-programmer', 'computer-architecture-researcher'],
    resources: [
      { type: 'course', title: 'NPTEL Computer Architecture', url: 'https://nptel.ac.in/', is_free: true },
      { type: 'course', title: 'Computer Architecture — Coursera', url: 'https://www.coursera.org/', is_free: false },
      { type: 'book', title: 'Computer Organization and Design — David A. Patterson and John L. Hennessy', url: 'https://www.elsevier.com/', is_free: false },
      { type: 'reference', title: 'Computer Architecture — Open Textbook Resources', url: 'https://www.eecs.berkeley.edu/', is_free: true },
      { type: 'practice', title: 'GATE Computer Science Previous Year Papers', url: 'https://gate2026.iitg.ac.in/', is_free: true },
    ],
  },
  {
    slug: 'cloud-computing',
    name: 'Cloud Computing',
    kind: 'technical',
    domain: 'Computer Science',
    demand: 'High Growth',
    short_description:
      'Learn how cloud platforms provide computing power, storage, databases, networking, and software services over the internet with flexible pricing and scalability.',
    importance: {
      summary:
        'Cloud Computing is widely used to deploy and scale modern applications without managing all physical infrastructure. It is important for backend development, DevOps, AI applications, enterprise systems, and cloud engineering roles.',
      where_used: [
        'Web application deployment',
        'Backend and API hosting',
        'Cloud infrastructure engineering',
        'DevOps and CI/CD',
        'Data engineering',
        'AI and machine learning platforms',
        'Enterprise application hosting',
        'Disaster recovery and backup',
      ],
    },
    types: [
      {
        name: 'Cloud Service Models',
        description: 'Different levels of cloud services offered to users.',
        items: [
          'Infrastructure as a Service (IaaS)',
          'Platform as a Service (PaaS)',
          'Software as a Service (SaaS)',
          'Function as a Service (FaaS)',
        ],
      },
      {
        name: 'Cloud Deployment Models',
        description: 'Ways cloud infrastructure is deployed and accessed.',
        items: ['Public Cloud', 'Private Cloud', 'Hybrid Cloud', 'Community Cloud'],
      },
      {
        name: 'Cloud Computing Technologies',
        description: 'Technologies used to provide scalable and flexible cloud infrastructure.',
        items: ['Virtualization', 'Containers', 'Serverless Computing', 'Load Balancing', 'Auto Scaling'],
      },
      {
        name: 'Cloud Storage and Networking',
        description: 'Services that store data and connect cloud resources.',
        items: ['Object Storage', 'Block Storage', 'File Storage', 'Virtual Networks', 'Content Delivery Networks'],
      },
    ],
    topics: [
      {
        slug: 'cloud-computing-fundamentals',
        title: 'Introduction to Cloud Computing',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Cloud Computing provides computing resources such as servers, storage, databases, and software through the internet. Users can access resources on demand instead of purchasing and maintaining all infrastructure themselves.',
        key_points: [
          'Cloud resources are available on demand.',
          'Users can scale resources according to workload.',
          'Cloud services commonly use pay-as-you-go pricing.',
          'Cloud platforms reduce the need to manage physical hardware.',
          'Major providers include AWS, Microsoft Azure, and Google Cloud.',
          'Cloud computing supports availability, elasticity, and resource pooling.',
        ],
        code_example: {
          title: 'A Simple Cloud Application Concept',
          language: 'text',
          code: 'User Browser\n   |\n   v\nCloud Application Server\n   |\n   v\nCloud Database\n   |\n   v\nStored Application Data',
          output: 'A user accesses an application hosted on cloud infrastructure',
        },
        complexity_or_syntax:
          'Cloud architecture combines computing, storage, networking, security, and monitoring services to deliver applications.',
        practice_questions: [
          {
            q: 'What is Cloud Computing?',
            a: 'It is the delivery of computing resources such as servers, storage, databases, and software over a network, usually the internet.',
          },
          {
            q: 'What is elasticity in cloud computing?',
            a: 'Elasticity is the ability to increase or decrease resources dynamically according to workload demand.',
          },
        ],
      },
      {
        slug: 'cloud-service-and-deployment-models',
        title: 'Cloud Service and Deployment Models',
        difficulty: 'Beginner',
        estimated_hours: 6,
        explanation:
          'Cloud service models describe what the provider manages and what the customer manages. Deployment models describe how cloud infrastructure is organized and made available.',
        key_points: [
          'IaaS provides virtualized computing, storage, and networking resources.',
          'PaaS provides a platform for developing and deploying applications.',
          'SaaS provides ready-to-use software over the internet.',
          'FaaS executes functions in response to events.',
          'Public cloud services are offered to multiple customers.',
          'Private cloud infrastructure is dedicated to an organization.',
          'Hybrid cloud combines private infrastructure with public cloud services.',
        ],
        code_example: {
          title: 'Comparing Cloud Service Models',
          language: 'text',
          code: 'IaaS: Rent virtual machines and manage the OS\nPaaS: Deploy code on a managed application platform\nSaaS: Use a complete application through a browser\nFaaS: Run individual functions when triggered',
          output: 'Different service models provide different levels of management and control',
        },
        complexity_or_syntax: 'The main distinction is the division of responsibility between the cloud provider and the customer.',
        practice_questions: [
          {
            q: 'What is the difference between IaaS and PaaS?',
            a: 'IaaS provides infrastructure resources, while PaaS provides a managed platform for building and deploying applications.',
          },
          { q: 'Give an example of SaaS.', a: 'Examples include Gmail, Microsoft 365, and Salesforce.' },
        ],
      },
      {
        slug: 'virtualization-and-containers',
        title: 'Virtualization and Containerization',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Virtualization allows multiple virtual machines to run on physical hardware. Containerization packages applications and their dependencies into isolated environments that share the host operating system kernel.',
        key_points: [
          'A hypervisor manages virtual machines.',
          'Type 1 hypervisors run directly on hardware.',
          'Type 2 hypervisors run on a host operating system.',
          'Virtual machines typically include their own guest operating system.',
          'Containers share the host kernel and are generally lightweight.',
          'Docker is commonly used to build and run containers.',
          'Kubernetes manages containerized applications across clusters.',
        ],
        code_example: {
          title: 'A Simple Dockerfile',
          language: 'dockerfile',
          code: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD ["python", "app.py"]',
          output: 'A Docker image definition for a Python application',
        },
        complexity_or_syntax:
          'Containers improve portability and consistency, while virtual machines provide stronger separation through independently managed operating systems.',
        practice_questions: [
          {
            q: 'What is virtualization?',
            a: 'Virtualization creates virtual versions of computing resources, allowing multiple isolated environments to share physical hardware.',
          },
          {
            q: 'What is the main difference between a VM and a container?',
            a: 'A VM typically runs a separate guest OS, while a container shares the host kernel and packages the application with its dependencies.',
          },
        ],
      },
      {
        slug: 'cloud-storage-and-databases',
        title: 'Cloud Storage and Database Services',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Cloud storage services provide scalable ways to store files, application data, backups, and database records. Different storage types are designed for different access patterns and performance needs.',
        key_points: [
          'Object storage is suitable for files, images, backups, and media.',
          'Block storage provides disk-like volumes for virtual machines.',
          'File storage supports shared file-system access.',
          'Managed databases reduce operational maintenance.',
          'Relational databases store structured data using tables.',
          'NoSQL databases support flexible data models and distributed workloads.',
          'Storage services commonly provide replication and durability features.',
        ],
        code_example: {
          title: 'Choosing a Storage Type',
          language: 'text',
          code: 'Application Images -> Object Storage\nVirtual Machine Disk -> Block Storage\nShared Team Files -> File Storage\nStructured Records -> Managed SQL Database',
          output: 'Storage is selected according to the data and access requirements',
        },
        complexity_or_syntax:
          'Storage selection depends on durability, availability, latency, access patterns, scalability, and cost.',
        practice_questions: [
          {
            q: 'What is object storage commonly used for?',
            a: 'It is commonly used for images, videos, documents, backups, and other unstructured data.',
          },
          {
            q: 'What is a managed database?',
            a: 'A database service where the provider handles operational tasks such as provisioning, backups, and some maintenance activities.',
          },
        ],
      },
      {
        slug: 'cloud-networking-and-security',
        title: 'Cloud Networking and Security',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Cloud networking connects cloud resources securely, while cloud security protects applications, identities, data, and infrastructure from unauthorized access and threats.',
        key_points: [
          'Virtual networks isolate and connect cloud resources.',
          'Subnets divide networks into smaller address ranges.',
          'Security groups or firewall rules control network traffic.',
          'Load balancers distribute traffic across application instances.',
          'Identity and Access Management controls permissions.',
          'Encryption protects data in transit and at rest.',
          'The principle of least privilege limits unnecessary access.',
          'Monitoring and logging help detect security incidents.',
        ],
        code_example: {
          title: 'A Basic Secure Cloud Architecture',
          language: 'text',
          code: 'Internet\n |\nLoad Balancer\n |\nPublic Subnet\n |\nApplication Server\n |\nPrivate Subnet\n |\nDatabase Server',
          output: 'The database is placed in a private network and accessed through the application layer',
        },
        complexity_or_syntax:
          'Secure cloud design combines network segmentation, identity controls, encryption, monitoring, and carefully configured access policies.',
        practice_questions: [
          {
            q: 'What is IAM?',
            a: 'Identity and Access Management controls who can access cloud resources and what actions they are allowed to perform.',
          },
          {
            q: 'Why should a database usually be placed in a private subnet?',
            a: 'It reduces direct exposure to the internet and allows access to be restricted to trusted application components.',
          },
        ],
      },
      {
        slug: 'serverless-and-cloud-native',
        title: 'Serverless and Cloud-Native Computing',
        difficulty: 'Advanced',
        estimated_hours: 7,
        explanation:
          'Serverless computing allows developers to run code without directly managing server infrastructure. Cloud-native development uses practices such as containers, microservices, automation, and orchestration to build scalable applications.',
        key_points: [
          'Serverless platforms manage much of the underlying infrastructure.',
          'Functions may execute in response to events.',
          'Function-as-a-Service can scale based on demand.',
          'Microservices divide applications into independently deployable services.',
          'Containers package applications consistently.',
          'Kubernetes orchestrates container workloads.',
          'Cloud-native systems emphasize automation, resilience, and observability.',
          'Serverless does not mean that servers do not exist.',
        ],
        code_example: {
          title: 'A Simple Serverless Function',
          language: 'python',
          code: 'def handler(event, context):\n    name = event.get("name", "User")\n    return {\n        "statusCode": 200,\n        "body": f"Hello, {name}!"\n    }',
          output: 'The function returns an HTTP-style response when invoked by a configured event source',
        },
        complexity_or_syntax:
          'Serverless functions are commonly designed to be stateless, event-driven, and independently deployable.',
        practice_questions: [
          {
            q: 'What is serverless computing?',
            a: 'It is a cloud execution model in which the provider manages server infrastructure and developers focus on application code.',
          },
          {
            q: 'What is Kubernetes used for?',
            a: 'Kubernetes automates deployment, scaling, and management of containerized applications.',
          },
        ],
      },
      {
        slug: 'cloud-deployment-monitoring-and-cost',
        title: 'Cloud Deployment, Monitoring, and Cost Optimization',
        difficulty: 'Advanced',
        estimated_hours: 7,
        explanation:
          'Cloud deployment makes applications available on cloud infrastructure. Monitoring tracks system health and performance, while cost optimization helps use resources efficiently and avoid unnecessary spending.',
        key_points: [
          'Applications can be deployed using virtual machines, containers, or managed platforms.',
          'CI/CD automates building, testing, and deployment.',
          'Infrastructure as Code manages infrastructure through configuration files.',
          'Monitoring tracks metrics such as CPU, memory, latency, and error rates.',
          'Logs help investigate application and infrastructure problems.',
          'Auto scaling adjusts resources based on demand.',
          'Budgets and alerts help control cloud spending.',
          'Unused resources should be identified and removed or resized.',
        ],
        code_example: {
          title: 'A Basic Deployment Pipeline',
          language: 'text',
          code: 'Developer Pushes Code\n |\n v\nAutomated Build\n |\n v\nRun Tests\n |\n v\nCreate Deployment Artifact\n |\n v\nDeploy to Cloud\n |\n v\nMonitor Application',
          output: 'A simplified continuous integration and deployment workflow',
        },
        complexity_or_syntax:
          'Reliable cloud deployment combines automation, health checks, monitoring, rollback strategies, security controls, and resource management.',
        practice_questions: [
          {
            q: 'What is CI/CD?',
            a: 'Continuous Integration and Continuous Delivery or Deployment automate software integration, testing, and release processes.',
          },
          {
            q: 'What is auto scaling?',
            a: 'Auto scaling automatically adjusts computing resources according to configured conditions or workload demand.',
          },
        ],
      },
    ],
    linked_career_slugs: ['cloud-engineer', 'cloud-architect', 'devops-engineer', 'site-reliability-engineer', 'backend-developer', 'platform-engineer'],
    resources: [
      { type: 'course', title: 'AWS Cloud Practitioner Essentials', url: 'https://skillbuilder.aws/', is_free: true },
      { type: 'course', title: 'Microsoft Learn — Azure Fundamentals', url: 'https://learn.microsoft.com/en-us/training/paths/azure-fundamentals/', is_free: true },
      { type: 'course', title: 'Google Cloud Skills Boost', url: 'https://www.cloudskillsboost.google/', is_free: true },
      { type: 'documentation', title: 'Docker Documentation', url: 'https://docs.docker.com/', is_free: true },
      { type: 'documentation', title: 'Kubernetes Documentation', url: 'https://kubernetes.io/docs/', is_free: true },
    ],
  },
  {
    slug: 'cybersecurity',
    name: 'Cybersecurity',
    kind: 'technical',
    domain: 'Computer Science',
    demand: 'High Growth',
    short_description:
      'Learn how to protect computers, networks, applications, and data from cyber threats using security principles, tools, and defensive techniques.',
    importance: {
      summary:
        'Cybersecurity is essential for protecting digital systems from unauthorized access, attacks, data breaches, and misuse. It is relevant to secure software development, cloud infrastructure, network security, ethical hacking, and security engineering.',
      where_used: [
        'Application security',
        'Network security',
        'Cloud security',
        'Ethical hacking',
        'Security operations centers',
        'Digital forensics',
        'Secure software development',
        'Cybersecurity research',
      ],
    },
    types: [
      {
        name: 'Network Security',
        description: 'Protects communication networks and connected devices from unauthorized access and attacks.',
        items: ['Firewalls', 'Intrusion Detection Systems', 'Intrusion Prevention Systems', 'VPNs', 'Network Segmentation'],
      },
      {
        name: 'Application Security',
        description: 'Protects software applications throughout development and deployment.',
        items: ['Secure Coding', 'Input Validation', 'Authentication', 'Authorization', 'Web Application Testing'],
      },
      {
        name: 'Information Security',
        description: 'Protects information from unauthorized access, modification, disclosure, or destruction.',
        items: ['Confidentiality', 'Integrity', 'Availability', 'Encryption', 'Access Control'],
      },
      {
        name: 'Cybersecurity Operations',
        description: 'Detects, investigates, and responds to security threats and incidents.',
        items: ['Security Monitoring', 'Incident Response', 'Threat Intelligence', 'Log Analysis', 'Digital Forensics'],
      },
    ],
    topics: [
      {
        slug: 'cybersecurity-fundamentals',
        title: 'Introduction to Cybersecurity',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Cybersecurity involves protecting systems, networks, applications, and data from digital attacks. It combines technical controls, security policies, and risk management to reduce the likelihood and impact of threats.',
        key_points: [
          'Cybersecurity protects digital assets and information.',
          'The CIA Triad consists of confidentiality, integrity, and availability.',
          'Threats may include malware, phishing, unauthorized access, and data theft.',
          'A vulnerability is a weakness that may be exploited.',
          'A threat is a potential cause of harm.',
          'Risk depends on the likelihood and impact of a security event.',
          'Security requires both preventive and detective controls.',
        ],
        code_example: {
          title: 'Basic Input Validation',
          language: 'python',
          code: 'def validate_age(age):\n    if not isinstance(age, int):\n        return False\n    return 0 <= age <= 120\n\nprint(validate_age(20))\nprint(validate_age(-5))',
          output: 'True\nFalse',
        },
        complexity_or_syntax:
          'Security fundamentals focus on identifying assets, threats, vulnerabilities, risks, and appropriate protective controls.',
        practice_questions: [
          {
            q: 'What is the CIA Triad?',
            a: 'Confidentiality protects information from unauthorized access, integrity protects information from unauthorized modification, and availability ensures authorized users can access resources.',
          },
          {
            q: 'What is the difference between a threat and a vulnerability?',
            a: 'A threat is a potential cause of harm, while a vulnerability is a weakness that a threat may exploit.',
          },
        ],
      },
      {
        slug: 'cryptography-and-encryption',
        title: 'Cryptography and Encryption',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Cryptography uses mathematical techniques to protect information. It supports confidentiality, integrity, authentication, and secure communication through encryption, hashing, and digital signatures.',
        key_points: [
          'Encryption transforms readable data into ciphertext.',
          'Decryption converts ciphertext back into readable data.',
          'Symmetric encryption uses the same secret key for encryption and decryption.',
          'Asymmetric encryption uses a public key and a private key.',
          'Hashing produces a fixed-length digest and is designed to be one-way.',
          'Digital signatures help verify authenticity and integrity.',
          'HTTPS uses cryptographic protocols to protect communication.',
          'Passwords should be stored using suitable password-hashing algorithms.',
        ],
        code_example: {
          title: 'Hashing Text with Python',
          language: 'python',
          code: 'import hashlib\n\nmessage = "secure data"\ndigest = hashlib.sha256(message.encode()).hexdigest()\nprint(digest)',
          output: 'A hexadecimal SHA-256 digest of the message',
        },
        complexity_or_syntax:
          'Cryptographic algorithms should be selected from established libraries and standards rather than implemented from scratch for production security.',
        practice_questions: [
          {
            q: 'What is the difference between encryption and hashing?',
            a: 'Encryption is reversible with the correct key, while hashing is designed to produce a one-way digest.',
          },
          {
            q: 'What is the difference between symmetric and asymmetric encryption?',
            a: 'Symmetric encryption uses one shared secret key, while asymmetric cryptography uses a related public and private key pair.',
          },
        ],
      },
      {
        slug: 'network-security',
        title: 'Network Security',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Network Security protects data and devices as they communicate across networks. It uses controls such as firewalls, secure protocols, monitoring, and network segmentation.',
        key_points: [
          'Firewalls control network traffic according to security rules.',
          'IDS detects suspicious network activity.',
          'IPS can detect and block certain malicious traffic.',
          'VPNs create protected communication tunnels.',
          'TLS helps secure communication between applications.',
          'Network segmentation limits movement between network areas.',
          'DNS security helps protect name-resolution processes.',
          'Packet analysis can help investigate network behavior.',
        ],
        code_example: {
          title: 'Inspecting a Network Connection',
          language: 'python',
          code: 'import socket\n\nhost = "example.com"\naddress = socket.gethostbyname(host)\nprint(address)',
          output: 'The IP address resolved for example.com',
        },
        complexity_or_syntax:
          'Network security involves understanding protocols, ports, traffic flows, access rules, and secure communication mechanisms.',
        practice_questions: [
          { q: 'What is a firewall?', a: 'A firewall monitors and controls network traffic according to configured security rules.' },
          { q: 'What is the purpose of a VPN?', a: 'A VPN creates a protected connection across a network, commonly using encryption and tunneling.' },
        ],
      },
      {
        slug: 'web-application-security',
        title: 'Web Application Security',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Web Application Security protects websites, APIs, and web services from attacks caused by insecure code, weak authentication, improper access control, and unsafe data handling.',
        key_points: [
          'Validate input on the server side.',
          'Use parameterized queries to reduce SQL injection risk.',
          'Encode output appropriately to reduce cross-site scripting risk.',
          'Use secure authentication and session management.',
          'Apply authorization checks to every protected resource.',
          'Protect sensitive operations against cross-site request forgery.',
          'Avoid exposing secrets in source code or client-side bundles.',
          'Use HTTPS and secure cookie settings.',
        ],
        code_example: {
          title: 'Parameterized SQL Query',
          language: 'python',
          code: 'cursor.execute(\n    "SELECT * FROM users WHERE email = ?",\n    (email,)\n)',
          output: 'The email value is passed as a parameter rather than concatenated into SQL',
        },
        complexity_or_syntax:
          'Secure application development combines input validation, output encoding, parameterized queries, authentication, authorization, and safe configuration.',
        practice_questions: [
          {
            q: 'What is SQL injection?',
            a: 'SQL injection occurs when untrusted input is improperly incorporated into SQL statements and changes the intended query behavior.',
          },
          {
            q: 'What is XSS?',
            a: "Cross-Site Scripting is a vulnerability in which malicious scripts are injected into web content and executed in another user's browser.",
          },
        ],
      },
      {
        slug: 'ethical-hacking-and-security-testing',
        title: 'Ethical Hacking and Security Testing',
        difficulty: 'Advanced',
        estimated_hours: 8,
        explanation:
          'Ethical hacking evaluates systems for security weaknesses with explicit authorization. Security testing helps organizations identify vulnerabilities before malicious actors can exploit them.',
        key_points: [
          'Testing must be authorized and remain within an agreed scope.',
          'Reconnaissance collects information about a target.',
          'Vulnerability assessment identifies and prioritizes weaknesses.',
          'Penetration testing validates selected vulnerabilities safely.',
          'A security report documents findings, impact, and remediation.',
          'Tools such as Nmap and OWASP ZAP support authorized testing.',
          'Responsible disclosure helps communicate vulnerabilities safely.',
          'Retesting verifies whether remediation was effective.',
        ],
        code_example: {
          title: 'Checking a Local Service',
          language: 'python',
          code: 'import socket\n\nhost = "127.0.0.1"\nport = 8000\n\nwith socket.socket() as client:\n    client.settimeout(1)\n    result = client.connect_ex((host, port))\n    print("Open" if result == 0 else "Closed or unavailable")',
          output: 'Open or Closed or unavailable, depending on the local service',
        },
        complexity_or_syntax:
          'Security testing follows a defined scope, uses controlled methods, documents evidence, and prioritizes remediation. Only test systems you own or are explicitly authorized to assess.',
        practice_questions: [
          {
            q: 'What is penetration testing?',
            a: 'It is an authorized security assessment that attempts to validate vulnerabilities using controlled techniques.',
          },
          {
            q: 'What is the difference between vulnerability assessment and penetration testing?',
            a: 'A vulnerability assessment identifies and prioritizes weaknesses, while penetration testing attempts to validate how selected weaknesses could be exploited within an authorized scope.',
          },
        ],
      },
      {
        slug: 'identity-access-and-cloud-security',
        title: 'Identity, Access Management, and Cloud Security',
        difficulty: 'Advanced',
        estimated_hours: 7,
        explanation:
          'Identity and Access Management controls who can access systems and what actions they can perform. Cloud security applies these principles to cloud infrastructure, applications, storage, and services.',
        key_points: [
          'Authentication verifies identity.',
          'Authorization determines permitted actions.',
          'Multi-factor authentication adds another verification factor.',
          'Role-Based Access Control assigns permissions through roles.',
          'Least privilege grants only necessary permissions.',
          'Cloud resources should avoid unnecessary public exposure.',
          'Secrets should be stored in dedicated secret-management systems.',
          'Audit logs support monitoring and investigations.',
        ],
        code_example: {
          title: 'Role-Based Permission Check',
          language: 'python',
          code: 'def can_manage_users(role):\n    return role == "admin"\n\nprint(can_manage_users("admin"))\nprint(can_manage_users("viewer"))',
          output: 'True\nFalse',
        },
        complexity_or_syntax:
          'Access control policies should be explicit, consistently enforced, and reviewed regularly to prevent excessive privileges.',
        practice_questions: [
          {
            q: 'What is the difference between authentication and authorization?',
            a: 'Authentication verifies who a user is, while authorization determines what the authenticated user is allowed to do.',
          },
          {
            q: 'What is the principle of least privilege?',
            a: 'Users and services should receive only the permissions necessary to perform their required tasks.',
          },
        ],
      },
      {
        slug: 'incident-response-and-security-operations',
        title: 'Incident Response and Security Operations',
        difficulty: 'Advanced',
        estimated_hours: 7,
        explanation:
          'Security Operations focuses on monitoring systems, detecting suspicious activity, investigating incidents, and coordinating responses to reduce the impact of cyber threats.',
        key_points: [
          'Security logs record events from applications and infrastructure.',
          'SIEM platforms collect and analyze security-related events.',
          'Incident response begins with preparation and detection.',
          'Containment limits the spread or impact of an incident.',
          'Eradication removes the cause of the incident.',
          'Recovery restores systems to normal operation.',
          'Post-incident reviews identify lessons and improvements.',
          'Backups and tested recovery plans support resilience.',
        ],
        code_example: {
          title: 'Simple Log Filtering',
          language: 'python',
          code: 'logs = [\n    "INFO: Login successful",\n    "WARNING: Failed login",\n    "ERROR: Database unavailable"\n]\n\nfor entry in logs:\n    if "WARNING" in entry or "ERROR" in entry:\n        print(entry)',
          output: 'WARNING: Failed login\nERROR: Database unavailable',
        },
        complexity_or_syntax:
          'Incident response uses documented procedures, evidence preservation, communication plans, and continuous improvement.',
        practice_questions: [
          {
            q: 'What is a SIEM?',
            a: 'A Security Information and Event Management system collects and analyzes security logs and events to support monitoring and detection.',
          },
          {
            q: 'What are the main stages of incident response?',
            a: 'Common stages include preparation, detection and analysis, containment, eradication, recovery, and post-incident review.',
          },
        ],
      },
    ],
    linked_career_slugs: ['cybersecurity-analyst', 'security-engineer', 'penetration-tester', 'application-security-engineer', 'cloud-security-engineer', 'soc-analyst', 'digital-forensics-analyst'],
    resources: [
      { type: 'course', title: 'Cisco Networking Academy — Introduction to Cybersecurity', url: 'https://www.netacad.com/', is_free: true },
      { type: 'course', title: 'Google Cybersecurity Certificate', url: 'https://www.coursera.org/professional-certificates/google-cybersecurity', is_free: false },
      { type: 'reference', title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', is_free: true },
      { type: 'reference', title: 'NIST Cybersecurity Framework', url: 'https://www.nist.gov/cyberframework', is_free: true },
      { type: 'practice', title: 'TryHackMe', url: 'https://tryhackme.com/', is_free: true },
      { type: 'practice', title: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security', is_free: true },
    ],
  },
  {
    slug: 'artificial-intelligence',
    name: 'Artificial Intelligence',
    kind: 'technical',
    domain: 'Computer Science',
    demand: 'High Growth',
    short_description:
      'Learn how machines can perform tasks that normally require human intelligence, including reasoning, learning, planning, perception, and natural language understanding.',
    importance: {
      summary:
        'Artificial Intelligence is used to build intelligent applications that automate decisions, recognize patterns, understand language, and solve complex problems. It provides the foundation for machine learning, generative AI, robotics, and intelligent software systems.',
      where_used: [
        'AI-powered applications',
        'Machine learning systems',
        'Natural language processing',
        'Computer vision',
        'Robotics',
        'Recommendation systems',
        'Intelligent automation',
        'AI research and development',
      ],
    },
    types: [
      {
        name: 'Narrow Artificial Intelligence',
        description: 'AI designed to perform specific tasks within a limited domain.',
        items: ['Voice Assistants', 'Recommendation Systems', 'Image Recognition', 'Chatbots', 'Fraud Detection'],
      },
      {
        name: 'Knowledge-Based AI',
        description: 'AI systems that use explicit knowledge and rules to make decisions.',
        items: ['Expert Systems', 'Rule-Based Systems', 'Knowledge Representation', 'Inference Engines'],
      },
      {
        name: 'Machine Learning-Based AI',
        description: 'AI systems that learn patterns from data rather than relying only on manually written rules.',
        items: ['Supervised Learning', 'Unsupervised Learning', 'Reinforcement Learning', 'Deep Learning'],
      },
      {
        name: 'Generative AI',
        description: 'AI systems that generate new content based on learned patterns.',
        items: ['Text Generation', 'Image Generation', 'Code Generation', 'Audio Generation', 'Large Language Models'],
      },
    ],
    topics: [
      {
        slug: 'ai-fundamentals',
        title: 'Introduction to Artificial Intelligence',
        difficulty: 'Beginner',
        estimated_hours: 5,
        explanation:
          'Artificial Intelligence is a field of computer science concerned with creating systems that can perform tasks involving reasoning, learning, planning, perception, and decision-making. AI systems may use rules, search algorithms, statistical models, or learned representations.',
        key_points: [
          'AI aims to create systems that perform intelligent tasks.',
          'An intelligent agent perceives its environment and takes actions.',
          'Rational agents choose actions that help achieve their objectives.',
          'AI can use search, knowledge representation, reasoning, and learning.',
          'Narrow AI is designed for specific tasks.',
          'Artificial General Intelligence remains a research concept rather than an established general-purpose technology.',
          'AI applications should consider accuracy, fairness, privacy, and safety.',
        ],
        code_example: {
          title: 'A Simple Rule-Based AI',
          language: 'python',
          code: 'def recommend_action(temperature):\n    if temperature > 30:\n        return "Turn on cooling"\n    return "Normal operation"\n\nprint(recommend_action(35))',
          output: 'Turn on cooling',
        },
        complexity_or_syntax:
          'A rule-based system uses explicit conditions and actions. More advanced AI systems may use search algorithms, probabilistic reasoning, or machine learning.',
        practice_questions: [
          {
            q: 'What is Artificial Intelligence?',
            a: 'AI is the field of computer science that develops systems capable of tasks such as reasoning, learning, perception, planning, and decision-making.',
          },
          {
            q: 'What is an intelligent agent?',
            a: 'An intelligent agent perceives its environment through inputs and takes actions to achieve a goal.',
          },
        ],
      },
      {
        slug: 'search-and-problem-solving',
        title: 'AI Search and Problem Solving',
        difficulty: 'Beginner',
        estimated_hours: 7,
        explanation:
          'Search algorithms explore possible states or solutions to solve problems. AI search is commonly used in pathfinding, games, planning, and puzzle-solving.',
        key_points: [
          'A search problem contains an initial state, actions, a goal test, and possibly path costs.',
          'Breadth-First Search explores states level by level.',
          'Depth-First Search explores one path deeply before backtracking.',
          'Uniform Cost Search expands the lowest-cost path first.',
          'Greedy Best-First Search uses a heuristic to estimate closeness to the goal.',
          'A* combines path cost and heuristic information.',
          'A good heuristic can reduce the number of states explored.',
          'Search performance depends on branching factor, depth, and memory usage.',
        ],
        code_example: {
          title: 'Breadth-First Search',
          language: 'python',
          code: 'from collections import deque\n\ngraph = {\n    "A": ["B", "C"],\n    "B": ["D"],\n    "C": ["E"],\n    "D": [],\n    "E": []\n}\n\nqueue = deque(["A"])\nvisited = set()\n\nwhile queue:\n    node = queue.popleft()\n    if node not in visited:\n        visited.add(node)\n        print(node)\n        queue.extend(graph[node])',
          output: 'A\nB\nC\nD\nE',
        },
        complexity_or_syntax:
          'For graph traversal, BFS typically runs in O(V + E) time and uses O(V) additional space, where V is the number of vertices and E is the number of edges.',
        practice_questions: [
          {
            q: 'What is the difference between BFS and DFS?',
            a: 'BFS explores level by level using a queue, while DFS explores deeply using a stack or recursion.',
          },
          { q: 'What is a heuristic in AI search?', a: 'A heuristic estimates the remaining cost or distance from a current state to a goal.' },
        ],
      },
      {
        slug: 'knowledge-representation-and-reasoning',
        title: 'Knowledge Representation and Reasoning',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Knowledge Representation describes how information about the world is stored in a form that an AI system can process. Reasoning uses this knowledge to derive conclusions or make decisions.',
        key_points: [
          'Knowledge can be represented using facts, rules, logic, and semantic structures.',
          'Propositional logic represents statements that are true or false.',
          'Predicate logic represents objects, properties, and relationships.',
          'Inference derives new conclusions from existing knowledge.',
          'Rule-based systems use IF-THEN rules.',
          'Semantic networks represent concepts and relationships.',
          'Knowledge bases store domain-specific information.',
          'Reasoning systems may use forward or backward chaining.',
        ],
        code_example: {
          title: 'Simple Rule-Based Reasoning',
          language: 'python',
          code: 'facts = {"has_wings", "has_feathers"}\n\nif "has_wings" in facts and "has_feathers" in facts:\n    print("Possible classification: bird")',
          output: 'Possible classification: bird',
        },
        complexity_or_syntax:
          'Rule-based reasoning applies logical conditions to known facts. Real systems require careful handling of conflicting, incomplete, or uncertain knowledge.',
        practice_questions: [
          {
            q: 'What is knowledge representation?',
            a: 'It is the process of encoding information about a domain in a form that an AI system can use for reasoning.',
          },
          {
            q: 'What is the difference between forward and backward chaining?',
            a: 'Forward chaining starts with known facts and derives conclusions; backward chaining starts with a goal and searches for facts or rules that support it.',
          },
        ],
      },
      {
        slug: 'machine-learning-introduction',
        title: 'Introduction to Machine Learning',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Machine Learning is a branch of AI that enables systems to learn patterns from data and make predictions or decisions. Instead of manually writing every rule, developers train models using examples.',
        key_points: [
          'Supervised learning uses labeled examples.',
          'Unsupervised learning discovers patterns in unlabeled data.',
          'Reinforcement learning learns through actions and rewards.',
          'Classification predicts discrete categories.',
          'Regression predicts continuous values.',
          'Clustering groups similar data points.',
          'Training data is used to fit model parameters.',
          'Validation and test data help evaluate generalization.',
          'Overfitting occurs when a model learns training data too closely.',
        ],
        code_example: {
          title: 'A Basic Machine Learning Classifier',
          language: 'python',
          code: 'from sklearn.tree import DecisionTreeClassifier\n\nX = [[1], [2], [8], [9]]\ny = [0, 0, 1, 1]\n\nmodel = DecisionTreeClassifier(random_state=42)\nmodel.fit(X, y)\n\nprint(model.predict([[3]]))',
          output: '[0]',
        },
        complexity_or_syntax:
          'A typical ML workflow includes data collection, preprocessing, feature engineering, model training, evaluation, and deployment.',
        practice_questions: [
          {
            q: 'What is the difference between classification and regression?',
            a: 'Classification predicts categories, while regression predicts numerical values.',
          },
          {
            q: 'What is overfitting?',
            a: 'Overfitting occurs when a model performs very well on training data but poorly on unseen data because it has learned noise or overly specific patterns.',
          },
        ],
      },
      {
        slug: 'natural-language-processing',
        title: 'Natural Language Processing',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Natural Language Processing enables computers to process, analyze, and generate human language. It is used in chatbots, translation, sentiment analysis, search, and text summarization.',
        key_points: [
          'Text preprocessing prepares language data for analysis.',
          'Tokenization splits text into smaller units.',
          'Stop-word removal may reduce common words in some tasks.',
          'Stemming and lemmatization normalize word forms.',
          'Bag of Words and TF-IDF represent text numerically.',
          'Word embeddings represent words as dense vectors.',
          'Transformers use attention mechanisms to model language.',
          'Large Language Models are trained to learn patterns from large text datasets.',
        ],
        code_example: {
          title: 'Basic Text Tokenization',
          language: 'python',
          code: 'text = "Artificial intelligence is useful"\ntokens = text.lower().split()\nprint(tokens)',
          output: '["artificial", "intelligence", "is", "useful"]',
        },
        complexity_or_syntax:
          'NLP pipelines often include text normalization, tokenization, numerical representation, model inference, and evaluation.',
        practice_questions: [
          { q: 'What is tokenization?', a: 'Tokenization divides text into smaller units such as words, subwords, or characters.' },
          {
            q: 'What is TF-IDF?',
            a: 'TF-IDF assigns a weight to a term based on its frequency in a document and how uncommon it is across a collection of documents.',
          },
        ],
      },
      {
        slug: 'computer-vision-and-perception',
        title: 'Computer Vision',
        difficulty: 'Advanced',
        estimated_hours: 8,
        explanation:
          'Computer Vision enables machines to interpret visual information from images and videos. It is used in object detection, image classification, medical imaging, robotics, and visual inspection.',
        key_points: [
          'Images are commonly represented as arrays of pixel values.',
          'Image preprocessing may include resizing, normalization, and augmentation.',
          'Image classification assigns a label to an image.',
          'Object detection identifies objects and their locations.',
          'Image segmentation assigns labels to image regions or pixels.',
          'Convolutional Neural Networks are widely used in visual tasks.',
          'Evaluation may use accuracy, precision, recall, and IoU.',
          'Computer vision systems can be affected by lighting, noise, and dataset bias.',
        ],
        code_example: {
          title: 'Loading an Image with OpenCV',
          language: 'python',
          code: 'import cv2\n\nimage = cv2.imread("sample.jpg")\n\nif image is not None:\n    height, width = image.shape[:2]\n    print(width, height)',
          output: 'Prints the image width and height when sample.jpg is available',
        },
        complexity_or_syntax:
          'Image processing operations depend on image dimensions, color channels, and algorithm choice. Deep learning models often require consistent input shapes.',
        practice_questions: [
          {
            q: 'What is the difference between image classification and object detection?',
            a: 'Classification assigns a label to an image, while object detection identifies multiple objects and their bounding boxes.',
          },
          {
            q: 'What is a CNN?',
            a: 'A Convolutional Neural Network is a deep learning architecture that uses convolution operations to learn spatial features from data such as images.',
          },
        ],
      },
      {
        slug: 'generative-ai-and-intelligent-agents',
        title: 'Generative AI and Intelligent Agents',
        difficulty: 'Advanced',
        estimated_hours: 8,
        explanation:
          'Generative AI creates new content such as text, images, audio, and code. Intelligent agents use models, tools, and feedback to perform tasks toward defined objectives.',
        key_points: [
          'Generative models learn patterns from training data.',
          'Large Language Models generate text based on context.',
          'Prompt engineering structures instructions for model responses.',
          'Retrieval-Augmented Generation combines model generation with retrieved information.',
          'Embeddings represent text or other data as vectors.',
          'AI agents may use tools to perform external actions.',
          'Evaluation should consider correctness, relevance, safety, and reliability.',
          'Human oversight is important for high-impact decisions.',
        ],
        code_example: {
          title: 'A Simple Retrieval-Based Answering Concept',
          language: 'python',
          code: 'documents = [\n    "Python is a programming language",\n    "SQL is used to query databases"\n]\n\nquery = "Which language queries databases?"\n\nfor document in documents:\n    if "SQL" in document:\n        print(document)',
          output: 'SQL is used to query databases',
        },
        complexity_or_syntax:
          'Generative AI applications often combine prompting, retrieval, model inference, tool integration, and evaluation. The example demonstrates simple retrieval, not a complete RAG system.',
        practice_questions: [
          {
            q: 'What is Generative AI?',
            a: 'Generative AI refers to models that create new content, such as text, images, audio, or code, based on patterns learned from data.',
          },
          {
            q: 'What is RAG?',
            a: 'Retrieval-Augmented Generation retrieves relevant external information and provides it as context to a generative model before producing an answer.',
          },
        ],
      },
    ],
    linked_career_slugs: ['ai-engineer', 'machine-learning-engineer', 'data-scientist', 'nlp-engineer', 'computer-vision-engineer', 'generative-ai-engineer', 'ai-researcher'],
    resources: [
      { type: 'course', title: 'Elements of AI', url: 'https://www.elementsofai.com/', is_free: true },
      { type: 'course', title: 'Artificial Intelligence — NPTEL', url: 'https://nptel.ac.in/', is_free: true },
      { type: 'course', title: 'Machine Learning Crash Course — Google', url: 'https://developers.google.com/machine-learning/crash-course', is_free: true },
      { type: 'documentation', title: 'Scikit-learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html', is_free: true },
      { type: 'course', title: 'Deep Learning Specialization — DeepLearning.AI', url: 'https://www.coursera.org/specializations/deep-learning', is_free: false },
      { type: 'documentation', title: 'Hugging Face Course', url: 'https://huggingface.co/learn', is_free: true },
    ],
  },
];
