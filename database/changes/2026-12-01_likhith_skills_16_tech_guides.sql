-- Seed the 16 technical & software study-guide skills into public.skills
-- Safe to re-run (idempotent upsert on slug).

insert into skills (slug, name, kind, description) values
  ('dsa', 'Data Structures & Algorithms', 'technical', 'Organizing data and solving computational problems efficiently for coding interviews, GATE CS, and product engineering.'),
  ('sql', 'SQL & Relational Databases', 'technical', 'Storing, querying, joining, and optimizing structured data in relational databases.'),
  ('python', 'Python Programming', 'language', 'High-level general-purpose programming used across backend APIs, automation, data analytics, and AI.'),
  ('oops', 'Object-Oriented Programming (OOP)', 'technical', 'Designing modular, reusable software using classes, objects, encapsulation, inheritance, polymorphism, and abstraction.'),
  ('java', 'Java Programming', 'language', 'Class-based enterprise programming language covering OOP, Collections, Streams, concurrency, and Spring Boot foundations.'),
  ('os', 'Operating Systems', 'technical', 'Process scheduling, threads, synchronization, deadlocks, virtual memory, file systems, and Linux essentials.'),
  ('cn', 'Computer Networks', 'technical', 'OSI & TCP/IP models, Data Link MAC protocols, IP addressing, routing, TCP/UDP, application protocols, and network troubleshooting.'),
  ('dbms', 'Database Management Systems', 'technical', 'ER modeling, relational algebra, normalization, ACID transactions, indexing, and NoSQL concepts.'),
  ('c', 'C Programming', 'technical', 'Procedural and systems programming covering pointers, dynamic memory management, structures, and file I/O.'),
  ('cpp', 'C++ Programming', 'technical', 'OOP, memory management, smart pointers, STL containers and algorithms, and modern C++ features.'),
  ('web-development', 'Web Development', 'technical', 'Building responsive web applications with HTML, CSS, JavaScript, React, REST APIs, database integration, and deployment.'),
  ('software-engineering', 'Software Engineering', 'technical', 'SDLC models, requirements engineering, UML design, software testing, QA, and Agile/Scrum practices.'),
  ('computer-architecture', 'Computer Architecture and Organization', 'technical', 'CPU organization, ISA and addressing modes, cache hierarchy, pipelining, DMA/I/O, and processor performance.'),
  ('cloud-computing', 'Cloud Computing', 'technical', 'Cloud service & deployment models (IaaS/PaaS/SaaS/FaaS), virtualization, containers, cloud networking, serverless, and CI/CD.'),
  ('cybersecurity', 'Cybersecurity', 'technical', 'CIA triad, cryptography, network & web app security, ethical testing, IAM, and incident response operations.'),
  ('artificial-intelligence', 'Artificial Intelligence', 'technical', 'AI search algorithms, knowledge representation, machine learning fundamentals, NLP, computer vision, and generative AI / agents.')
on conflict (slug) do update set
  name = excluded.name,
  kind = excluded.kind,
  description = excluded.description;
