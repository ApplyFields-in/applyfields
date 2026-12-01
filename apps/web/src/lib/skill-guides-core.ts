import type { SkillGuide } from './skill-guides-types';

export const CORE_SKILL_GUIDES: SkillGuide[] = [
  {
    slug: 'dsa',
    name: 'Data Structures & Algorithms',
    kind: 'technical',
    domain: 'Tech & Software',
    demand: 'Crucial',
    short_description:
      'Data Structures & Algorithms (DSA) teaches how to organize data and solve computational problems efficiently. It is essential for coding interviews, competitive programming, and writing optimized software.',
    importance: {
      summary:
        'DSA is one of the most important technical skills for Indian computer science students preparing for campus placements and software engineering roles. Product-based companies such as Google, Microsoft, Amazon, Adobe, and Flipkart commonly assess problem-solving, data structures, algorithm design, and complexity analysis during technical interviews. DSA also strengthens preparation for GATE CS and technical recruitment examinations conducted by organizations such as ISRO, DRDO, and NIC, where algorithmic concepts and data structures form part of the computer science syllabus.',
      where_used: [
        'Software Engineering',
        'Product Company Interviews',
        'Competitive Programming',
        'Backend Engineering',
        'GATE CS & PSU Technical Exams',
        'Algorithm Design',
      ],
    },
    types: [
      {
        name: 'Linear Data Structures',
        description:
          'Data structures that organize elements sequentially. They are useful when data must be traversed, inserted, deleted, or accessed in an ordered manner.',
        items: ['Arrays', 'Strings', 'Linked Lists', 'Stacks', 'Queues'],
      },
      {
        name: 'Non-Linear Data Structures',
        description:
          'Structures that represent hierarchical or interconnected relationships. They are useful for searching, indexing, and modeling networks.',
        items: ['Trees', 'Binary Search Trees', 'Heaps', 'Graphs', 'Tries'],
      },
      {
        name: 'Algorithmic Techniques',
        description:
          'Reusable approaches for solving computational problems efficiently by reducing time or space complexity.',
        items: [
          'Searching',
          'Sorting',
          'Recursion',
          'Greedy Algorithms',
          'Dynamic Programming',
          'Backtracking',
          'Graph Algorithms',
        ],
      },
    ],
    topics: [
      {
        slug: 'arrays-strings-and-hashing',
        title: 'Arrays, Strings & Hashing',
        difficulty: 'Beginner',
        estimated_hours: 12,
        explanation:
          'Arrays store elements in indexed positions, while strings represent sequences of characters. Hash tables use hash functions to support efficient average-case insertion, lookup, and deletion. These concepts form the foundation of many coding interview problems.',
        key_points: [
          'Array indexing takes O(1) time.',
          'Searching an unsorted array takes O(n) time.',
          'Hash tables provide O(1) average-case lookup.',
          'Strings are commonly used in palindrome, anagram, and substring problems.',
          'Two-pointer and sliding-window techniques often optimize array and string problems.',
        ],
        code_example: {
          title: 'Two Sum Using a Hash Map',
          language: 'python',
          code: 'def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        complement = target - x\n        if complement in seen:\n            return [seen[complement], i]\n        seen[x] = i\n    return []\n\nprint(two_sum([2, 7, 11, 15], 9))',
          output: '[0, 1]',
        },
        complexity_or_syntax: 'Time: O(n) average | Space: O(n)',
        practice_questions: [
          {
            q: 'Find whether an array contains duplicate elements.',
            a: 'Insert each element into a set. If an element is already present, a duplicate exists. Average time complexity is O(n).',
          },
          {
            q: 'Check whether two strings are anagrams.',
            a: 'Compare character frequencies using a dictionary or frequency array.',
          },
        ],
      },
      {
        slug: 'linked-lists-stacks-and-queues',
        title: 'Linked Lists, Stacks & Queues',
        difficulty: 'Beginner',
        estimated_hours: 10,
        explanation:
          'Linked lists store elements in nodes connected by references. Stacks follow Last In, First Out (LIFO), while queues follow First In, First Out (FIFO). These structures are useful for managing sequential operations and implementing algorithms.',
        key_points: [
          'A linked list node stores data and a reference to another node.',
          'Inserting at the head of a linked list takes O(1) time.',
          'A stack supports push and pop operations.',
          'A queue supports enqueue and dequeue operations.',
          'Stacks are used in expression evaluation and recursion.',
          'Queues are used in scheduling and breadth-first search.',
        ],
        code_example: {
          title: 'Stack Using a Python List',
          language: 'python',
          code: 'stack = []\nstack.append(10)\nstack.append(20)\nstack.append(30)\nprint(stack.pop())\nprint(stack)',
          output: '30\n[10, 20]',
        },
        complexity_or_syntax: 'Stack append/pop: O(1) amortized | Space: O(n)',
        practice_questions: [
          {
            q: 'Check whether brackets in an expression are balanced.',
            a: 'Push opening brackets onto a stack and match each closing bracket with the most recent opening bracket.',
          },
          {
            q: 'Implement a queue efficiently in Python.',
            a: 'Use collections.deque with append() and popleft(), both O(1) operations.',
          },
        ],
      },
      {
        slug: 'searching-and-sorting',
        title: 'Searching & Sorting Algorithms',
        difficulty: 'Beginner',
        estimated_hours: 12,
        explanation:
          'Searching algorithms locate elements in a collection, while sorting algorithms arrange elements in a specific order. Understanding their time and space complexity helps select an appropriate algorithm for a problem.',
        key_points: [
          'Linear search works on sorted and unsorted collections.',
          'Binary search requires sorted data or a suitable monotonic search space.',
          'Binary search runs in O(log n) time.',
          'Merge sort runs in O(n log n) time.',
          'Quicksort has O(n log n) average time and O(n²) worst-case time.',
          "Python's sorted() uses Timsort.",
        ],
        code_example: {
          title: 'Binary Search',
          language: 'python',
          code: 'def binary_search(arr, target):\n    left, right = 0, len(arr) - 1\n    while left <= right:\n        mid = left + (right - left) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1\n\nprint(binary_search([1, 3, 5, 7, 9], 7))',
          output: '3',
        },
        complexity_or_syntax: 'Time: O(log n) | Space: O(1)',
        practice_questions: [
          {
            q: 'Find the first occurrence of an element in a sorted array.',
            a: 'Modify binary search to continue searching the left half after finding the target.',
          },
          {
            q: 'Sort an array using merge sort.',
            a: 'Divide the array into halves, recursively sort them, and merge the sorted halves.',
          },
        ],
      },
      {
        slug: 'recursion-and-backtracking',
        title: 'Recursion & Backtracking',
        difficulty: 'Intermediate',
        estimated_hours: 12,
        explanation:
          'Recursion solves a problem by calling a function on smaller instances of the same problem. Backtracking explores possible choices and reverses a choice when it cannot lead to a valid solution.',
        key_points: [
          'Every recursive function needs a base case.',
          'Recursive calls must move toward the base case.',
          'The call stack stores active function calls.',
          'Backtracking follows a choose, explore, and undo pattern.',
          'Common applications include permutations, subsets, and maze solving.',
          'Recursive solutions may require additional stack space.',
        ],
        code_example: {
          title: 'Generate All Subsets',
          language: 'python',
          code: 'def subsets(nums):\n    result = []\n\n    def backtrack(index, path):\n        result.append(path.copy())\n        for i in range(index, len(nums)):\n            path.append(nums[i])\n            backtrack(i + 1, path)\n            path.pop()\n\n    backtrack(0, [])\n    return result\n\nprint(subsets([1, 2]))',
          output: '[[], [1], [1, 2], [2]]',
        },
        complexity_or_syntax: 'Time: O(n × 2^n) | Output space: O(n × 2^n)',
        practice_questions: [
          {
            q: 'Generate all permutations of a list.',
            a: 'Use backtracking to select an unused element, recurse, and undo the selection.',
          },
          {
            q: 'Solve the N-Queens problem.',
            a: 'Place queens row by row and backtrack whenever a placement conflicts with an existing queen.',
          },
        ],
      },
      {
        slug: 'trees-and-binary-search-trees',
        title: 'Trees & Binary Search Trees',
        difficulty: 'Intermediate',
        estimated_hours: 14,
        explanation:
          'A tree is a hierarchical data structure consisting of nodes connected by edges. A binary tree allows each node to have at most two children. A Binary Search Tree (BST) maintains an ordering property that supports efficient searching when balanced.',
        key_points: [
          'The root is the topmost node of a tree.',
          'Leaf nodes have no children.',
          'Inorder traversal of a BST produces sorted values.',
          'Tree traversals include preorder, inorder, postorder, and level order.',
          'Balanced BST operations take O(log n) time.',
          'An unbalanced BST can have O(n) search, insertion, and deletion.',
        ],
        code_example: {
          title: 'Inorder Traversal of a Binary Tree',
          language: 'python',
          code: "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.left = None\n        self.right = None\n\ndef inorder(root):\n    if root is None:\n        return\n    inorder(root.left)\n    print(root.value, end=' ')\n    inorder(root.right)\n\nroot = Node(2)\nroot.left = Node(1)\nroot.right = Node(3)\ninorder(root)",
          output: '1 2 3',
        },
        complexity_or_syntax: 'Time: O(n) | Auxiliary space: O(h), where h is tree height',
        practice_questions: [
          {
            q: 'Find the maximum depth of a binary tree.',
            a: 'Use recursion: depth is 1 plus the maximum depth of the left and right subtrees.',
          },
          {
            q: 'Check whether a binary tree is a valid BST.',
            a: 'Use recursive lower and upper bounds to verify that every node satisfies the BST ordering rules.',
          },
        ],
      },
      {
        slug: 'heaps-and-graphs',
        title: 'Heaps & Graph Algorithms',
        difficulty: 'Advanced',
        estimated_hours: 18,
        explanation:
          'Heaps efficiently retrieve the minimum or maximum element, while graphs represent relationships between entities using vertices and edges. Graph algorithms solve problems involving connectivity, shortest paths, and traversal.',
        key_points: [
          'A binary heap is commonly implemented using an array.',
          'A min-heap provides O(1) access to the minimum element.',
          'Heap insertion and removal take O(log n) time.',
          'Graphs can be represented using adjacency lists or adjacency matrices.',
          'BFS explores a graph level by level.',
          'DFS explores paths deeply before backtracking.',
          "Dijkstra's algorithm finds shortest paths with non-negative edge weights.",
        ],
        code_example: {
          title: 'Breadth-First Search (BFS)',
          language: 'python',
          code: 'from collections import deque\n\ndef bfs(graph, start):\n    visited = {start}\n    queue = deque([start])\n    order = []\n\n    while queue:\n        node = queue.popleft()\n        order.append(node)\n        for neighbor in graph[node]:\n            if neighbor not in visited:\n                visited.add(neighbor)\n                queue.append(neighbor)\n    return order\n\ngraph = {1: [2, 3], 2: [4], 3: [], 4: []}\nprint(bfs(graph, 1))',
          output: '[1, 2, 3, 4]',
        },
        complexity_or_syntax: 'BFS: O(V + E) time | O(V) space',
        practice_questions: [
          {
            q: 'Find the shortest path in an unweighted graph.',
            a: 'Use BFS from the source and record the distance when each vertex is first visited.',
          },
          {
            q: 'Find the K largest elements in an array.',
            a: 'Maintain a min-heap of size K and replace its minimum when a larger element is found.',
          },
        ],
      },
      {
        slug: 'dynamic-programming-and-greedy-algorithms',
        title: 'Dynamic Programming & Greedy Algorithms',
        difficulty: 'Advanced',
        estimated_hours: 20,
        explanation:
          'Dynamic Programming (DP) solves problems with overlapping subproblems and optimal substructure by storing previously computed results. Greedy algorithms make locally optimal choices and are correct only when the problem has the required greedy-choice property.',
        key_points: [
          'Memoization stores results of recursive subproblems.',
          'Tabulation builds answers iteratively.',
          'DP can reduce repeated computation in Fibonacci and knapsack problems.',
          'Greedy algorithms do not work for every optimization problem.',
          'Activity selection and minimum spanning tree algorithms use greedy strategies.',
          'State definition and transition rules are central to DP.',
        ],
        code_example: {
          title: 'Fibonacci Using Dynamic Programming',
          language: 'python',
          code: 'def fibonacci(n):\n    if n <= 1:\n        return n\n\n    dp = [0] * (n + 1)\n    dp[1] = 1\n\n    for i in range(2, n + 1):\n        dp[i] = dp[i - 1] + dp[i - 2]\n\n    return dp[n]\n\nprint(fibonacci(10))',
          output: '55',
        },
        complexity_or_syntax: 'Time: O(n) | Space: O(n)',
        practice_questions: [
          {
            q: 'Find the minimum number of coins required to make a target amount.',
            a: 'Use DP over amounts, considering each coin and storing the minimum number of coins needed for each amount.',
          },
          {
            q: 'Select the maximum number of non-overlapping activities.',
            a: 'Sort activities by finishing time and repeatedly select the next activity that starts after the last selected activity finishes.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'backend-developer', 'competitive-programmer', 'full-stack-developer'],
    resources: [
      { type: 'platform', title: 'Striver A2Z DSA Sheet', url: 'https://takeuforward.org', is_free: true },
      { type: 'platform', title: 'GeeksforGeeks DSA', url: 'https://www.geeksforgeeks.org/data-structures/', is_free: true },
      { type: 'platform', title: 'LeetCode', url: 'https://leetcode.com', is_free: false },
      { type: 'platform', title: 'HackerRank', url: 'https://www.hackerrank.com', is_free: true },
      { type: 'platform', title: 'Visualgo', url: 'https://visualgo.net', is_free: true },
    ],
  },
  {
    slug: 'sql',
    name: 'SQL & Relational Databases',
    kind: 'technical',
    domain: 'Tech & Software',
    demand: 'Crucial',
    short_description:
      'SQL (Structured Query Language) is used to store, retrieve, update, and manage data in relational databases. It is a core skill for software development, data analytics, backend engineering, and database administration.',
    importance: {
      summary:
        'SQL is an essential skill for Indian engineering students preparing for campus placements, software engineering interviews, and data-related careers. Product companies and IT service companies commonly assess SQL queries, joins, aggregation, normalization, and database concepts during technical interviews. SQL is widely used in backend applications, business intelligence, data engineering, and analytics roles. Database concepts are also relevant to GATE CS and technical recruitment examinations conducted by organizations such as ISRO, DRDO, and NIC.',
      where_used: [
        'Backend Engineering',
        'Data Analytics',
        'Data Engineering',
        'Database Administration',
        'Product Company Interviews',
        'GATE CS & PSU Technical Exams',
      ],
    },
    types: [
      {
        name: 'Data Definition Language (DDL)',
        description:
          'DDL commands define and modify database structures such as tables, schemas, and indexes. Use them when creating or changing database objects.',
        items: ['CREATE', 'ALTER', 'DROP', 'TRUNCATE'],
      },
      {
        name: 'Data Manipulation Language (DML)',
        description: 'DML commands insert, update, and delete records in database tables.',
        items: ['INSERT', 'UPDATE', 'DELETE'],
      },
      {
        name: 'Data Query Language (DQL)',
        description: 'DQL is commonly used to describe commands that retrieve data from a database.',
        items: ['SELECT', 'WHERE', 'ORDER BY', 'GROUP BY', 'HAVING'],
      },
      {
        name: 'Data Control Language (DCL)',
        description: 'DCL commands manage database permissions and access privileges.',
        items: ['GRANT', 'REVOKE'],
      },
      {
        name: 'Transaction Control Language (TCL)',
        description: 'TCL commands control transactions and help maintain data consistency.',
        items: ['COMMIT', 'ROLLBACK', 'SAVEPOINT'],
      },
    ],
    topics: [
      {
        slug: 'sql-basics-and-table-operations',
        title: 'SQL Basics & Table Operations',
        difficulty: 'Beginner',
        estimated_hours: 8,
        explanation:
          'SQL is a standard language for working with relational databases. A database stores information in tables containing rows and columns. SQL commands allow you to create tables, insert records, retrieve data, and modify database structures.',
        key_points: [
          'A table contains rows and columns.',
          'CREATE TABLE creates a table.',
          'INSERT adds records to a table.',
          'SELECT retrieves data.',
          'UPDATE modifies existing records.',
          'DELETE removes selected records.',
          'A primary key uniquely identifies each row.',
        ],
        code_example: {
          title: 'Create a Table and Insert Records',
          language: 'sql',
          code: "CREATE TABLE Students (\n  student_id INT PRIMARY KEY,\n  name VARCHAR(100),\n  age INT\n);\n\nINSERT INTO Students (student_id, name, age)\nVALUES (1, 'Ravi', 20), (2, 'Anu', 21);\n\nSELECT * FROM Students;",
          output: 'student_id | name | age\n1 | Ravi | 20\n2 | Anu | 21',
        },
        complexity_or_syntax: 'CREATE TABLE, INSERT INTO, SELECT, UPDATE, DELETE',
        practice_questions: [
          {
            q: 'Create an Employees table with employee_id, name, and salary.',
            a: 'Use CREATE TABLE with suitable data types and define employee_id as the primary key.',
          },
          {
            q: 'Insert a new employee record.',
            a: 'Use INSERT INTO Employees (employee_id, name, salary) VALUES (...).',
          },
        ],
      },
      {
        slug: 'filtering-sorting-and-aggregation',
        title: 'Filtering, Sorting & Aggregate Functions',
        difficulty: 'Beginner',
        estimated_hours: 10,
        explanation:
          'SQL filtering and aggregation help retrieve meaningful information from large datasets. WHERE filters individual rows, ORDER BY sorts results, and aggregate functions calculate values such as totals, averages, and counts.',
        key_points: [
          'WHERE filters rows before grouping.',
          'ORDER BY sorts query results.',
          'COUNT() counts rows or non-NULL values.',
          'SUM() calculates totals.',
          'AVG() calculates averages.',
          'GROUP BY creates groups for aggregation.',
          'HAVING filters grouped results.',
        ],
        code_example: {
          title: 'Find Departments with Average Salary Above 50000',
          language: 'sql',
          code: 'SELECT department, AVG(salary) AS average_salary\nFROM Employees\nWHERE salary > 0\nGROUP BY department\nHAVING AVG(salary) > 50000\nORDER BY average_salary DESC;',
          output: 'Returns departments whose average salary exceeds 50000, sorted from highest to lowest average.',
        },
        complexity_or_syntax: 'WHERE → GROUP BY → HAVING → ORDER BY',
        practice_questions: [
          {
            q: 'Find the highest salary in an Employees table.',
            a: 'Use SELECT MAX(salary) FROM Employees.',
          },
          {
            q: 'Count employees in each department.',
            a: 'Use SELECT department, COUNT(*) FROM Employees GROUP BY department.',
          },
        ],
      },
      {
        slug: 'joins-and-subqueries',
        title: 'SQL Joins & Subqueries',
        difficulty: 'Intermediate',
        estimated_hours: 12,
        explanation:
          'Joins combine related data from multiple tables using matching columns. Subqueries are queries nested inside another SQL statement and can be used for filtering, comparison, and calculations.',
        key_points: [
          'INNER JOIN returns matching rows from both tables.',
          'LEFT JOIN returns all rows from the left table and matching rows from the right.',
          'RIGHT JOIN returns all rows from the right table and matching rows from the left.',
          'FULL OUTER JOIN returns matched and unmatched rows from both tables where supported.',
          'A subquery can appear in WHERE, FROM, or SELECT.',
          'EXISTS checks whether a subquery returns rows.',
          'Table aliases make queries easier to read.',
        ],
        code_example: {
          title: 'Join Employees with Departments',
          language: 'sql',
          code: 'SELECT e.name, d.department_name\nFROM Employees AS e\nINNER JOIN Departments AS d\n  ON e.department_id = d.department_id;',
          output: 'Returns employee names with their matching department names.',
        },
        complexity_or_syntax: 'JOIN ... ON | WHERE ... (subquery)',
        practice_questions: [
          {
            q: 'Find employees who do not belong to any department.',
            a: "Use LEFT JOIN and filter rows where the department table's matching key is NULL.",
          },
          {
            q: 'Find employees earning more than the average salary.',
            a: 'Compare salary with a scalar subquery: SELECT AVG(salary) FROM Employees.',
          },
        ],
      },
      {
        slug: 'constraints-and-normalization',
        title: 'Constraints & Database Normalization',
        difficulty: 'Intermediate',
        estimated_hours: 10,
        explanation:
          'Constraints enforce rules on stored data, while normalization organizes relational tables to reduce unnecessary duplication and update anomalies. These concepts are important for designing reliable databases.',
        key_points: [
          'PRIMARY KEY uniquely identifies each row and cannot contain NULL.',
          'FOREIGN KEY maintains referential integrity.',
          'UNIQUE prevents duplicate values in a constrained column or column combination.',
          'NOT NULL prevents NULL values.',
          'CHECK validates a condition where supported.',
          '1NF requires atomic values and no repeating groups.',
          '2NF removes partial dependencies on candidate keys.',
          '3NF removes transitive dependencies of non-key attributes.',
        ],
        code_example: {
          title: 'Create a Table with Constraints',
          language: 'sql',
          code: 'CREATE TABLE Departments (\n  department_id INT PRIMARY KEY,\n  department_name VARCHAR(100) UNIQUE\n);\n\nCREATE TABLE Employees (\n  employee_id INT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  salary DECIMAL(10, 2) CHECK (salary >= 0),\n  department_id INT,\n  FOREIGN KEY (department_id)\n    REFERENCES Departments(department_id)\n);',
          output: 'Creates related tables with primary key, unique, not-null, check, and foreign-key constraints.',
        },
        complexity_or_syntax: 'PRIMARY KEY | FOREIGN KEY | UNIQUE | NOT NULL | CHECK',
        practice_questions: [
          {
            q: 'What is the difference between a primary key and a foreign key?',
            a: 'A primary key uniquely identifies rows in its table. A foreign key references a key in another or the same table to maintain referential integrity.',
          },
          {
            q: 'Why is normalization used?',
            a: 'It reduces data redundancy and helps prevent insertion, update, and deletion anomalies.',
          },
        ],
      },
      {
        slug: 'indexes-and-query-optimization',
        title: 'Indexes & Query Optimization',
        difficulty: 'Intermediate',
        estimated_hours: 12,
        explanation:
          'Indexes are database structures that can speed up data retrieval by helping the database locate rows without scanning every row. Query optimization involves writing and analyzing queries to improve performance.',
        key_points: [
          'Indexes can improve filtering, joining, and sorting performance.',
          'Indexes require additional storage.',
          'INSERT, UPDATE, and DELETE may become slower because indexes must be maintained.',
          'A B-tree index is common in relational database systems.',
          "EXPLAIN helps inspect a query's execution plan.",
          'Avoid selecting unnecessary columns.',
          'Index columns used frequently in selective filters and joins, after examining workload.',
        ],
        code_example: {
          title: 'Create an Index and Inspect a Query',
          language: 'sql',
          code: 'CREATE INDEX idx_employees_department\nON Employees(department_id);\n\nEXPLAIN\nSELECT employee_id, name\nFROM Employees\nWHERE department_id = 10;',
          output: "Creates an index on department_id and displays the database's query execution plan.",
        },
        complexity_or_syntax: 'CREATE INDEX | EXPLAIN | execution plan',
        practice_questions: [
          {
            q: 'Why can an index improve SELECT performance?',
            a: 'It can reduce the amount of data the database must scan to locate matching rows.',
          },
          {
            q: 'Can adding indexes always improve database performance?',
            a: 'No. Indexes consume storage and add maintenance overhead to data modifications.',
          },
        ],
      },
      {
        slug: 'transactions-and-acid-properties',
        title: 'Transactions & ACID Properties',
        difficulty: 'Advanced',
        estimated_hours: 8,
        explanation:
          'A transaction is a logical unit of database work. ACID properties help ensure reliable transaction processing, especially when multiple operations must succeed or fail together.',
        key_points: [
          'Atomicity means a transaction succeeds completely or is rolled back.',
          'Consistency preserves database rules and constraints.',
          'Isolation controls how concurrent transactions interact.',
          "Durability means committed changes persist according to the database's guarantees.",
          "COMMIT makes a transaction's changes permanent.",
          'ROLLBACK undoes uncommitted changes.',
          'Savepoints allow partial rollback within a transaction.',
        ],
        code_example: {
          title: 'Transfer Money Using a Transaction',
          language: 'sql',
          code: 'BEGIN;\n\nUPDATE Accounts\nSET balance = balance - 1000\nWHERE account_id = 1;\n\nUPDATE Accounts\nSET balance = balance + 1000\nWHERE account_id = 2;\n\nCOMMIT;',
          output: 'Both balance updates are committed together if the transaction succeeds.',
        },
        complexity_or_syntax: 'BEGIN / START TRANSACTION | COMMIT | ROLLBACK',
        practice_questions: [
          {
            q: 'What happens if a transaction fails before COMMIT?',
            a: 'The transaction can be rolled back so its uncommitted changes are not applied.',
          },
          {
            q: 'Explain the four ACID properties.',
            a: 'Atomicity, Consistency, Isolation, and Durability describe the reliability guarantees of transaction processing.',
          },
        ],
      },
      {
        slug: 'advanced-sql-window-functions-and-cte',
        title: 'Window Functions, CTEs & Advanced SQL',
        difficulty: 'Advanced',
        estimated_hours: 14,
        explanation:
          'Window functions calculate values across related rows without collapsing them into a single row per group. Common Table Expressions (CTEs) create named temporary result sets that improve query readability and can support recursive queries.',
        key_points: [
          'ROW_NUMBER() assigns a sequential number within a window.',
          'RANK() assigns ranks and leaves gaps after ties.',
          'DENSE_RANK() assigns ranks without gaps after ties.',
          'PARTITION BY divides rows into independent groups.',
          'ORDER BY inside OVER() defines window ordering.',
          'A CTE is introduced using WITH.',
          'Recursive CTEs can represent hierarchical relationships where supported.',
        ],
        code_example: {
          title: 'Rank Employees by Salary Within Each Department',
          language: 'sql',
          code: 'SELECT\n  name,\n  department_id,\n  salary,\n  DENSE_RANK() OVER (\n    PARTITION BY department_id\n    ORDER BY salary DESC\n  ) AS salary_rank\nFROM Employees;',
          output: 'Returns each employee with a salary rank within their department. Employees with equal salaries receive the same rank.',
        },
        complexity_or_syntax: 'WITH ... AS (...) | OVER (PARTITION BY ... ORDER BY ...)',
        practice_questions: [
          {
            q: 'Find the second-highest distinct salary.',
            a: 'Use DENSE_RANK() over salary in descending order and select rows with rank 2, or use a suitable subquery.',
          },
          {
            q: 'Find the top three salaries in each department.',
            a: 'Use DENSE_RANK() or ROW_NUMBER() partitioned by department_id and filter the rank in an outer query.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'backend-developer', 'data-analyst', 'data-engineer', 'database-administrator'],
    resources: [
      { type: 'platform', title: 'W3Schools SQL Tutorial', url: 'https://www.w3schools.com/sql/', is_free: true },
      { type: 'platform', title: 'SQLBolt Interactive Lessons', url: 'https://sqlbolt.com/', is_free: true },
      { type: 'platform', title: 'GeeksforGeeks SQL', url: 'https://www.geeksforgeeks.org/sql/', is_free: true },
      { type: 'platform', title: 'LeetCode Database Problems', url: 'https://leetcode.com/problemset/database/', is_free: true },
      { type: 'platform', title: 'PostgreSQL Documentation', url: 'https://www.postgresql.org/docs/', is_free: true },
    ],
  },
  {
    slug: 'python',
    name: 'Python Programming',
    kind: 'language',
    domain: 'Tech & Software',
    demand: 'Crucial',
    short_description:
      'Python is a high-level, general-purpose programming language known for its readable syntax and extensive ecosystem. It is widely used in software development, automation, data science, artificial intelligence, and backend development.',
    importance: {
      summary:
        'Python is a valuable programming skill for Indian engineering students preparing for campus placements, software development roles, and AI/ML careers. Its simple syntax makes it suitable for learning programming fundamentals and implementing DSA solutions. Python is widely used in startups, product companies, data analytics teams, and AI research. It is also useful for technical interviews, automation tasks, scripting, and building applications with frameworks such as Django, Flask, and FastAPI.',
      where_used: [
        'Software Development',
        'Data Science & Analytics',
        'Artificial Intelligence & Machine Learning',
        'Backend Engineering',
        'Automation & Scripting',
        'Competitive Programming',
        'Research & Scientific Computing',
      ],
    },
    types: [
      {
        name: 'Core Python Programming',
        description: 'Fundamental language features used to write programs, handle data, and control execution.',
        items: ['Variables', 'Data Types', 'Operators', 'Conditional Statements', 'Loops', 'Input and Output'],
      },
      {
        name: 'Python Data Structures',
        description: 'Built-in collections used to store, organize, and manipulate data efficiently.',
        items: ['Lists', 'Tuples', 'Sets', 'Dictionaries', 'Strings'],
      },
      {
        name: 'Advanced Python',
        description: 'Features that support reusable, maintainable, and efficient Python applications.',
        items: [
          'Functions',
          'Object-Oriented Programming',
          'Exception Handling',
          'File Handling',
          'Iterators and Generators',
          'Decorators',
          'Modules and Packages',
        ],
      },
    ],
    topics: [
      {
        slug: 'python-basics-and-data-types',
        title: 'Python Basics & Data Types',
        difficulty: 'Beginner',
        estimated_hours: 8,
        explanation:
          'Python uses readable syntax and supports multiple data types, including integers, floating-point numbers, strings, and booleans. Variables refer to objects, and Python determines their types at runtime.',
        key_points: [
          'Python is dynamically typed.',
          'Variables do not require explicit type declarations.',
          'Common types include int, float, str, and bool.',
          'The input() function reads user input as a string.',
          'The print() function displays output.',
          'Type conversion can be performed using int(), float(), and str().',
        ],
        code_example: {
          title: 'Variables and Type Conversion',
          language: 'python',
          code: 'name = "Ravi"\nage = 20\nheight = 5.8\nis_student = True\n\nprint(name)\nprint(type(age))\nprint(int(3.9))',
          output: "Ravi\n<class 'int'>\n3",
        },
        complexity_or_syntax: 'variable = value | type(value) | int() | float() | str()',
        practice_questions: [
          { q: 'Swap two variables without using a temporary variable.', a: 'Use tuple unpacking: a, b = b, a.' },
          { q: 'Check whether a number is even or odd.', a: 'Use the modulo operator: if number % 2 == 0, the number is even.' },
        ],
      },
      {
        slug: 'control-flow-and-loops',
        title: 'Conditional Statements & Loops',
        difficulty: 'Beginner',
        estimated_hours: 8,
        explanation:
          'Control-flow statements determine which instructions execute and how often they execute. Python provides if, elif, and else for decisions, and for and while loops for repetition.',
        key_points: [
          'if executes a block when a condition is true.',
          'elif checks additional conditions.',
          'else handles the remaining case.',
          'for loops iterate over sequences and iterables.',
          'while loops continue while a condition remains true.',
          'break exits a loop.',
          'continue skips the current iteration.',
        ],
        code_example: {
          title: 'Print Numbers Using a Loop',
          language: 'python',
          code: 'for number in range(1, 6):\n    if number % 2 == 0:\n        print(number, "is even")\n    else:\n        print(number, "is odd")',
          output: '1 is odd\n2 is even\n3 is odd\n4 is even\n5 is odd',
        },
        complexity_or_syntax: 'if / elif / else | for | while | break | continue',
        practice_questions: [
          {
            q: 'Find the sum of the first n natural numbers.',
            a: 'Use a loop to accumulate numbers from 1 through n, or use n * (n + 1) // 2.',
          },
          {
            q: 'Print the multiplication table of a number.',
            a: 'Use a for loop with range(1, 11) and multiply each iteration value by the number.',
          },
        ],
      },
      {
        slug: 'python-collections-and-string-methods',
        title: 'Lists, Tuples, Sets, Dictionaries & Strings',
        difficulty: 'Beginner',
        estimated_hours: 12,
        explanation:
          'Python collections store multiple values in different ways. Lists are mutable sequences, tuples are immutable sequences, sets store unique elements, and dictionaries map keys to values. Strings represent immutable sequences of characters.',
        key_points: [
          'Lists support indexing, slicing, and modification.',
          'Tuples cannot be modified after creation.',
          'Sets store unique hashable elements.',
          'Dictionaries provide key-value mapping.',
          'Dictionary lookup is O(1) on average.',
          'Strings are immutable.',
          'List comprehensions provide concise ways to create lists.',
        ],
        code_example: {
          title: 'Count Word Frequencies',
          language: 'python',
          code: 'words = ["python", "java", "python", "sql"]\nfrequency = {}\n\nfor word in words:\n    frequency[word] = frequency.get(word, 0) + 1\n\nprint(frequency)',
          output: "{'python': 2, 'java': 1, 'sql': 1}",
        },
        complexity_or_syntax: 'list | tuple | set | dict | slicing | comprehension',
        practice_questions: [
          {
            q: 'Remove duplicates from a list.',
            a: 'Use set() when order does not matter. To preserve order, use dict.fromkeys() or a set with a loop.',
          },
          { q: 'Find the most frequent element in a list.', a: 'Count elements using a dictionary or collections.Counter.' },
        ],
      },
      {
        slug: 'functions-and-modular-programming',
        title: 'Functions, Arguments & Modules',
        difficulty: 'Intermediate',
        estimated_hours: 10,
        explanation:
          'Functions group reusable logic into named blocks. They accept arguments, may return values, and help divide programs into manageable components. Modules organize related functions and classes into reusable files.',
        key_points: [
          'Use def to define a function.',
          'return sends a value back to the caller.',
          'Default arguments provide fallback values.',
          'Keyword arguments identify parameters by name.',
          'Functions can accept *args and **kwargs.',
          'Lambda expressions create small anonymous functions.',
          'Modules can be imported using import.',
        ],
        code_example: {
          title: 'Function with Default Arguments',
          language: 'python',
          code: 'def calculate_total(price, quantity=1):\n    return price * quantity\n\nprint(calculate_total(100))\nprint(calculate_total(100, 3))',
          output: '100\n300',
        },
        complexity_or_syntax: 'def function_name(parameters): | return value | import module',
        practice_questions: [
          {
            q: 'Write a function to check whether a number is prime.',
            a: 'Test divisors from 2 through the square root of the number, handling values less than 2 separately.',
          },
          {
            q: 'What is the difference between parameters and arguments?',
            a: 'Parameters are variables defined in a function declaration; arguments are the values supplied when calling it.',
          },
        ],
      },
      {
        slug: 'object-oriented-programming-in-python',
        title: 'Object-Oriented Programming (OOP)',
        difficulty: 'Intermediate',
        estimated_hours: 12,
        explanation:
          'Object-oriented programming organizes software around classes and objects. Python supports encapsulation, inheritance, polymorphism, and abstraction through its object model and related language features.',
        key_points: [
          'A class defines a type of object.',
          'An object is an instance of a class.',
          '__init__ initializes instance attributes.',
          'self refers to the current instance by convention.',
          'Inheritance allows a class to extend another class.',
          'Polymorphism allows different objects to provide compatible behavior.',
          'Composition models relationships by combining objects.',
        ],
        code_example: {
          title: 'Class and Inheritance',
          language: 'python',
          code: 'class Animal:\n    def speak(self):\n        return "Animal sound"\n\nclass Dog(Animal):\n    def speak(self):\n        return "Bark"\n\npet = Dog()\nprint(pet.speak())',
          output: 'Bark',
        },
        complexity_or_syntax: 'class | object | __init__ | inheritance | method overriding',
        practice_questions: [
          {
            q: 'Create a BankAccount class with deposit and withdraw methods.',
            a: 'Define an account balance attribute and methods that validate and update the balance.',
          },
          {
            q: 'What is method overriding?',
            a: 'A subclass provides its own implementation of a method inherited from its parent class.',
          },
        ],
      },
      {
        slug: 'exception-and-file-handling',
        title: 'Exception Handling & File Handling',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Exception handling allows programs to respond to runtime errors without terminating unexpectedly. File handling enables reading and writing data stored in files, while context managers help manage resources safely.',
        key_points: [
          'try contains code that may raise an exception.',
          'except handles selected exceptions.',
          'else runs when no exception occurs in the try block.',
          'finally runs during normal or exceptional completion.',
          'Use with open() to manage file resources.',
          'File modes include r, w, a, and binary modes.',
          'Avoid catching overly broad exceptions without a clear reason.',
        ],
        code_example: {
          title: 'Write and Read a File',
          language: 'python',
          code: 'with open("notes.txt", "w", encoding="utf-8") as file:\n    file.write("Python programming")\n\nwith open("notes.txt", "r", encoding="utf-8") as file:\n    content = file.read()\n\nprint(content)',
          output: 'Python programming',
        },
        complexity_or_syntax: 'try / except / finally | with open(path, mode)',
        practice_questions: [
          { q: 'Handle division by zero safely.', a: 'Use try and except ZeroDivisionError around the division operation.' },
          { q: 'Count the number of lines in a text file.', a: 'Open the file using with and count its lines while iterating.' },
        ],
      },
      {
        slug: 'iterators-generators-and-decorators',
        title: 'Iterators, Generators & Decorators',
        difficulty: 'Advanced',
        estimated_hours: 12,
        explanation:
          "Iterators provide sequential access to values, generators produce values lazily, and decorators modify or extend function behavior without directly changing the function's source code. These features are useful for efficient data processing and reusable application logic.",
        key_points: [
          'An iterator implements __iter__() and __next__().',
          'Generators use yield to produce values lazily.',
          'Generators can reduce memory usage for large sequences.',
          'Decorators accept a function and return a wrapped function or another callable.',
          'functools.wraps preserves useful metadata of decorated functions.',
          'Generator expressions provide lazy iteration.',
          'Lazy evaluation can improve memory efficiency but does not guarantee faster execution.',
        ],
        code_example: {
          title: 'Generator for Square Numbers',
          language: 'python',
          code: 'def squares(limit):\n    for number in range(limit):\n        yield number * number\n\nfor value in squares(5):\n    print(value)',
          output: '0\n1\n4\n9\n16',
        },
        complexity_or_syntax: 'yield | iter() | next() | @decorator',
        practice_questions: [
          {
            q: 'Create a generator that produces even numbers up to n.',
            a: 'Iterate over the required range and yield each number that is divisible by 2.',
          },
          {
            q: "Write a decorator that prints a function's execution message.",
            a: 'Define a wrapper function inside the decorator, call the original function from it, and return the wrapper.',
          },
        ],
      },
      {
        slug: 'python-standard-library-and-practical-applications',
        title: 'Standard Library, APIs & Practical Python',
        difficulty: 'Advanced',
        estimated_hours: 14,
        explanation:
          "Python's standard library provides tools for common tasks such as JSON processing, dates, regular expressions, collections, and operating-system interactions. External libraries and frameworks extend Python for APIs, automation, data science, and backend applications.",
        key_points: [
          'json supports encoding and decoding JSON data.',
          'datetime handles dates and times.',
          're provides regular-expression operations.',
          'collections includes Counter, deque, and defaultdict.',
          'requests is a popular third-party library for HTTP requests.',
          'Flask, Django, and FastAPI are Python web frameworks.',
          'Use virtual environments to isolate project dependencies.',
        ],
        code_example: {
          title: 'Convert a Python Dictionary to JSON',
          language: 'python',
          code: 'import json\n\ndata = {\n    "name": "Ravi",\n    "skill": "Python",\n    "experience": 1\n}\n\njson_text = json.dumps(data, indent=2)\nprint(json_text)',
          output: '{\n  "name": "Ravi",\n  "skill": "Python",\n  "experience": 1\n}',
        },
        complexity_or_syntax: 'import | package.module | json.dumps() | json.loads()',
        practice_questions: [
          {
            q: 'Read a JSON file and access a field.',
            a: 'Use json.load(file) to parse the file into Python objects, then access the required dictionary key.',
          },
          {
            q: 'Make an HTTP GET request to an API.',
            a: 'Use a library such as requests, call requests.get(url), and inspect the response status and JSON data.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'backend-developer', 'data-scientist', 'machine-learning-engineer', 'automation-engineer'],
    resources: [
      { type: 'platform', title: 'Python Official Tutorial', url: 'https://docs.python.org/3/tutorial/', is_free: true },
      { type: 'platform', title: 'W3Schools Python Tutorial', url: 'https://www.w3schools.com/python/', is_free: true },
      { type: 'platform', title: 'GeeksforGeeks Python Programming', url: 'https://www.geeksforgeeks.org/python-programming-language/', is_free: true },
      { type: 'platform', title: 'HackerRank Python Practice', url: 'https://www.hackerrank.com/domains/python', is_free: true },
      { type: 'platform', title: 'Real Python', url: 'https://realpython.com/', is_free: true },
    ],
  },
  {
    slug: 'oops',
    name: 'Object-Oriented Programming (OOP)',
    kind: 'technical',
    domain: 'Tech & Software',
    demand: 'Crucial',
    short_description:
      'Object-Oriented Programming (OOP) is a programming approach that organizes code using classes and objects. It helps developers build modular, reusable, and maintainable applications using concepts such as encapsulation, inheritance, polymorphism, and abstraction.',
    importance: {
      summary:
        'OOP is a fundamental skill for Indian engineering students preparing for campus placements and software development careers. Companies frequently test OOP concepts during technical interviews, especially for Java, Python, and C++ roles. OOP is widely used in backend development, enterprise applications, Android development, and software architecture. Its concepts are also important for GATE CS and technical recruitment examinations conducted by organizations such as ISRO, DRDO, and NIC.',
      where_used: [
        'Software Engineering',
        'Java & Python Development',
        'Backend Engineering',
        'Android Development',
        'Product Company Interviews',
        'GATE CS & PSU Technical Exams',
      ],
    },
    types: [
      {
        name: 'Core OOP Concepts',
        description: 'Fundamental building blocks used to design programs around classes and objects.',
        items: ['Classes', 'Objects', 'Attributes', 'Methods', 'Constructors'],
      },
      {
        name: 'Four Pillars of OOP',
        description: 'Core principles that support reusable, flexible, and maintainable object-oriented software.',
        items: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction'],
      },
      {
        name: 'Advanced OOP Concepts',
        description: 'Additional concepts used to model relationships, manage object behavior, and design extensible applications.',
        items: ['Composition', 'Aggregation', 'Association', 'Method Overloading', 'Method Overriding', 'Interfaces', 'Abstract Classes'],
      },
    ],
    topics: [
      {
        slug: 'classes-objects-and-constructors',
        title: 'Classes, Objects & Constructors',
        difficulty: 'Beginner',
        estimated_hours: 8,
        explanation:
          'A class is a blueprint that defines attributes and methods. An object is an instance of a class. A constructor initializes an object when it is created. In Python, the __init__() method is commonly used for initialization.',
        key_points: [
          'A class defines the structure and behavior of objects.',
          'An object is an instance of a class.',
          'Attributes store object data.',
          'Methods define object behavior.',
          'The self parameter refers to the current instance in Python.',
          'Constructors initialize object state.',
          'Multiple objects can be created from one class.',
        ],
        code_example: {
          title: 'Create a Student Class',
          language: 'python',
          code: 'class Student:\n    def __init__(self, name, marks):\n        self.name = name\n        self.marks = marks\n\n    def display(self):\n        print(self.name, self.marks)\n\nstudent = Student("Ravi", 90)\nstudent.display()',
          output: 'Ravi 90',
        },
        complexity_or_syntax: 'class ClassName: | object = ClassName() | __init__()',
        practice_questions: [
          { q: 'Create a Book class with title and author attributes.', a: 'Define a class, initialize title and author using a constructor, and create an object.' },
          { q: 'What is the difference between a class and an object?', a: 'A class defines a blueprint; an object is a specific instance created from that blueprint.' },
        ],
      },
      {
        slug: 'encapsulation-and-access-modifiers',
        title: 'Encapsulation & Access Modifiers',
        difficulty: 'Beginner',
        estimated_hours: 8,
        explanation:
          'Encapsulation combines data and methods within a class and controls how internal state is accessed. Access modifiers or language-specific conventions help restrict or communicate access to class members.',
        key_points: [
          'Encapsulation protects and organizes object state.',
          'Public members can be accessed from outside the class.',
          'Private members restrict direct access according to the language.',
          'Python uses naming conventions such as _name and name mangling for __name.',
          'Java provides public, private, protected, and package-private access.',
          'Getter and setter methods can validate data access.',
          'Encapsulation improves maintainability.',
        ],
        code_example: {
          title: 'Encapsulation with a Bank Account',
          language: 'python',
          code: 'class BankAccount:\n    def __init__(self, balance):\n        self.__balance = balance\n\n    def deposit(self, amount):\n        if amount > 0:\n            self.__balance += amount\n\n    def get_balance(self):\n        return self.__balance\n\naccount = BankAccount(1000)\naccount.deposit(500)\nprint(account.get_balance())',
          output: '1500',
        },
        complexity_or_syntax: 'private members | getters | setters | access control',
        practice_questions: [
          { q: 'Why is encapsulation useful?', a: 'It controls access to internal data, supports validation, and reduces unwanted dependencies.' },
          { q: 'How can you prevent invalid account balances?', a: 'Keep the balance controlled by methods and validate every operation that changes it.' },
        ],
      },
      {
        slug: 'inheritance-and-its-types',
        title: 'Inheritance & Types of Inheritance',
        difficulty: 'Intermediate',
        estimated_hours: 10,
        explanation:
          'Inheritance allows a class to acquire or extend behavior from another class. The existing class is called the parent or base class, while the derived class is called the child or subclass. It supports code reuse and hierarchical modeling.',
        key_points: [
          'A child class can inherit attributes and methods from a parent class.',
          'Single inheritance uses one parent class.',
          'Multilevel inheritance forms a chain of classes.',
          'Hierarchical inheritance uses one parent with multiple child classes.',
          'Multiple inheritance allows a class to inherit from multiple parents in languages that support it.',
          'Python supports multiple inheritance.',
          'Inheritance represents an IS-A relationship.',
        ],
        code_example: {
          title: 'Single Inheritance',
          language: 'python',
          code: 'class Animal:\n    def eat(self):\n        print("Eating")\n\nclass Dog(Animal):\n    def bark(self):\n        print("Barking")\n\ndog = Dog()\ndog.eat()\ndog.bark()',
          output: 'Eating\nBarking',
        },
        complexity_or_syntax: 'class Child(Parent): | super() | inherited methods',
        practice_questions: [
          { q: 'What is multilevel inheritance?', a: 'A class inherits from another derived class, creating a chain such as A → B → C.' },
          { q: 'What is the difference between IS-A and HAS-A relationships?', a: 'IS-A is commonly modeled through inheritance; HAS-A is commonly modeled through composition or aggregation.' },
        ],
      },
      {
        slug: 'polymorphism-and-method-overriding',
        title: 'Polymorphism & Method Overriding',
        difficulty: 'Intermediate',
        estimated_hours: 10,
        explanation:
          'Polymorphism means that a common interface or operation can work with objects of different types. Method overriding occurs when a subclass provides its own implementation of an inherited method.',
        key_points: [
          'Polymorphism allows different objects to respond to the same operation.',
          'Method overriding is a common form of runtime polymorphism.',
          'Python supports polymorphism through duck typing.',
          'Java supports runtime polymorphism through overridden instance methods.',
          'Overloading uses the same method name with different parameter signatures in languages such as Java and C++.',
          'Python does not support traditional signature-based method overloading in the same way as Java.',
          'Polymorphism reduces coupling between code and concrete classes.',
        ],
        code_example: {
          title: 'Method Overriding',
          language: 'python',
          code: 'class Animal:\n    def sound(self):\n        return "Animal sound"\n\nclass Dog(Animal):\n    def sound(self):\n        return "Bark"\n\nclass Cat(Animal):\n    def sound(self):\n        return "Meow"\n\nfor animal in [Dog(), Cat()]:\n    print(animal.sound())',
          output: 'Bark\nMeow',
        },
        complexity_or_syntax: 'method overriding | dynamic dispatch | polymorphic behavior',
        practice_questions: [
          { q: 'Explain runtime polymorphism with an example.', a: 'A parent-type reference or common interface can invoke an overridden method whose implementation depends on the actual object.' },
          { q: 'What is method overloading?', a: 'Using the same method name with different parameter lists, supported directly in languages such as Java and C++.' },
        ],
      },
      {
        slug: 'abstraction-abstract-classes-and-interfaces',
        title: 'Abstraction, Abstract Classes & Interfaces',
        difficulty: 'Intermediate',
        estimated_hours: 10,
        explanation:
          'Abstraction exposes essential behavior while hiding implementation details. Abstract classes and interfaces define contracts that other classes can implement or extend. They help separate what an object does from how it does it.',
        key_points: [
          'Abstraction reduces unnecessary implementation details.',
          'Abstract classes can contain abstract and concrete methods.',
          'Interfaces define behavioral contracts.',
          'Python supports abstract classes through the abc module.',
          'Java classes use implements to implement interfaces.',
          'A Java class can extend one class but implement multiple interfaces.',
          'Abstraction supports flexible application design.',
        ],
        code_example: {
          title: 'Abstract Class in Python',
          language: 'python',
          code: 'from abc import ABC, abstractmethod\n\nclass Shape(ABC):\n    @abstractmethod\n    def area(self):\n        pass\n\nclass Rectangle(Shape):\n    def __init__(self, width, height):\n        self.width = width\n        self.height = height\n\n    def area(self):\n        return self.width * self.height\n\nshape = Rectangle(4, 5)\nprint(shape.area())',
          output: '20',
        },
        complexity_or_syntax: 'ABC | @abstractmethod | interface | implements',
        practice_questions: [
          { q: 'What is the difference between an abstract class and an interface?', a: 'An abstract class can provide shared state and implementation; an interface primarily defines a contract, though modern languages may allow additional behavior.' },
          { q: 'Why is abstraction important?', a: 'It hides implementation complexity and lets users interact through a clear, stable interface.' },
        ],
      },
      {
        slug: 'composition-aggregation-and-association',
        title: 'Composition, Aggregation & Association',
        difficulty: 'Advanced',
        estimated_hours: 8,
        explanation:
          "Association describes a relationship between objects. Aggregation represents a whole-part relationship where parts can exist independently. Composition represents stronger ownership, where a part's lifecycle is tied to the whole in the modeled relationship.",
        key_points: [
          'Association represents objects communicating or relating to one another.',
          'Aggregation is a weak whole-part relationship.',
          'Composition is a strong whole-part relationship.',
          'HAS-A relationships are often modeled using object references.',
          'Composition can reduce reliance on inheritance.',
          'A university may aggregate departments or students depending on the domain model.',
          'A car can be modeled as composed of components in a simplified design.',
        ],
        code_example: {
          title: 'Composition Using Objects',
          language: 'python',
          code: 'class Engine:\n    def start(self):\n        print("Engine started")\n\nclass Car:\n    def __init__(self):\n        self.engine = Engine()\n\n    def start(self):\n        self.engine.start()\n        print("Car started")\n\ncar = Car()\ncar.start()',
          output: 'Engine started\nCar started',
        },
        complexity_or_syntax: 'object references | HAS-A relationship | composition',
        practice_questions: [
          { q: 'What is the difference between composition and inheritance?', a: 'Composition builds an object using other objects; inheritance derives a class from another class.' },
          { q: 'Give an example of aggregation.', a: 'A team contains players who can exist independently of that particular team.' },
        ],
      },
      {
        slug: 'solid-principles-and-oop-design',
        title: 'SOLID Principles & OOP Design',
        difficulty: 'Advanced',
        estimated_hours: 12,
        explanation:
          'SOLID is a set of five object-oriented design principles that help create maintainable and extensible software. They guide class responsibilities, extension, substitutability, interface design, and dependency management.',
        key_points: [
          'S: Single Responsibility Principle — a class should have one reason to change.',
          'O: Open/Closed Principle — software entities should be open for extension and closed for modification.',
          'L: Liskov Substitution Principle — subtypes should be usable wherever their base types are expected.',
          'I: Interface Segregation Principle — clients should not depend on methods they do not use.',
          'D: Dependency Inversion Principle — high-level modules should depend on abstractions.',
          'Composition is often preferred when inheritance does not represent a suitable IS-A relationship.',
          'Design principles should be applied pragmatically rather than mechanically.',
        ],
        code_example: {
          title: 'Dependency Inversion with a Notification Interface',
          language: 'python',
          code: 'class Notifier:\n    def send(self, message):\n        raise NotImplementedError\n\nclass EmailNotifier(Notifier):\n    def send(self, message):\n        print("Email:", message)\n\nclass AlertService:\n    def __init__(self, notifier):\n        self.notifier = notifier\n\n    def alert(self, message):\n        self.notifier.send(message)\n\nservice = AlertService(EmailNotifier())\nservice.alert("System ready")',
          output: 'Email: System ready',
        },
        complexity_or_syntax: 'SOLID | dependency injection | interfaces | design principles',
        practice_questions: [
          { q: 'What is the Single Responsibility Principle?', a: 'A class should have one primary responsibility and one reason to change.' },
          { q: 'How does dependency injection help?', a: 'It supplies dependencies from outside a class, improving testability and reducing tight coupling.' },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'backend-developer', 'java-developer', 'python-developer', 'full-stack-developer'],
    resources: [
      { type: 'platform', title: 'W3Schools OOP Tutorial', url: 'https://www.w3schools.com/python/python_classes.asp', is_free: true },
      { type: 'platform', title: 'GeeksforGeeks OOP Concepts', url: 'https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/', is_free: true },
      { type: 'platform', title: 'Oracle Java Tutorials', url: 'https://docs.oracle.com/javase/tutorial/java/concepts/', is_free: true },
      { type: 'platform', title: 'Python Official Documentation', url: 'https://docs.python.org/3/tutorial/classes.html', is_free: true },
    ],
  },
  {
    slug: 'java',
    name: 'Java Programming',
    kind: 'language',
    domain: 'Tech & Software',
    demand: 'Crucial',
    short_description:
      'Java is a general-purpose, class-based programming language designed for portability, reliability, and object-oriented development. It is widely used in enterprise applications, backend systems, Android development, and large-scale software platforms.',
    importance: {
      summary:
        'Java is a highly relevant programming language for Indian engineering students preparing for campus placements and software development jobs. Many IT service companies and product organizations use Java for enterprise systems, backend services, and application development. Java is frequently used in technical interviews to assess programming fundamentals, OOP, collections, exception handling, multithreading, and DSA. Its platform-independent execution model and mature ecosystem make it valuable for enterprise backend engineering and Spring Boot development.',
      where_used: [
        'Backend Engineering',
        'Enterprise Application Development',
        'Spring Boot Development',
        'Android Development',
        'Product Company Interviews',
        'Campus Placements',
        'GATE CS Programming Fundamentals',
      ],
    },
    types: [
      {
        name: 'Core Java',
        description: 'Fundamental language features used to write Java programs and understand its execution model.',
        items: ['Java Syntax', 'Variables and Data Types', 'Operators', 'Conditional Statements', 'Loops', 'Arrays', 'Strings'],
      },
      {
        name: 'Object-Oriented Java',
        description: 'Object-oriented concepts used to organize Java applications into classes, objects, and reusable components.',
        items: ['Classes and Objects', 'Constructors', 'Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction', 'Interfaces'],
      },
      {
        name: 'Advanced Java',
        description: 'Features and APIs used to build robust, concurrent, and database-connected applications.',
        items: ['Collections Framework', 'Exception Handling', 'Generics', 'Multithreading', 'JDBC', 'Streams API', 'Spring Boot'],
      },
    ],
    topics: [
      {
        slug: 'java-basics-and-program-structure',
        title: 'Java Basics & Program Structure',
        difficulty: 'Beginner',
        estimated_hours: 10,
        explanation:
          'Java programs are organized using classes and methods. Java source code is compiled into bytecode, which runs on the Java Virtual Machine (JVM). This enables Java bytecode to execute on different platforms with compatible JVM implementations.',
        key_points: [
          'Java is statically typed.',
          'A Java program commonly begins execution from the main method.',
          'The compiler converts source code into bytecode.',
          'The JVM executes Java bytecode.',
          'Primitive types include int, double, char, and boolean.',
          'String is a class, not a primitive type.',
          'Java statements generally end with a semicolon.',
        ],
        code_example: {
          title: 'Hello World in Java',
          language: 'java',
          code: 'public class Main {\n    public static void main(String[] args) {\n        String name = "Ravi";\n        int age = 20;\n        System.out.println(name);\n        System.out.println(age);\n    }\n}',
          output: 'Ravi\n20',
        },
        complexity_or_syntax: 'class Main | public static void main(String[] args) | System.out.println()',
        practice_questions: [
          {
            q: 'What is the difference between JDK, JRE, and JVM?',
            a: 'JVM executes bytecode, JRE traditionally provides the JVM and runtime libraries, and JDK provides development tools including the compiler. Modern Java distributions may package these components differently.',
          },
          {
            q: 'Why is Java called platform-independent?',
            a: 'Java source code can be compiled into bytecode that runs on compatible JVM implementations across different platforms.',
          },
        ],
      },
      {
        slug: 'java-control-flow-arrays-and-strings',
        title: 'Control Flow, Arrays & Strings',
        difficulty: 'Beginner',
        estimated_hours: 10,
        explanation:
          'Control-flow statements determine program execution, while arrays store multiple values of the same type. Strings represent text and provide methods for searching, comparing, and transforming character sequences.',
        key_points: [
          'if, else, and switch support conditional execution.',
          'for, while, and do-while support repetition.',
          'Arrays have a fixed length after creation.',
          'Array indexing starts at zero.',
          'String objects are immutable.',
          'Use equals() to compare String contents.',
          'StringBuilder is useful for repeated string modifications.',
        ],
        code_example: {
          title: 'Find the Largest Element in an Array',
          language: 'java',
          code: 'public class Main {\n    public static void main(String[] args) {\n        int[] numbers = {10, 25, 7, 40, 15};\n        int largest = numbers[0];\n\n        for (int number : numbers) {\n            if (number > largest) {\n                largest = number;\n            }\n        }\n\n        System.out.println(largest);\n    }\n}',
          output: '40',
        },
        complexity_or_syntax: 'Time: O(n) | Space: O(1) auxiliary',
        practice_questions: [
          { q: 'Reverse a string in Java.', a: 'Use StringBuilder.reverse() or convert the string to a character array and swap characters.' },
          { q: 'Find the second-largest distinct element in an array.', a: 'Track the largest and second-largest distinct values in a single traversal.' },
        ],
      },
      {
        slug: 'java-oop-classes-and-inheritance',
        title: 'Classes, Objects & Inheritance',
        difficulty: 'Intermediate',
        estimated_hours: 12,
        explanation:
          'Java uses classes and objects to model data and behavior. Constructors initialize objects, inheritance enables code reuse, and interfaces define contracts that classes can implement.',
        key_points: [
          'A class defines fields and methods.',
          'Objects are created using the new keyword.',
          'Constructors initialize object state.',
          'Java supports single class inheritance.',
          'A class can implement multiple interfaces.',
          'super refers to parent-class members or constructors.',
          'this refers to the current object.',
        ],
        code_example: {
          title: 'Inheritance in Java',
          language: 'java',
          code: 'class Animal {\n    void sound() {\n        System.out.println("Animal sound");\n    }\n}\n\nclass Dog extends Animal {\n    void bark() {\n        System.out.println("Bark");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Dog dog = new Dog();\n        dog.sound();\n        dog.bark();\n    }\n}',
          output: 'Animal sound\nBark',
        },
        complexity_or_syntax: 'class | new | extends | implements | super | this',
        practice_questions: [
          {
            q: 'What is the difference between an abstract class and an interface in Java?',
            a: 'An abstract class can contain instance state, constructors, and implemented methods. An interface defines a contract and can also provide default, static, and private methods in modern Java.',
          },
          {
            q: 'Can Java support multiple inheritance?',
            a: 'Java does not allow a class to extend multiple classes, but it allows a class to implement multiple interfaces.',
          },
        ],
      },
      {
        slug: 'java-exception-handling',
        title: 'Exception Handling',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Exception handling allows Java programs to respond to errors during execution. Java uses try, catch, finally, throw, and throws to manage exceptional situations and support reliable program behavior.',
        key_points: [
          'An exception represents an abnormal condition during execution.',
          'try contains code that may throw an exception.',
          'catch handles a matching exception.',
          'finally executes during normal or exceptional completion, subject to JVM termination.',
          'throw explicitly throws an exception.',
          'throws declares exceptions a method may propagate.',
          'Checked exceptions are checked by the compiler; unchecked exceptions are subclasses of RuntimeException or Error.',
        ],
        code_example: {
          title: 'Handle Division by Zero',
          language: 'java',
          code: 'public class Main {\n    public static void main(String[] args) {\n        try {\n            int result = 10 / 0;\n            System.out.println(result);\n        } catch (ArithmeticException e) {\n            System.out.println("Cannot divide by zero");\n        }\n    }\n}',
          output: 'Cannot divide by zero',
        },
        complexity_or_syntax: 'try | catch | finally | throw | throws',
        practice_questions: [
          {
            q: 'What is the difference between checked and unchecked exceptions?',
            a: 'Checked exceptions must be caught or declared by the compiler; unchecked exceptions are not subject to that compile-time requirement.',
          },
          {
            q: 'What is the purpose of finally?',
            a: 'It is commonly used for cleanup code that should execute whether or not an exception occurs.',
          },
        ],
      },
      {
        slug: 'java-collections-framework',
        title: 'Collections Framework & Generics',
        difficulty: 'Intermediate',
        estimated_hours: 14,
        explanation:
          'The Java Collections Framework provides interfaces and implementations for storing and processing groups of objects. Generics enable type-safe reusable classes and methods without requiring manual casting.',
        key_points: [
          'List maintains an ordered sequence and permits duplicates.',
          'Set stores unique elements.',
          'Map stores key-value pairs.',
          'ArrayList provides dynamic-array behavior.',
          'LinkedList implements both List and Deque.',
          'HashMap provides average-case constant-time basic operations under suitable hashing conditions.',
          'Generics improve compile-time type safety.',
        ],
        code_example: {
          title: 'Use ArrayList and HashMap',
          language: 'java',
          code: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<String> names = new ArrayList<>();\n        names.add("Ravi");\n        names.add("Anu");\n\n        Map<String, Integer> marks = new HashMap<>();\n        marks.put("Ravi", 90);\n        marks.put("Anu", 85);\n\n        System.out.println(names);\n        System.out.println(marks.get("Ravi"));\n    }\n}',
          output: '[Ravi, Anu]\n90',
        },
        complexity_or_syntax: 'List<T> | Set<T> | Map<K, V> | ArrayList | HashMap',
        practice_questions: [
          {
            q: 'When should you use a HashSet?',
            a: 'Use HashSet when unique elements and efficient average-case membership checks are required, without needing a guaranteed iteration order.',
          },
          {
            q: 'What is the difference between ArrayList and LinkedList?',
            a: 'ArrayList uses a dynamic array and provides fast indexed access; LinkedList uses linked nodes and supports efficient insertion or removal at known positions, though locating those positions may take linear time.',
          },
        ],
      },
      {
        slug: 'java-generics-lambdas-and-streams',
        title: 'Generics, Lambda Expressions & Streams',
        difficulty: 'Advanced',
        estimated_hours: 12,
        explanation:
          'Generics allow reusable type-safe code. Lambda expressions provide concise implementations of functional interfaces, while the Streams API supports declarative processing of collections through operations such as filter, map, and collect.',
        key_points: [
          'Generics provide compile-time type safety.',
          'A lambda expression implements a functional interface.',
          'Functional interfaces have one abstract method.',
          'Streams process data through pipelines.',
          'filter selects elements that satisfy a condition.',
          'map transforms elements.',
          'collect gathers stream results into a collection or another result.',
        ],
        code_example: {
          title: 'Filter Even Numbers Using Streams',
          language: 'java',
          code: 'import java.util.*;\nimport java.util.stream.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5, 6);\n\n        List<Integer> even = numbers.stream()\n            .filter(n -> n % 2 == 0)\n            .collect(Collectors.toList());\n\n        System.out.println(even);\n    }\n}',
          output: '[2, 4, 6]',
        },
        complexity_or_syntax: 'T | <T> | lambda -> | stream() | filter() | map() | collect()',
        practice_questions: [
          { q: 'What is a functional interface?', a: 'An interface with exactly one abstract method, suitable for use with lambda expressions.' },
          { q: 'Find the squares of all numbers greater than 5 in a list.', a: 'Use stream(), filter(n -> n > 5), map(n -> n * n), and collect().' },
        ],
      },
      {
        slug: 'java-multithreading-and-concurrency',
        title: 'Multithreading & Concurrency',
        difficulty: 'Advanced',
        estimated_hours: 14,
        explanation:
          'Multithreading allows multiple threads to execute within a process. Concurrency concepts help coordinate shared resources, avoid race conditions, and improve responsiveness in suitable applications.',
        key_points: [
          'A thread is an independent path of execution within a process.',
          'Threads can be created using Thread or by submitting tasks to executors.',
          'Runnable represents a task that does not return a result.',
          'Callable can return a result and throw checked exceptions.',
          'synchronized provides monitor-based mutual exclusion.',
          'Race conditions occur when concurrent operations access shared state without proper coordination.',
          'ExecutorService manages thread execution.',
        ],
        code_example: {
          title: 'Create a Thread Using Runnable',
          language: 'java',
          code: 'public class Main {\n    public static void main(String[] args) {\n        Runnable task = () -> System.out.println("Task running");\n        Thread thread = new Thread(task);\n        thread.start();\n    }\n}',
          output: 'Task running',
        },
        complexity_or_syntax: 'Thread | Runnable | start() | synchronized | ExecutorService',
        practice_questions: [
          {
            q: 'What is the difference between start() and run()?',
            a: 'start() schedules a new thread of execution and invokes run() on that thread; calling run() directly executes it like a normal method.',
          },
          { q: 'What is a deadlock?', a: 'A deadlock occurs when threads wait indefinitely for resources or locks held by one another.' },
        ],
      },
      {
        slug: 'java-jdbc-and-backend-development',
        title: 'JDBC & Backend Development Basics',
        difficulty: 'Advanced',
        estimated_hours: 14,
        explanation:
          'JDBC (Java Database Connectivity) is a Java API for interacting with relational databases. It supports database connections, SQL execution, result processing, and transaction management. Java backend frameworks such as Spring Boot build on these foundations.',
        key_points: [
          'JDBC connects Java applications to databases through drivers.',
          'Connection represents a database connection.',
          'PreparedStatement supports parameterized SQL.',
          'ResultSet represents query results.',
          'Prepared statements help prevent SQL injection when parameters are used correctly.',
          'Transactions can be controlled through JDBC connection settings.',
          'Spring Boot simplifies building Java backend services.',
        ],
        code_example: {
          title: 'Parameterized JDBC Query',
          language: 'java',
          code: 'import java.sql.*;\n\npublic class Main {\n    public static void main(String[] args) throws SQLException {\n        String url = "jdbc:postgresql://localhost:5432/appdb";\n        String user = "appuser";\n        String password = "your_password";\n\n        try (Connection connection = DriverManager.getConnection(url, user, password);\n             PreparedStatement statement = connection.prepareStatement(\n                 "SELECT name FROM employees WHERE employee_id = ?")) {\n\n            statement.setInt(1, 1);\n            try (ResultSet result = statement.executeQuery()) {\n                while (result.next()) {\n                    System.out.println(result.getString("name"));\n                }\n            }\n        }\n    }\n}',
          output: 'Prints the name of employee_id 1 if that record exists. Requires a configured PostgreSQL database and JDBC driver.',
        },
        complexity_or_syntax: 'DriverManager | Connection | PreparedStatement | ResultSet',
        practice_questions: [
          {
            q: 'Why should PreparedStatement be preferred over string-concatenated SQL?',
            a: 'It separates SQL structure from parameter values and helps prevent SQL injection.',
          },
          {
            q: 'What is JDBC?',
            a: 'JDBC is a Java API that enables Java applications to connect to and interact with relational databases.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'java-developer', 'backend-developer', 'full-stack-developer', 'android-developer'],
    resources: [
      { type: 'platform', title: 'Oracle Java Tutorials', url: 'https://docs.oracle.com/javase/tutorial/', is_free: true },
      { type: 'platform', title: 'W3Schools Java Tutorial', url: 'https://www.w3schools.com/java/', is_free: true },
      { type: 'platform', title: 'GeeksforGeeks Java Programming', url: 'https://www.geeksforgeeks.org/java/', is_free: true },
      { type: 'platform', title: 'HackerRank Java Practice', url: 'https://www.hackerrank.com/domains/java', is_free: true },
      { type: 'platform', title: 'Spring Boot Documentation', url: 'https://docs.spring.io/spring-boot/', is_free: true },
    ],
  },
  {
    slug: 'os',
    name: 'Operating Systems',
    kind: 'technical',
    domain: 'Computer Science',
    demand: 'Crucial',
    short_description:
      'Learn how operating systems manage processes, memory, files, devices, and system resources. Essential for understanding computer architecture, backend systems, and technical interviews.',
    importance: {
      summary:
        'Operating Systems concepts are fundamental for computer science students and software engineers. They are frequently covered in campus placement interviews, GATE CS preparation, and systems-related technical roles.',
      where_used: [
        'Campus placement technical interviews',
        'GATE Computer Science preparation',
        'Backend and systems programming',
        'Linux administration and cloud infrastructure',
        'Multitasking and resource management',
        'Embedded and real-time systems',
      ],
    },
    types: [
      {
        name: 'Batch Operating System',
        description: 'Executes groups of jobs without direct user interaction during execution.',
        items: ['Jobs are collected and processed in batches', 'Suitable for repetitive large-scale tasks'],
      },
      {
        name: 'Time-Sharing Operating System',
        description: 'Allows multiple users or processes to share CPU time through short execution intervals.',
        items: ['Interactive execution', 'Time slicing', 'Examples: UNIX and Linux'],
      },
      {
        name: 'Real-Time Operating System',
        description: 'Provides predictable responses within specified time constraints.',
        items: ['Hard real-time systems', 'Soft real-time systems', 'Examples: FreeRTOS and QNX'],
      },
      {
        name: 'Distributed Operating System',
        description: 'Coordinates resources across multiple connected computers.',
        items: ['Resource sharing', 'Distributed processing', 'Transparency'],
      },
      {
        name: 'Multiprocessing Operating System',
        description: 'Uses multiple CPUs or processor cores to execute tasks.',
        items: ['Parallel execution', 'Improved throughput', 'CPU scheduling'],
      },
    ],
    topics: [
      {
        slug: 'os-introduction',
        title: 'Introduction to Operating Systems',
        difficulty: 'Beginner',
        estimated_hours: 3,
        explanation:
          'Understand what an operating system is, why it is needed, and how it acts as an interface between users, applications, and hardware.',
        key_points: [
          'Operating system definition and objectives',
          'Kernel and shell',
          'User mode and kernel mode',
          'System calls',
          'Operating system services',
          'Types of operating systems',
          'Monolithic and microkernel architecture',
        ],
        code_example: {
          title: 'Calling an Operating System Service',
          language: 'python',
          code: 'import os\n\nprint("Process ID:", os.getpid())\nprint("Current directory:", os.getcwd())',
          output: 'Process ID: <current process ID>\nCurrent directory: <current working directory>',
        },
        complexity_or_syntax:
          'System calls provide controlled access to operating system services. In Python, functions such as os.getpid() access operating-system information through library interfaces.',
        practice_questions: [
          {
            q: 'What is an operating system?',
            a: 'An operating system is system software that manages hardware resources and provides services to application programs.',
          },
          {
            q: 'What is the kernel?',
            a: 'The kernel is the core component of an operating system that manages CPU, memory, devices, and other essential resources.',
          },
          {
            q: 'What is a system call?',
            a: 'A system call is a mechanism through which a user-level program requests a service from the operating system kernel.',
          },
        ],
      },
      {
        slug: 'processes-and-threads',
        title: 'Processes and Threads',
        difficulty: 'Beginner',
        estimated_hours: 5,
        explanation:
          'Learn how programs execute as processes, how threads share process resources, and how the operating system manages their execution.',
        key_points: [
          'Program versus process',
          'Process states and state transition diagram',
          'Process Control Block (PCB)',
          'Process creation and termination',
          'Context switching',
          'Threads and multithreading',
          'User-level and kernel-level threads',
          'Process versus thread',
        ],
        code_example: {
          title: 'Creating a Thread in Python',
          language: 'python',
          code: 'import threading\n\ndef task():\n    print("Thread is running")\n\nthread = threading.Thread(target=task)\nthread.start()\nthread.join()\nprint("Main program finished")',
          output: 'Thread is running\nMain program finished',
        },
        complexity_or_syntax:
          'A process has its own address space and resources. Threads within the same process share memory and resources but have separate stacks and execution states.',
        practice_questions: [
          {
            q: 'What is the difference between a program and a process?',
            a: 'A program is a passive set of instructions stored on disk, while a process is an executing instance of a program.',
          },
          {
            q: 'What is context switching?',
            a: 'Context switching is the process of saving the state of one process or thread and restoring the state of another so the CPU can switch execution.',
          },
          {
            q: 'What is the difference between a process and a thread?',
            a: 'Processes generally have separate address spaces, while threads within a process share its address space and resources.',
          },
        ],
      },
      {
        slug: 'cpu-scheduling',
        title: 'CPU Scheduling Algorithms',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Study how the operating system selects processes for CPU execution and compare scheduling algorithms using waiting time, turnaround time, and response time.',
        key_points: [
          'Scheduling queues and schedulers',
          'Preemptive and non-preemptive scheduling',
          'First Come First Serve (FCFS)',
          'Shortest Job First (SJF)',
          'Shortest Remaining Time First (SRTF)',
          'Priority scheduling',
          'Round Robin scheduling',
          'Waiting time and turnaround time',
          'Starvation and aging',
        ],
        code_example: {
          title: 'FCFS Waiting Time Calculation',
          language: 'python',
          code: 'burst = [5, 3, 8]\nwaiting = [0] * len(burst)\n\nfor i in range(1, len(burst)):\n    waiting[i] = waiting[i - 1] + burst[i - 1]\n\nturnaround = [waiting[i] + burst[i] for i in range(len(burst))]\nprint("Waiting:", waiting)\nprint("Turnaround:", turnaround)',
          output: 'Waiting: [0, 5, 8]\nTurnaround: [5, 8, 16]',
        },
        complexity_or_syntax:
          'For FCFS, processes execute in arrival order. Waiting time is the sum of burst times of all earlier processes, assuming all arrive at time zero.',
        practice_questions: [
          {
            q: 'What is the main disadvantage of FCFS scheduling?',
            a: 'The convoy effect, where short processes may wait behind a long process.',
          },
          { q: 'Which scheduling algorithm commonly uses a time quantum?', a: 'Round Robin scheduling.' },
          {
            q: 'What is starvation in CPU scheduling?',
            a: 'Starvation occurs when a process waits indefinitely because other processes repeatedly receive CPU resources.',
          },
        ],
      },
      {
        slug: 'process-synchronization',
        title: 'Process Synchronization and Deadlocks',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Understand how concurrent processes access shared resources safely, prevent race conditions, and handle deadlocks.',
        key_points: [
          'Critical section problem',
          'Race conditions',
          'Mutual exclusion',
          'Semaphores',
          'Mutex locks',
          'Producer-consumer problem',
          'Readers-writers problem',
          'Deadlock definition',
          'Four necessary deadlock conditions',
          'Deadlock prevention, avoidance, detection, and recovery',
          "Banker's algorithm",
        ],
        code_example: {
          title: 'Protecting Shared Data with a Lock',
          language: 'python',
          code: 'import threading\n\ncounter = 0\nlock = threading.Lock()\n\ndef increment():\n    global counter\n    for _ in range(1000):\n        with lock:\n            counter += 1\n\nthreads = [threading.Thread(target=increment) for _ in range(2)]\nfor thread in threads:\n    thread.start()\nfor thread in threads:\n    thread.join()\n\nprint(counter)',
          output: '2000',
        },
        complexity_or_syntax:
          'A mutex allows only one thread at a time to enter a protected critical section. Deadlock requires mutual exclusion, hold and wait, no preemption, and circular wait.',
        practice_questions: [
          {
            q: 'What is a race condition?',
            a: 'A race condition occurs when the result depends on the unpredictable timing or order of concurrent operations on shared data.',
          },
          {
            q: 'What are the four necessary conditions for deadlock?',
            a: 'Mutual exclusion, hold and wait, no preemption, and circular wait.',
          },
          {
            q: 'What is the difference between a mutex and a semaphore?',
            a: 'A mutex typically provides exclusive ownership by one thread, while a semaphore maintains a counter that controls access to a limited number of resources.',
          },
        ],
      },
      {
        slug: 'memory-management',
        title: 'Memory Management and Virtual Memory',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Learn how operating systems allocate memory, translate logical addresses, and use virtual memory to run processes efficiently.',
        key_points: [
          'Logical and physical addresses',
          'Memory allocation',
          'Contiguous memory allocation',
          'Internal and external fragmentation',
          'Paging and page tables',
          'Segmentation',
          'Virtual memory',
          'Demand paging',
          'Page faults',
          'Page replacement algorithms: FIFO, LRU, Optimal',
          'Thrashing',
        ],
        code_example: {
          title: 'FIFO Page Replacement Simulation',
          language: 'python',
          code: 'pages = [1, 2, 3, 1, 4, 5]\nframes = []\ncapacity = 3\nfaults = 0\n\nfor page in pages:\n    if page not in frames:\n        faults += 1\n        if len(frames) == capacity:\n            frames.pop(0)\n        frames.append(page)\n\nprint("Page faults:", faults)',
          output: 'Page faults: 5',
        },
        complexity_or_syntax:
          'Paging divides virtual memory into fixed-size pages and physical memory into frames. FIFO replaces the page that entered memory earliest.',
        practice_questions: [
          {
            q: 'What is virtual memory?',
            a: 'Virtual memory provides each process with a logical address space and allows execution when only part of its memory is loaded into physical RAM.',
          },
          {
            q: 'What is a page fault?',
            a: 'A page fault occurs when a process accesses a page that is not currently present in physical memory.',
          },
          {
            q: 'What is the difference between internal and external fragmentation?',
            a: 'Internal fragmentation is unused space within an allocated block. External fragmentation is free memory divided into scattered spaces that may not satisfy a large contiguous request.',
          },
        ],
      },
      {
        slug: 'file-systems-and-disk-management',
        title: 'File Systems and Disk Management',
        difficulty: 'Advanced',
        estimated_hours: 5,
        explanation:
          'Explore how operating systems organize files, manage directories, allocate disk blocks, and schedule disk operations.',
        key_points: [
          'File concepts and attributes',
          'File access methods',
          'Directory structures',
          'File allocation: contiguous, linked, indexed',
          'Free-space management',
          'File permissions',
          'Disk scheduling',
          'FCFS, SSTF, SCAN, C-SCAN',
          'Disk partitioning and formatting',
        ],
        code_example: {
          title: 'Reading and Writing a File',
          language: 'python',
          code: 'with open("sample.txt", "w") as file:\n    file.write("Operating Systems")\n\nwith open("sample.txt", "r") as file:\n    print(file.read())',
          output: 'Operating Systems',
        },
        complexity_or_syntax:
          'A file system maps logical files and directories to storage blocks. Disk scheduling algorithms determine the order of pending disk requests to improve access efficiency.',
        practice_questions: [
          {
            q: 'What is a file system?',
            a: 'A file system is a method used by an operating system to organize, store, retrieve, and manage files on storage devices.',
          },
          {
            q: 'What is the difference between SCAN and C-SCAN?',
            a: 'SCAN services requests in both directions, while C-SCAN services requests in one direction and returns to the beginning without servicing requests on the return.',
          },
          {
            q: 'What is indexed file allocation?',
            a: "Indexed allocation stores pointers to a file's data blocks in an index block, allowing direct access to block locations.",
          },
        ],
      },
      {
        slug: 'linux-and-system-commands',
        title: 'Linux Basics and System Commands',
        difficulty: 'Advanced',
        estimated_hours: 4,
        explanation:
          'Practice essential Linux commands and understand how processes, permissions, files, and system resources are managed in a Unix-like environment.',
        key_points: [
          'Linux directory structure',
          'File and directory commands',
          'Process commands: ps, top, kill',
          'Permissions: chmod and chown',
          'Pipes and redirection',
          'Environment variables',
          'Shell scripting basics',
          'Services and logs',
        ],
        code_example: {
          title: 'Basic Linux File and Process Commands',
          language: 'bash',
          code: 'pwd\nls -l\nmkdir os_practice\ncd os_practice\necho "Hello OS" > notes.txt\ncat notes.txt\nps',
          output: 'Displays the current directory, lists files, creates a directory and file, prints the file contents, and lists running processes.',
        },
        complexity_or_syntax:
          "Linux commands are executed through a shell. Pipes (|) send one command's output to another command, while redirection (>) writes output to a file.",
        practice_questions: [
          { q: 'What does the chmod command do?', a: 'It changes the permissions of a file or directory.' },
          { q: 'What is the purpose of the ps command?', a: 'It displays information about running processes.' },
          {
            q: 'What does a pipe do in Linux?',
            a: 'A pipe passes the standard output of one command as the standard input of another command.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'backend-developer', 'systems-programmer', 'devops-engineer', 'cloud-engineer', 'embedded-systems-engineer'],
    resources: [
      { type: 'documentation', title: 'Operating Systems: Three Easy Pieces', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', is_free: true },
      { type: 'course', title: 'NPTEL Operating Systems', url: 'https://nptel.ac.in/', is_free: true },
      { type: 'practice', title: 'GeeksforGeeks Operating Systems', url: 'https://www.geeksforgeeks.org/operating-systems/', is_free: true },
      { type: 'documentation', title: 'Linux Documentation', url: 'https://www.kernel.org/doc/', is_free: true },
    ],
  },
  {
    slug: 'cn',
    name: 'Computer Networks',
    kind: 'technical',
    domain: 'Computer Science',
    demand: 'Crucial',
    short_description:
      'Understand how computers communicate, exchange data, and connect through networks. Learn networking protocols, IP addressing, routing, transport-layer communication, and network security fundamentals.',
    importance: {
      summary:
        'Computer Networks is a core computer science subject frequently covered in campus placement interviews, GATE CS preparation, and software engineering roles involving backend development, cloud computing, and distributed systems.',
      where_used: [
        'Campus placement technical interviews',
        'GATE Computer Science preparation',
        'Backend and full-stack development',
        'Cloud computing and DevOps',
        'Cybersecurity and network administration',
        'Distributed systems and communication protocols',
      ],
    },
    types: [
      {
        name: 'PAN',
        description: 'Personal Area Network connects devices within a very short range.',
        items: ['Bluetooth', 'Wearable devices', 'Personal device connectivity'],
      },
      {
        name: 'LAN',
        description: 'Local Area Network connects devices within a limited geographical area.',
        items: ['Home networks', 'College computer labs', 'Office networks'],
      },
      {
        name: 'MAN',
        description: 'Metropolitan Area Network connects networks across a city or metropolitan region.',
        items: ['City-wide networks', 'Regional connectivity'],
      },
      {
        name: 'WAN',
        description: 'Wide Area Network connects networks across large geographical distances.',
        items: ['Internet', 'Long-distance communication', 'Enterprise networks'],
      },
    ],
    topics: [
      {
        slug: 'cn-network-fundamentals',
        title: 'Network Fundamentals and Models',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Learn the basic concepts of computer networking, communication methods, network topologies, and layered network models.',
        key_points: [
          'Computer network definition and advantages',
          'Network components: sender, receiver, medium, protocol',
          'Network topologies: bus, star, ring, mesh, tree',
          'OSI model and its seven layers',
          'TCP/IP model and its layers',
          'Protocol versus standard',
          'Encapsulation and decapsulation',
          'Transmission modes: simplex, half-duplex, full-duplex',
          'Circuit switching, packet switching, and message switching',
        ],
        code_example: {
          title: 'Inspecting Network Information',
          language: 'python',
          code: 'import socket\n\nprint("Hostname:", socket.gethostname())\nprint("IP address:", socket.gethostbyname(socket.gethostname()))',
          output: "Hostname: <your computer name>\nIP address: <your computer's resolved IP address>",
        },
        complexity_or_syntax:
          'The OSI model contains seven layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application. The TCP/IP model commonly uses four layers: Network Access, Internet, Transport, and Application.',
        practice_questions: [
          {
            q: 'What is a computer network?',
            a: 'A computer network is a collection of interconnected devices that communicate and share resources using communication protocols.',
          },
          {
            q: 'What is the difference between a protocol and a standard?',
            a: 'A protocol defines rules for communication. A standard is an agreed specification that promotes compatibility and interoperability; standards may define protocols.',
          },
          { q: 'Which OSI layer is responsible for routing?', a: 'The Network layer, Layer 3.' },
        ],
      },
      {
        slug: 'cn-data-link-layer',
        title: 'Data Link Layer and MAC Protocols',
        difficulty: 'Beginner',
        estimated_hours: 5,
        explanation:
          'Understand how data is transferred between directly connected devices, how frames are created, and how communication errors and shared-medium access are handled.',
        key_points: [
          'Data Link layer responsibilities',
          'Framing methods',
          'Error detection: parity, checksum, CRC',
          'Error correction basics',
          'Flow control',
          'Stop-and-Wait protocol',
          'Sliding Window protocol',
          'Go-Back-N and Selective Repeat ARQ',
          'MAC addressing',
          'ALOHA and Slotted ALOHA',
          'CSMA, CSMA/CD, and CSMA/CA',
          'Ethernet and switching',
        ],
        code_example: {
          title: 'Simple Even Parity Generation',
          language: 'python',
          code: 'bits = "1011001"\nones = bits.count("1")\nparity = "0" if ones % 2 == 0 else "1"\n\nprint("Data:", bits)\nprint("Even parity bit:", parity)\nprint("Transmitted:", bits + parity)',
          output: 'Data: 1011001\nEven parity bit: 1\nTransmitted: 10110011',
        },
        complexity_or_syntax:
          'The Data Link layer provides node-to-node delivery. Even parity adds a bit so the total number of 1s becomes even; parity detects certain errors but cannot reliably correct them.',
        practice_questions: [
          { q: 'What is framing?', a: 'Framing divides a continuous stream of bits into identifiable units called frames.' },
          {
            q: 'What is the difference between CSMA/CD and CSMA/CA?',
            a: 'CSMA/CD detects collisions after transmission begins and is associated with traditional shared Ethernet. CSMA/CA attempts to reduce the likelihood of collisions and is used in Wi-Fi.',
          },
          {
            q: 'What is CRC?',
            a: 'Cyclic Redundancy Check is an error-detection technique that uses polynomial division to generate a check value.',
          },
        ],
      },
      {
        slug: 'cn-network-layer',
        title: 'Network Layer and IP Addressing',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Learn how packets move between networks, how IP addresses identify network interfaces, and how routers select paths for packet delivery.',
        key_points: [
          'Network layer responsibilities',
          'IPv4 and IPv6',
          'IP address structure',
          'Public and private IP addresses',
          'Subnet masks and CIDR notation',
          'Subnetting and supernetting',
          'Classful and classless addressing',
          'ARP and address resolution',
          'ICMP and diagnostic messages',
          'Routing tables',
          'Static and dynamic routing',
          'Distance Vector and Link State routing',
          'NAT basics',
        ],
        code_example: {
          title: 'Checking an IP Address and Network',
          language: 'python',
          code: 'import ipaddress\n\nnetwork = ipaddress.ip_network("192.168.1.0/24")\naddress = ipaddress.ip_address("192.168.1.10")\n\nprint("Network:", network)\nprint("Address belongs to network:", address in network)\nprint("Usable host count:", network.num_addresses - 2)',
          output: 'Network: 192.168.1.0/24\nAddress belongs to network: True\nUsable host count: 254',
        },
        complexity_or_syntax:
          'IPv4 uses 32-bit addresses. CIDR notation such as /24 indicates the number of network-prefix bits. A conventional IPv4 subnet with a /24 prefix has 256 total addresses, usually 254 usable host addresses.',
        practice_questions: [
          {
            q: 'What is the difference between IPv4 and IPv6?',
            a: 'IPv4 uses 32-bit addresses, while IPv6 uses 128-bit addresses and provides a much larger address space.',
          },
          { q: 'What is subnetting?', a: 'Subnetting divides a larger IP network into smaller logical networks.' },
          {
            q: 'What is the function of a router?',
            a: 'A router forwards packets between networks using destination IP addresses and routing information.',
          },
        ],
      },
      {
        slug: 'cn-transport-layer',
        title: 'Transport Layer: TCP and UDP',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Study how applications communicate end-to-end using transport protocols, ports, reliability mechanisms, and congestion control.',
        key_points: [
          'Transport layer responsibilities',
          'Process-to-process delivery',
          'Port numbers and sockets',
          'TCP characteristics',
          'TCP three-way handshake',
          'TCP connection termination',
          'Sequence and acknowledgment numbers',
          'Flow control and sliding window',
          'Congestion control basics',
          'UDP characteristics',
          'TCP versus UDP',
          'Multiplexing and demultiplexing',
        ],
        code_example: {
          title: 'Simple TCP Client',
          language: 'python',
          code: 'import socket\n\nclient = socket.socket(socket.AF_INET, socket.SOCK_STREAM)\nclient.connect(("example.com", 80))\nclient.sendall(b"GET / HTTP/1.1\\r\\nHost: example.com\\r\\nConnection: close\\r\\n\\r\\n")\nresponse = client.recv(1024)\nprint(response.decode(errors="replace")[:200])\nclient.close()',
          output: 'A short portion of the HTTP response from example.com',
        },
        complexity_or_syntax:
          'TCP is connection-oriented and provides reliable, ordered byte-stream delivery. UDP is connectionless and provides datagram delivery without TCP-style reliability guarantees.',
        practice_questions: [
          {
            q: 'What is the difference between TCP and UDP?',
            a: 'TCP provides reliable, ordered communication with connection management. UDP sends datagrams without establishing a connection and has lower protocol overhead.',
          },
          { q: 'What are the steps in the TCP three-way handshake?', a: 'SYN, SYN-ACK, and ACK.' },
          { q: 'What is a port number?', a: 'A port number identifies a communication endpoint for an application or service on a host.' },
        ],
      },
      {
        slug: 'cn-application-layer',
        title: 'Application Layer Protocols',
        difficulty: 'Intermediate',
        estimated_hours: 5,
        explanation:
          'Explore protocols used by applications to access websites, transfer files, send emails, resolve domain names, and communicate securely.',
        key_points: [
          'Application layer responsibilities',
          'HTTP and HTTPS',
          'HTTP methods and status codes',
          'DNS and domain name resolution',
          'FTP and file transfer',
          'SMTP, POP3, and IMAP',
          'DHCP and automatic IP configuration',
          'SSH and remote access',
          'Client-server architecture',
          'Web sockets basics',
        ],
        code_example: {
          title: 'Making an HTTP Request',
          language: 'python',
          code: 'from urllib.request import urlopen\n\nwith urlopen("https://example.com") as response:\n    print("Status:", response.status)\n    print("Content type:", response.headers.get("Content-Type"))',
          output: 'Status: 200\nContent type: text/html',
        },
        complexity_or_syntax:
          'DNS translates domain names into IP addresses. HTTP is an application protocol for web communication, while HTTPS protects HTTP communication using TLS.',
        practice_questions: [
          {
            q: 'What is DNS?',
            a: 'Domain Name System translates domain names into IP addresses and supports other naming-related records.',
          },
          {
            q: 'What is the difference between HTTP and HTTPS?',
            a: 'HTTPS uses TLS to protect HTTP communication through encryption, integrity protection, and server authentication.',
          },
          {
            q: 'What is DHCP?',
            a: 'Dynamic Host Configuration Protocol automatically provides network configuration such as IP addresses, subnet masks, and gateway information.',
          },
        ],
      },
      {
        slug: 'cn-network-security',
        title: 'Network Security and Troubleshooting',
        difficulty: 'Advanced',
        estimated_hours: 5,
        explanation:
          'Understand common networking security mechanisms, basic threats, and practical tools used to diagnose connectivity problems.',
        key_points: [
          'Network security fundamentals',
          'Confidentiality, integrity, and availability',
          'Encryption and authentication',
          'TLS basics',
          'Firewalls and packet filtering',
          'VPN concepts',
          'Common attacks: spoofing, sniffing, DoS',
          'Secure Wi-Fi fundamentals',
          'Ping and traceroute',
          'ipconfig, ifconfig, and ip',
          'netstat and ss',
          'Basic network troubleshooting',
        ],
        code_example: {
          title: 'Checking Website Connectivity',
          language: 'python',
          code: 'import socket\n\nhost = "example.com"\ntry:\n    address = socket.gethostbyname(host)\n    print("Resolved IP:", address)\nexcept socket.gaierror:\n    print("DNS resolution failed")',
          output: 'Resolved IP: <IP address returned by DNS>',
        },
        complexity_or_syntax:
          'Network troubleshooting typically checks physical connectivity, IP configuration, DNS resolution, routing, and application availability in sequence.',
        practice_questions: [
          {
            q: 'What is a firewall?',
            a: 'A firewall monitors and controls network traffic according to configured security rules.',
          },
          {
            q: 'What is the purpose of ping?',
            a: 'Ping uses ICMP Echo messages to test reachability and measure round-trip time when supported by the destination and network.',
          },
          {
            q: 'What is a VPN?',
            a: 'A Virtual Private Network creates a protected communication tunnel over another network, commonly using encryption and authentication.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'backend-developer', 'network-engineer', 'cloud-engineer', 'devops-engineer', 'cybersecurity-analyst'],
    resources: [
      { type: 'documentation', title: 'Cisco Networking Basics', url: 'https://www.cisco.com/', is_free: true },
      { type: 'course', title: 'NPTEL Computer Networks', url: 'https://nptel.ac.in/', is_free: true },
      { type: 'practice', title: 'GeeksforGeeks Computer Networks', url: 'https://www.geeksforgeeks.org/computer-network-tutorials/', is_free: true },
      { type: 'documentation', title: 'Cloudflare Learning Center', url: 'https://www.cloudflare.com/learning/', is_free: true },
    ],
  },
  {
    slug: 'dbms',
    name: 'Database Management Systems',
    kind: 'technical',
    domain: 'Computer Science',
    demand: 'Crucial',
    short_description:
      'Learn how databases store, organize, retrieve, and protect data. Master relational database concepts, normalization, transactions, indexing, and database design for software development and technical interviews.',
    importance: {
      summary:
        'DBMS is a core computer science subject and a practical skill for almost every software engineering role. It is important for campus placements, GATE CS, backend development, data engineering, and application design.',
      where_used: [
        'Campus placement technical interviews',
        'GATE Computer Science preparation',
        'Backend and full-stack development',
        'Data engineering and analytics',
        'Enterprise application development',
        'Database administration',
      ],
    },
    types: [
      {
        name: 'Hierarchical Database',
        description: 'Organizes data in a tree-like structure with parent-child relationships.',
        items: ['One-to-many relationships', 'Tree-based organization'],
      },
      {
        name: 'Network Database',
        description: 'Organizes records through linked relationships that can support multiple parents.',
        items: ['Graph-like record relationships', 'Many-to-many relationships'],
      },
      {
        name: 'Relational Database',
        description: 'Stores data in tables containing rows and columns, connected through keys.',
        items: ['Tables and relations', 'Primary and foreign keys', 'SQL-based operations', 'Examples: PostgreSQL, MySQL'],
      },
      {
        name: 'NoSQL Database',
        description: 'Uses data models other than the traditional relational table model.',
        items: ['Document databases', 'Key-value databases', 'Column-family databases', 'Graph databases', 'Example: MongoDB'],
      },
    ],
    topics: [
      {
        slug: 'dbms-fundamentals',
        title: 'Database Fundamentals and Architecture',
        difficulty: 'Beginner',
        estimated_hours: 3,
        explanation:
          'Understand databases, DBMS software, database architecture, data independence, and the roles of database users and administrators.',
        key_points: [
          'Database and DBMS definitions',
          'Advantages of DBMS over file systems',
          'Database schemas and instances',
          'Three-schema architecture',
          'Physical, logical, and view levels',
          'Data independence',
          'Database administrators and users',
          'ER model introduction',
        ],
        code_example: {
          title: 'Creating a Basic Database Table',
          language: 'sql',
          code: "CREATE TABLE Student (\n  student_id INT PRIMARY KEY,\n  name VARCHAR(100),\n  department VARCHAR(50)\n);\n\nINSERT INTO Student VALUES (1, 'Asha', 'IT');\nSELECT * FROM Student;",
          output: 'student_id | name | department\n1 | Asha | IT',
        },
        complexity_or_syntax:
          'A database stores organized data. A DBMS provides tools for defining, querying, updating, securing, and managing that data.',
        practice_questions: [
          { q: 'What is a DBMS?', a: 'A Database Management System is software that allows users to define, create, maintain, and access databases.' },
          {
            q: 'What is data independence?',
            a: 'Data independence is the ability to change a schema at one level without requiring changes at the next higher level.',
          },
          {
            q: 'What is the difference between a schema and an instance?',
            a: 'A schema describes the database structure, while an instance is the actual data stored at a particular time.',
          },
        ],
      },
      {
        slug: 'dbms-er-model-and-keys',
        title: 'ER Model, Relationships, and Keys',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Learn to model real-world data using entities, attributes, relationships, and constraints before converting the design into relational tables.',
        key_points: [
          'Entity and entity set',
          'Attributes and attribute types',
          'Simple, composite, multivalued, and derived attributes',
          'Relationship and relationship degree',
          'Cardinality: one-to-one, one-to-many, many-to-many',
          'Participation constraints',
          'ER diagrams',
          'Primary key and candidate key',
          'Super key and alternate key',
          'Foreign key and composite key',
        ],
        code_example: {
          title: 'Representing a Relationship with Foreign Keys',
          language: 'sql',
          code: 'CREATE TABLE Department (\n  dept_id INT PRIMARY KEY,\n  dept_name VARCHAR(50)\n);\n\nCREATE TABLE Student (\n  student_id INT PRIMARY KEY,\n  name VARCHAR(100),\n  dept_id INT,\n  FOREIGN KEY (dept_id) REFERENCES Department(dept_id)\n);',
          output: 'Creates Department and Student tables connected through a foreign key.',
        },
        complexity_or_syntax:
          'A primary key uniquely identifies each row and cannot contain NULL. A foreign key references a candidate key, commonly a primary key, in another or the same table.',
        practice_questions: [
          { q: 'What is a primary key?', a: 'A primary key is a selected candidate key that uniquely identifies each row and does not allow NULL values.' },
          {
            q: 'What is a foreign key?',
            a: 'A foreign key is a column or set of columns that references a key in another or the same table to maintain referential integrity.',
          },
          {
            q: 'What is cardinality in an ER model?',
            a: 'Cardinality specifies how many entities can participate in a relationship, such as one-to-one or one-to-many.',
          },
        ],
      },
      {
        slug: 'dbms-relational-algebra-and-sql',
        title: 'Relational Algebra and SQL Fundamentals',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Study the relational model and learn SQL commands for creating tables, inserting records, retrieving data, and modifying database contents.',
        key_points: [
          'Relations, tuples, and attributes',
          'Relational algebra operations',
          'Selection and projection',
          'Union, intersection, and difference',
          'Cartesian product and joins',
          'DDL, DML, DQL, DCL, and TCL',
          'SELECT, WHERE, ORDER BY',
          'INSERT, UPDATE, and DELETE',
          'Aggregate functions',
          'GROUP BY and HAVING',
          'Subqueries',
        ],
        code_example: {
          title: 'Filtering and Grouping Records',
          language: 'sql',
          code: 'SELECT department, COUNT(*) AS student_count\nFROM Student\nGROUP BY department\nHAVING COUNT(*) > 2\nORDER BY student_count DESC;',
          output: 'Returns departments containing more than two students, ordered by student count.',
        },
        complexity_or_syntax:
          'Relational algebra is a procedural query language used in relational theory. SQL is a declarative language in which users specify what data they need.',
        practice_questions: [
          { q: 'What is the difference between WHERE and HAVING?', a: 'WHERE filters rows before grouping, while HAVING filters groups after GROUP BY.' },
          {
            q: 'What is relational algebra?',
            a: 'Relational algebra is a formal procedural query language that operates on relations using operations such as selection, projection, and join.',
          },
          { q: 'What is the difference between DELETE and DROP?', a: 'DELETE removes rows from a table, while DROP removes a database object such as a table itself.' },
        ],
      },
      {
        slug: 'dbms-normalization',
        title: 'Functional Dependencies and Normalization',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Learn how to organize relational tables to reduce redundancy and avoid insertion, deletion, and update anomalies.',
        key_points: [
          'Functional dependencies',
          'Attribute closure',
          'Candidate key identification',
          'Prime and non-prime attributes',
          'Insertion, deletion, and update anomalies',
          'First Normal Form (1NF)',
          'Second Normal Form (2NF)',
          'Third Normal Form (3NF)',
          'Boyce-Codd Normal Form (BCNF)',
          'Lossless decomposition',
          'Dependency preservation',
        ],
        code_example: {
          title: 'Separating Repeated Department Data',
          language: 'sql',
          code: 'CREATE TABLE Department (\n  dept_id INT PRIMARY KEY,\n  dept_name VARCHAR(50)\n);\n\nCREATE TABLE Student (\n  student_id INT PRIMARY KEY,\n  name VARCHAR(100),\n  dept_id INT REFERENCES Department(dept_id)\n);',
          output: 'Department details are stored separately and referenced by Student rows, reducing repeated department information.',
        },
        complexity_or_syntax:
          'Normalization decomposes relations based on dependencies. 1NF requires atomic values, 2NF removes partial dependencies on candidate keys, and 3NF removes relevant transitive dependencies.',
        practice_questions: [
          { q: 'What is normalization?', a: 'Normalization is the process of organizing relations to reduce redundancy and prevent data anomalies.' },
          {
            q: 'What is a functional dependency?',
            a: 'A functional dependency X → Y means that each value of attribute set X determines exactly one value of attribute set Y.',
          },
          {
            q: 'What is the difference between 3NF and BCNF?',
            a: '3NF allows a dependency when its determinant is a superkey or its dependent attributes are prime. BCNF requires every non-trivial determinant to be a superkey.',
          },
        ],
      },
      {
        slug: 'dbms-transactions-and-concurrency',
        title: 'Transactions, ACID Properties, and Concurrency Control',
        difficulty: 'Advanced',
        estimated_hours: 6,
        explanation:
          'Understand how databases execute transactions reliably, preserve consistency, and coordinate simultaneous operations without corrupting data.',
        key_points: [
          'Transaction definition and states',
          'ACID properties',
          'Commit and rollback',
          'Schedules and serializability',
          'Conflict and view serializability',
          'Concurrency problems',
          'Lost update and dirty read',
          'Lock-based protocols',
          'Shared and exclusive locks',
          'Two-Phase Locking (2PL)',
          'Deadlocks in databases',
          'Timestamp ordering',
          'MVCC basics',
        ],
        code_example: {
          title: 'Executing a Transaction',
          language: 'sql',
          code: 'BEGIN;\n\nUPDATE Account\nSET balance = balance - 500\nWHERE account_id = 1;\n\nUPDATE Account\nSET balance = balance + 500\nWHERE account_id = 2;\n\nCOMMIT;',
          output: 'Both account updates are committed together if the transaction succeeds.',
        },
        complexity_or_syntax:
          'ACID stands for Atomicity, Consistency, Isolation, and Durability. A transaction groups operations into a logical unit of work.',
        practice_questions: [
          { q: 'What are the ACID properties?', a: 'Atomicity, Consistency, Isolation, and Durability.' },
          {
            q: 'What is serializability?',
            a: 'Serializability is a correctness criterion requiring a concurrent schedule to produce an effect equivalent to some serial execution.',
          },
          {
            q: 'What is a dirty read?',
            a: 'A dirty read occurs when a transaction reads data written by another transaction that has not yet committed.',
          },
        ],
      },
      {
        slug: 'dbms-indexing-and-query-processing',
        title: 'Indexing, Query Processing, and Optimization',
        difficulty: 'Advanced',
        estimated_hours: 5,
        explanation:
          'Explore how databases speed up queries using indexes, evaluate query execution plans, and optimize access to large datasets.',
        key_points: [
          'Database indexes',
          'Primary and secondary indexes',
          'Clustered and non-clustered index concepts',
          'Dense and sparse indexes',
          'Multilevel indexing',
          'B-tree and B+ tree',
          'Hash indexing',
          'Query processing stages',
          'Query execution plans',
          'Cost-based optimization',
          'Index selection',
          'Trade-offs of indexing',
        ],
        code_example: {
          title: 'Creating and Inspecting an Index',
          language: 'sql',
          code: "CREATE INDEX idx_student_name\nON Student(name);\n\nEXPLAIN\nSELECT *\nFROM Student\nWHERE name = 'Asha';",
          output: "Creates an index on Student.name and displays the database's query execution plan.",
        },
        complexity_or_syntax:
          'An index can reduce the number of data pages searched. B-tree and B+ tree indexes support efficient search and ordered access; exact performance depends on the database and query.',
        practice_questions: [
          {
            q: 'What is an index in a database?',
            a: 'An index is a data structure that helps the database locate rows more efficiently without scanning the entire table in many cases.',
          },
          {
            q: 'What is the difference between a B-tree and a B+ tree?',
            a: 'In a B+ tree, records or record pointers are stored at the leaf level and leaves are commonly linked for efficient range scans. A B-tree may store keys and record pointers in internal nodes as well.',
          },
          {
            q: 'What is query optimization?',
            a: 'Query optimization selects an efficient execution strategy for a query, often using estimated costs of different plans.',
          },
        ],
      },
      {
        slug: 'dbms-nosql-and-database-design',
        title: 'NoSQL, Distributed Databases, and Practical Database Design',
        difficulty: 'Advanced',
        estimated_hours: 5,
        explanation:
          'Compare relational and NoSQL databases, understand distributed database concepts, and apply practical schema design principles for modern applications.',
        key_points: [
          'Relational versus NoSQL databases',
          'Document, key-value, column-family, and graph models',
          'MongoDB document basics',
          'Replication and partitioning',
          'Sharding concepts',
          'Distributed database fundamentals',
          'CAP theorem',
          'Consistency models',
          'Schema design for applications',
          'Data integrity and constraints',
          'Database backup and recovery basics',
        ],
        code_example: {
          title: 'Creating a Document in MongoDB',
          language: 'javascript',
          code: 'db.students.insertOne({\n  student_id: 1,\n  name: "Asha",\n  department: "IT"\n});\n\ndb.students.find({ department: "IT" });',
          output: 'Inserts a student document and retrieves documents whose department is IT.',
        },
        complexity_or_syntax:
          'NoSQL databases support different data models and scaling approaches. The CAP theorem states that during a network partition, a distributed system must trade off between consistency and availability as defined by the theorem.',
        practice_questions: [
          {
            q: 'What is a NoSQL database?',
            a: 'A NoSQL database uses a non-relational or alternative data model, such as document, key-value, column-family, or graph storage.',
          },
          {
            q: 'What is sharding?',
            a: 'Sharding distributes data across multiple database servers or partitions to support scale and manage large datasets.',
          },
          {
            q: 'What does CAP theorem describe?',
            a: 'It describes the trade-off between consistency and availability when a distributed system experiences a network partition.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'backend-developer', 'database-administrator', 'data-engineer', 'full-stack-developer', 'cloud-engineer'],
    resources: [
      { type: 'documentation', title: 'PostgreSQL Documentation', url: 'https://www.postgresql.org/docs/', is_free: true },
      { type: 'documentation', title: 'MySQL Documentation', url: 'https://dev.mysql.com/doc/', is_free: true },
      { type: 'course', title: 'NPTEL Database Management Systems', url: 'https://nptel.ac.in/', is_free: true },
      { type: 'practice', title: 'GeeksforGeeks DBMS', url: 'https://www.geeksforgeeks.org/dbms/', is_free: true },
      { type: 'documentation', title: 'MongoDB Manual', url: 'https://www.mongodb.com/docs/', is_free: true },
    ],
  },
];
