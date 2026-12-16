import type { SkillGuide } from './skill-guides-types';

export const DEV_SKILL_GUIDES: SkillGuide[] = [
  {
    slug: 'c',
    name: 'C Programming',
    kind: 'technical',
    domain: 'Programming',
    demand: 'Crucial',
    short_description:
      'Build a strong programming foundation with C. Learn variables, control flow, functions, arrays, pointers, memory management, structures, and file handling through practical programs.',
    importance: {
      summary:
        'C programming develops problem-solving skills and a deep understanding of memory and computer execution. It is useful for campus placements, GATE CS preparation, embedded systems, and systems programming.',
      where_used: [
        'Campus placement coding interviews',
        'GATE Computer Science preparation',
        'Embedded systems and firmware',
        'Operating systems and systems programming',
        'Competitive programming fundamentals',
        'Programming language foundations',
      ],
    },
    types: [
      {
        name: 'Procedural Programming',
        description: 'Organizes programs into procedures or functions that perform specific tasks.',
        items: ['Functions', 'Step-by-step execution', 'Structured programming'],
      },
      {
        name: 'Structured Programming',
        description: 'Uses sequence, selection, and iteration to build clear and maintainable programs.',
        items: ['if and switch', 'for, while, and do-while', 'Modular code'],
      },
      {
        name: 'Low-Level System Programming',
        description: "Uses C's close interaction with memory and hardware-related interfaces.",
        items: ['Pointers', 'Memory management', 'Bitwise operations', 'Embedded and operating-system development'],
      },
    ],
    topics: [
      {
        slug: 'c-basics-and-variables',
        title: 'C Basics, Variables, and Data Types',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Start writing C programs and understand their structure, compilation, variables, constants, data types, operators, and input-output functions.',
        key_points: [
          'Structure of a C program',
          'Compiler and compilation process',
          'main() function',
          'Header files and #include',
          'Variables and constants',
          'Data types: int, char, float, double',
          'Format specifiers',
          'printf() and scanf()',
          'Arithmetic, relational, and logical operators',
          'Type conversion and casting',
        ],
        code_example: {
          title: 'Basic C Program',
          language: 'c',
          code: '#include <stdio.h>\n\nint main(void) {\n    int age = 20;\n    printf("Age: %d\\n", age);\n    return 0;\n}',
          output: 'Age: 20',
        },
        complexity_or_syntax:
          'A C program typically starts execution from main(). The compiler translates source code into an executable program. Use %d for int, %c for char, %f for floating-point output, and %lf for double in scanf().',
        practice_questions: [
          { q: 'What is the purpose of the main() function?', a: 'The main() function is the standard entry point of a hosted C program.' },
          {
            q: 'What is the difference between a compiler and an interpreter?',
            a: 'A compiler translates source code into another form, commonly machine code or an executable, while an interpreter executes program instructions through an interpretation process.',
          },
          { q: 'What is a variable in C?', a: 'A variable is a named object used to store a value of a specified data type.' },
        ],
      },
      {
        slug: 'c-control-flow',
        title: 'Conditional Statements and Loops',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Control the execution of programs using conditions, branching statements, and loops. Practice common logic-building problems.',
        key_points: [
          'if, if-else, and nested if',
          'else-if ladder',
          'switch statement',
          'for loop',
          'while loop',
          'do-while loop',
          'break and continue',
          'Nested loops',
          'Pattern printing',
          'Number-based logic problems',
        ],
        code_example: {
          title: 'Check Whether a Number Is Even or Odd',
          language: 'c',
          code: '#include <stdio.h>\n\nint main(void) {\n    int n = 17;\n    if (n % 2 == 0)\n        printf("Even\\n");\n    else\n        printf("Odd\\n");\n    return 0;\n}',
          output: 'Odd',
        },
        complexity_or_syntax:
          'Conditional statements select a path based on a condition. Loops repeat a block of code while a condition or iteration rule is satisfied.',
        practice_questions: [
          {
            q: 'What is the difference between while and do-while?',
            a: 'while checks the condition before executing the loop body, whereas do-while executes the body at least once before checking the condition.',
          },
          { q: 'What does break do?', a: 'break terminates the nearest enclosing loop or switch statement.' },
          {
            q: 'What is the purpose of continue?',
            a: 'continue skips the remaining statements in the current loop iteration and proceeds to the next iteration.',
          },
        ],
      },
      {
        slug: 'c-functions-and-recursion',
        title: 'Functions, Scope, and Recursion',
        difficulty: 'Intermediate',
        estimated_hours: 5,
        explanation:
          'Learn to divide programs into reusable functions, pass arguments, return values, understand variable scope, and solve problems using recursion.',
        key_points: [
          'Function declaration and definition',
          'Function parameters and return values',
          'Call by value',
          'Local and global variables',
          'Storage classes: auto, static, extern, register',
          'Recursion and base cases',
          'Recursive factorial and Fibonacci',
          'Function prototypes',
          'Standard library functions',
        ],
        code_example: {
          title: 'Factorial Using Recursion',
          language: 'c',
          code: '#include <stdio.h>\n\nint factorial(int n) {\n    if (n <= 1)\n        return 1;\n    return n * factorial(n - 1);\n}\n\nint main(void) {\n    printf("%d\\n", factorial(5));\n    return 0;\n}',
          output: '120',
        },
        complexity_or_syntax:
          'A recursive function calls itself and must have a base case. The factorial function has O(n) time complexity and O(n) call-stack space for this implementation.',
        practice_questions: [
          { q: 'What is recursion?', a: 'Recursion is a technique in which a function calls itself to solve smaller instances of a problem.' },
          {
            q: 'What is a function prototype?',
            a: "A function prototype declares a function's name, return type, and parameter types before its definition is used.",
          },
          {
            q: 'Does C support call by reference directly?',
            a: 'C uses call by value. Passing a pointer by value allows a function to modify the object that the pointer refers to.',
          },
        ],
      },
      {
        slug: 'c-arrays-and-strings',
        title: 'Arrays, Strings, and Multidimensional Arrays',
        difficulty: 'Intermediate',
        estimated_hours: 5,
        explanation:
          'Store and process collections of data using arrays and character strings. Practice searching, sorting, and common array problems.',
        key_points: [
          'One-dimensional arrays',
          'Array declaration and initialization',
          'Array traversal',
          'Two-dimensional arrays',
          'Matrix operations',
          'Character arrays and strings',
          "String terminator '\\0'",
          'String functions: strlen, strcpy, strcmp, strcat',
          'Linear search',
          'Bubble sort',
          'Array bounds and memory safety',
        ],
        code_example: {
          title: 'Find the Largest Element in an Array',
          language: 'c',
          code: '#include <stdio.h>\n\nint main(void) {\n    int a[] = {12, 5, 28, 9};\n    int n = sizeof(a) / sizeof(a[0]);\n    int max = a[0];\n\n    for (int i = 1; i < n; i++) {\n        if (a[i] > max)\n            max = a[i];\n    }\n\n    printf("Largest: %d\\n", max);\n    return 0;\n}',
          output: 'Largest: 28',
        },
        complexity_or_syntax:
          'Array indexing starts at 0. Finding the maximum requires O(n) time and O(1) extra space. C strings are character arrays terminated by a null character.',
        practice_questions: [
          { q: 'What is an array?', a: 'An array is a collection of elements of the same type stored in contiguous memory locations.' },
          {
            q: "Why does a C string end with '\\0'?",
            a: 'The null character marks the end of a C string so string-processing functions know where the text terminates.',
          },
          { q: 'What is the time complexity of linear search?', a: 'O(n) in the worst case, because it may inspect every element.' },
        ],
      },
      {
        slug: 'c-pointers-and-memory',
        title: 'Pointers and Dynamic Memory Management',
        difficulty: 'Advanced',
        estimated_hours: 7,
        explanation:
          'Understand addresses, pointer operations, arrays and pointers, pointer arithmetic, and dynamic allocation. This topic is especially important for C interviews and systems programming.',
        key_points: [
          'Memory addresses',
          'Pointer declaration and initialization',
          'Address-of (&) and dereference (*)',
          'Null pointers',
          'Pointer arithmetic',
          'Pointers and arrays',
          'Pointers to pointers',
          'Pointers and functions',
          'malloc(), calloc(), realloc(), free()',
          'Memory leaks and dangling pointers',
          'Stack and heap concepts',
        ],
        code_example: {
          title: 'Dynamic Memory Allocation',
          language: 'c',
          code: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *p = malloc(3 * sizeof(int));\n    if (p == NULL)\n        return 1;\n\n    p[0] = 10;\n    p[1] = 20;\n    p[2] = 30;\n    printf("%d\\n", p[1]);\n\n    free(p);\n    p = NULL;\n    return 0;\n}',
          output: '20',
        },
        complexity_or_syntax:
          'A pointer stores an address. malloc() allocates memory dynamically and returns NULL if allocation fails. Dynamically allocated memory must be released using free() when no longer needed.',
        practice_questions: [
          {
            q: 'What is a pointer?',
            a: "A pointer is an object that stores the address of another object or function, subject to C's pointer rules.",
          },
          {
            q: 'What is a dangling pointer?',
            a: 'A dangling pointer refers to an object or memory location whose lifetime has ended or whose storage is no longer valid.',
          },
          {
            q: 'What is the difference between malloc() and calloc()?',
            a: 'malloc() allocates a block of memory without initializing its contents. calloc() allocates an array-like block and initializes all bytes to zero.',
          },
        ],
      },
      {
        slug: 'c-structures-unions-and-enums',
        title: 'Structures, Unions, Enumerations, and Typedef',
        difficulty: 'Advanced',
        estimated_hours: 4,
        explanation:
          'Create custom data types that group related information and understand how structures, unions, enumerations, and typedef improve program organization.',
        key_points: [
          'Structure declaration and initialization',
          'Accessing members with dot operator',
          'Structure pointers and arrow operator',
          'Nested structures',
          'Arrays of structures',
          'Passing structures to functions',
          'Union memory sharing',
          'enum constants',
          'typedef',
          'Structure padding and alignment basics',
        ],
        code_example: {
          title: 'Using a Structure',
          language: 'c',
          code: '#include <stdio.h>\n\nstruct Student {\n    int id;\n    char grade;\n};\n\nint main(void) {\n    struct Student s = {101, \'A\'};\n    printf("ID: %d, Grade: %c\\n", s.id, s.grade);\n    return 0;\n}',
          output: 'ID: 101, Grade: A',
        },
        complexity_or_syntax:
          'A structure groups multiple members, potentially of different types. A union shares storage among its members, so its size is sufficient for its largest member plus any required alignment.',
        practice_questions: [
          {
            q: 'What is the difference between a structure and a union?',
            a: 'Structure members have separate storage within the object, while union members share the same storage area.',
          },
          {
            q: 'What is the arrow operator (->) used for?',
            a: 'It accesses a structure or union member through a pointer, such as ptr->id.',
          },
          { q: 'What is typedef?', a: 'typedef creates an alternative name for an existing type.' },
        ],
      },
      {
        slug: 'c-file-handling-and-preprocessor',
        title: 'File Handling, Preprocessor, and Bitwise Operations',
        difficulty: 'Advanced',
        estimated_hours: 5,
        explanation:
          'Learn to read and write files, use preprocessor directives, understand macros, and manipulate individual bits for low-level programming.',
        key_points: [
          'FILE pointer',
          'fopen() and fclose()',
          'fprintf() and fscanf()',
          'fgets() and fputs()',
          'Binary file functions',
          'File modes: r, w, a, rb, wb',
          'Preprocessor directives',
          '#include and #define',
          'Macros and conditional compilation',
          'Bitwise AND, OR, XOR, NOT',
          'Left and right shift',
          'Setting, clearing, and checking bits',
        ],
        code_example: {
          title: 'Writing and Reading a File',
          language: 'c',
          code: '#include <stdio.h>\n\nint main(void) {\n    FILE *file = fopen("notes.txt", "w");\n    if (file == NULL)\n        return 1;\n\n    fprintf(file, "C Programming\\n");\n    fclose(file);\n\n    file = fopen("notes.txt", "r");\n    if (file == NULL)\n        return 1;\n\n    char line[100];\n    if (fgets(line, sizeof(line), file) != NULL)\n        printf("%s", line);\n\n    fclose(file);\n    return 0;\n}',
          output: 'C Programming',
        },
        complexity_or_syntax:
          'File operations use a FILE pointer and should check whether fopen() succeeded. Bitwise operators work on integer representations and are commonly used in embedded programming and flags.',
        practice_questions: [
          { q: 'What does fopen() return?', a: 'It returns a FILE pointer on success and NULL if the file cannot be opened.' },
          {
            q: 'What is the purpose of #define?',
            a: 'It defines a preprocessor macro or symbolic constant that is processed before compilation.',
          },
          {
            q: 'What does the bitwise XOR operator do?',
            a: 'XOR produces 1 for a bit position when the corresponding input bits differ, and 0 when they are the same.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'systems-programmer', 'embedded-systems-engineer', 'firmware-engineer', 'backend-developer', 'competitive-programmer'],
    resources: [
      { type: 'documentation', title: 'C Reference - cppreference', url: 'https://en.cppreference.com/w/c', is_free: true },
      { type: 'documentation', title: 'GNU C Programming Documentation', url: 'https://www.gnu.org/software/gnu-c-manual/', is_free: true },
      { type: 'practice', title: 'GeeksforGeeks C Programming', url: 'https://www.geeksforgeeks.org/c-programming-language/', is_free: true },
      { type: 'practice', title: 'HackerRank C Practice', url: 'https://www.hackerrank.com/domains/c', is_free: true },
    ],
  },
  {
    slug: 'cpp',
    name: 'C++ Programming',
    kind: 'technical',
    domain: 'Programming',
    demand: 'Crucial',
    short_description:
      'Master C++ programming from fundamentals to advanced concepts. Learn object-oriented programming, STL, templates, memory management, and modern C++ features for interviews and competitive programming.',
    importance: {
      summary:
        'C++ is widely used for problem-solving, competitive programming, performance-sensitive applications, and systems development. It is a valuable language for campus placements and technical interviews.',
      where_used: [
        'Campus placement coding interviews',
        'Competitive programming',
        'GATE CS programming practice',
        'Game development',
        'Systems and performance-critical software',
        'Embedded and robotics applications',
      ],
    },
    types: [
      {
        name: 'Procedural C++',
        description: 'Uses functions and structured programming techniques to organize programs.',
        items: ['Functions', 'Control flow', 'Arrays and pointers'],
      },
      {
        name: 'Object-Oriented C++',
        description: 'Organizes programs around classes and objects.',
        items: ['Classes and objects', 'Inheritance', 'Polymorphism', 'Encapsulation'],
      },
      {
        name: 'Generic Programming',
        description: 'Uses templates to write reusable code that works with multiple data types.',
        items: ['Function templates', 'Class templates', 'STL containers and algorithms'],
      },
      {
        name: 'Modern C++',
        description: 'Uses modern language features to improve safety, clarity, and efficiency.',
        items: ['Auto and range-based loops', 'Smart pointers', 'Lambda expressions', 'Move semantics', 'Standard library utilities'],
      },
    ],
    topics: [
      {
        slug: 'cpp-basics',
        title: 'C++ Fundamentals and Syntax',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Learn the structure of a C++ program, basic data types, variables, operators, input-output statements, and compilation.',
        key_points: [
          'Structure of a C++ program',
          'main() function',
          '#include and namespaces',
          'Variables and constants',
          'Data types',
          'Type conversion',
          'Operators',
          'cin and cout',
          'Comments and formatting',
          'Compilation process',
        ],
        code_example: {
          title: 'Basic C++ Program',
          language: 'cpp',
          code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int age = 20;\n    cout << "Age: " << age << endl;\n    return 0;\n}',
          output: 'Age: 20',
        },
        complexity_or_syntax:
          'C++ supports procedural and object-oriented programming. cout is used for output and cin for input through the iostream library.',
        practice_questions: [
          { q: 'What is the purpose of the main() function?', a: 'It is the standard entry point of a hosted C++ program.' },
          { q: 'What is a namespace?', a: 'A namespace groups identifiers and helps prevent naming conflicts.' },
          {
            q: 'What is the difference between cin and cout?',
            a: 'cin reads input from the standard input stream, while cout writes output to the standard output stream.',
          },
        ],
      },
      {
        slug: 'cpp-control-functions-arrays',
        title: 'Control Flow, Functions, and Arrays',
        difficulty: 'Beginner',
        estimated_hours: 5,
        explanation:
          'Build programming logic using conditional statements, loops, functions, arrays, and strings. Practice common coding interview problems.',
        key_points: [
          'if, else-if, and switch',
          'for, while, and do-while',
          'break and continue',
          'Function declaration and definition',
          'Function overloading',
          'Default arguments',
          'Pass by value and reference',
          'Arrays and multidimensional arrays',
          'Strings and string operations',
          'Recursion',
        ],
        code_example: {
          title: 'Function to Find the Maximum',
          language: 'cpp',
          code: '#include <iostream>\nusing namespace std;\n\nint maximum(int a, int b) {\n    return (a > b) ? a : b;\n}\n\nint main() {\n    cout << maximum(12, 25) << endl;\n    return 0;\n}',
          output: '25',
        },
        complexity_or_syntax:
          'Functions improve modularity and reuse. Passing by reference using & allows a function to access the original object rather than a separate copy.',
        practice_questions: [
          {
            q: 'What is function overloading?',
            a: 'Function overloading allows multiple functions to share a name while having different parameter lists.',
          },
          {
            q: 'What is the difference between pass by value and pass by reference?',
            a: 'Pass by value creates a separate parameter value, while pass by reference allows the function to refer to the original object.',
          },
          { q: 'What is recursion?', a: 'Recursion is a technique in which a function calls itself to solve a smaller version of a problem.' },
        ],
      },
      {
        slug: 'cpp-oop',
        title: 'Object-Oriented Programming in C++',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Understand how classes and objects model real-world entities and how inheritance, encapsulation, abstraction, and polymorphism support reusable software.',
        key_points: [
          'Classes and objects',
          'Access specifiers',
          'Constructors and destructors',
          'Copy constructor',
          'this pointer',
          'Encapsulation and abstraction',
          'Inheritance and its types',
          'Function overriding',
          'Virtual functions',
          'Compile-time and runtime polymorphism',
          'Operator overloading',
          'Friend functions',
        ],
        code_example: {
          title: 'Class and Object Example',
          language: 'cpp',
          code: '#include <iostream>\nusing namespace std;\n\nclass Student {\npublic:\n    string name;\n    void display() {\n        cout << name << endl;\n    }\n};\n\nint main() {\n    Student s;\n    s.name = "Asha";\n    s.display();\n    return 0;\n}',
          output: 'Asha',
        },
        complexity_or_syntax:
          'A class defines a user-defined type. An object is an instance of that class. Virtual functions enable runtime polymorphism through dynamic dispatch.',
        practice_questions: [
          { q: 'What is encapsulation?', a: 'Encapsulation combines data and related methods within a class and controls access to its internal state.' },
          { q: 'What is a constructor?', a: 'A constructor is a special member function called when an object is initialized.' },
          {
            q: 'What is runtime polymorphism in C++?',
            a: 'Runtime polymorphism is commonly achieved using virtual functions and base-class pointers or references that dispatch to derived-class implementations.',
          },
        ],
      },
      {
        slug: 'cpp-pointers-memory',
        title: 'Pointers, References, and Memory Management',
        difficulty: 'Intermediate',
        estimated_hours: 5,
        explanation:
          'Learn how C++ handles addresses, references, dynamic memory, and object lifetime. Understand safer modern memory management techniques.',
        key_points: [
          'Pointers and dereferencing',
          'References',
          'Pointer arithmetic',
          'Pointers to objects',
          'Dynamic allocation with new and delete',
          'Memory leaks and dangling pointers',
          'Stack and heap',
          'Const correctness',
          'Smart pointers: unique_ptr and shared_ptr',
          'RAII principle',
        ],
        code_example: {
          title: 'Using a Smart Pointer',
          language: 'cpp',
          code: '#include <iostream>\n#include <memory>\nusing namespace std;\n\nint main() {\n    unique_ptr<int> value = make_unique<int>(42);\n    cout << *value << endl;\n    return 0;\n}',
          output: '42',
        },
        complexity_or_syntax:
          'A pointer stores an address, while a reference acts as an alias to an existing object. Smart pointers manage object lifetime automatically according to their ownership model.',
        practice_questions: [
          {
            q: 'What is the difference between a pointer and a reference?',
            a: 'A pointer stores an address and can be reassigned or null. A reference is an alias that must be initialized to refer to an object and cannot be reseated.',
          },
          {
            q: 'What is RAII?',
            a: 'Resource Acquisition Is Initialization ties resource management to object lifetime, allowing resources to be released automatically when objects are destroyed.',
          },
          { q: 'What is unique_ptr?', a: 'unique_ptr is a smart pointer that provides exclusive ownership of a dynamically managed object.' },
        ],
      },
      {
        slug: 'cpp-stl-containers',
        title: 'Standard Template Library: Containers',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Use STL containers to store and manage data efficiently. Learn which container fits common data structures and interview problems.',
        key_points: [
          'STL overview',
          'vector',
          'array',
          'list',
          'deque',
          'stack',
          'queue',
          'priority_queue',
          'set and multiset',
          'map and multimap',
          'unordered_set and unordered_map',
          'Iterators',
        ],
        code_example: {
          title: 'Using a Vector',
          language: 'cpp',
          code: '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> numbers = {10, 20, 30};\n    numbers.push_back(40);\n\n    for (int value : numbers)\n        cout << value << " ";\n\n    return 0;\n}',
          output: '10 20 30 40',
        },
        complexity_or_syntax:
          'vector provides dynamic contiguous storage with amortized O(1) insertion at the end. map stores ordered key-value pairs, while unordered_map typically offers average O(1) lookup.',
        practice_questions: [
          {
            q: 'What is STL?',
            a: 'The Standard Template Library is a collection of generic containers, algorithms, iterators, and related utilities in C++.',
          },
          {
            q: 'What is the difference between vector and list?',
            a: 'vector stores elements contiguously and supports efficient random access. list is a linked list with efficient insertion and deletion at known positions but no constant-time random access.',
          },
          {
            q: 'When should unordered_map be used?',
            a: 'Use unordered_map for key-value lookup when ordering is unnecessary and average constant-time operations are useful.',
          },
        ],
      },
      {
        slug: 'cpp-stl-algorithms-templates',
        title: 'STL Algorithms, Templates, and Lambda Expressions',
        difficulty: 'Advanced',
        estimated_hours: 5,
        explanation:
          'Write reusable generic code and solve problems efficiently using standard algorithms, iterators, templates, and lambda expressions.',
        key_points: [
          'Function templates',
          'Class templates',
          'Template parameters',
          'Iterators and iterator categories',
          'sort and stable_sort',
          'find and count',
          'binary_search',
          'lower_bound and upper_bound',
          'accumulate',
          'Lambda expressions',
          'Custom comparators',
          'Algorithm complexity',
        ],
        code_example: {
          title: 'Sorting and Searching with STL',
          language: 'cpp',
          code: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> values = {8, 3, 5, 1};\n    sort(values.begin(), values.end());\n\n    for (int x : values)\n        cout << x << " ";\n\n    cout << "\\nFound: " << binary_search(values.begin(), values.end(), 5);\n    return 0;\n}',
          output: '1 3 5 8 \nFound: 1',
        },
        complexity_or_syntax:
          'STL algorithms operate on iterator ranges. sort typically runs in O(n log n), while binary_search requires a sorted range and runs in O(log n) comparisons.',
        practice_questions: [
          { q: 'What is a template in C++?', a: 'A template allows functions or classes to be written generically for different types.' },
          {
            q: 'What is a lambda expression?',
            a: 'A lambda is an anonymous function object that can be defined inline, optionally capturing variables from its surrounding scope.',
          },
          {
            q: 'What is the difference between lower_bound and binary_search?',
            a: 'lower_bound returns an iterator to the first element not less than a value in a sorted range. binary_search returns whether the value exists.',
          },
        ],
      },
      {
        slug: 'cpp-modern-features-and-exceptions',
        title: 'Modern C++, Exception Handling, and Best Practices',
        difficulty: 'Advanced',
        estimated_hours: 5,
        explanation:
          'Explore modern C++ features and robust error handling. Learn how to write safer, more maintainable programs using exceptions and contemporary language utilities.',
        key_points: [
          'C++11 and later feature overview',
          'auto and decltype',
          'Range-based for loops',
          'nullptr',
          'Move semantics and std::move',
          'Exception handling: try, catch, throw',
          'Standard exceptions',
          'const and constexpr',
          'Optional and variant basics',
          'File streams',
          'Code organization and headers',
          'Compiler warnings and debugging',
        ],
        code_example: {
          title: 'Handling an Exception',
          language: 'cpp',
          code: '#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nint divide(int a, int b) {\n    if (b == 0)\n        throw runtime_error("Division by zero");\n    return a / b;\n}\n\nint main() {\n    try {\n        cout << divide(10, 0);\n    } catch (const exception& e) {\n        cout << e.what();\n    }\n    return 0;\n}',
          output: 'Division by zero',
        },
        complexity_or_syntax:
          'Exceptions transfer control to a matching handler when an exceptional condition is thrown. Use const references to avoid unnecessary copies when inspecting exception objects.',
        practice_questions: [
          {
            q: 'What is the purpose of nullptr?',
            a: 'nullptr represents a null pointer and has a dedicated type that avoids some ambiguities associated with integer zero.',
          },
          {
            q: 'What is move semantics?',
            a: 'Move semantics allow resources to be transferred from one object to another instead of performing an expensive copy when appropriate.',
          },
          {
            q: 'What is the difference between throw and catch?',
            a: 'throw raises an exception, while catch handles an exception of a matching type.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-engineer', 'systems-programmer', 'competitive-programmer', 'game-developer', 'embedded-systems-engineer', 'backend-developer'],
    resources: [
      { type: 'documentation', title: 'C++ Reference', url: 'https://en.cppreference.com/w/', is_free: true },
      { type: 'documentation', title: 'LearnCpp', url: 'https://www.learncpp.com/', is_free: true },
      { type: 'practice', title: 'HackerRank C++ Practice', url: 'https://www.hackerrank.com/domains/cpp', is_free: true },
      { type: 'practice', title: 'LeetCode', url: 'https://leetcode.com/', is_free: true },
    ],
  },
  {
    slug: 'web-development',
    name: 'Web Development',
    kind: 'technical',
    domain: 'Software Development',
    demand: 'Crucial',
    short_description:
      'Learn to build responsive, interactive, and modern websites using HTML, CSS, JavaScript, frontend frameworks, backend technologies, APIs, and databases.',
    importance: {
      summary:
        'Web development is a practical skill for building websites, web applications, SaaS products, and full-stack platforms. It is valuable for internships, campus placements, freelance work, and startup development.',
      where_used: [
        'Frontend and full-stack developer roles',
        'Campus placement projects',
        'Startup and SaaS product development',
        'Freelancing and website development',
        'Backend API development',
        'Cloud-based web applications',
      ],
    },
    types: [
      {
        name: 'Frontend Development',
        description: 'Builds the user interface and interactive experience that users see in a browser.',
        items: ['HTML', 'CSS', 'JavaScript', 'Responsive design', 'React and other frontend frameworks'],
      },
      {
        name: 'Backend Development',
        description: 'Builds server-side logic, APIs, authentication, and data processing.',
        items: ['Node.js', 'Python frameworks', 'Java backend frameworks', 'REST APIs', 'Server-side validation'],
      },
      {
        name: 'Full-Stack Development',
        description: 'Combines frontend and backend development to build complete web applications.',
        items: ['Frontend UI', 'Backend services', 'Database integration', 'Authentication', 'Deployment'],
      },
      {
        name: 'Web Application Development',
        description: 'Creates interactive browser-based applications that provide functionality beyond static pages.',
        items: ['Dashboards', 'E-commerce applications', 'Learning platforms', 'SaaS products', 'Progressive Web Apps'],
      },
    ],
    topics: [
      {
        slug: 'web-html-fundamentals',
        title: 'HTML Fundamentals and Semantic Structure',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Learn how webpages are structured using HTML elements. Build accessible and meaningful page layouts using semantic tags, forms, links, and media elements.',
        key_points: [
          'HTML document structure',
          'Headings and paragraphs',
          'Links and images',
          'Lists and tables',
          'Forms and input types',
          'Semantic HTML elements',
          'Attributes and element nesting',
          'Accessibility basics',
          'HTML entities',
          'Meta tags and page titles',
        ],
        code_example: {
          title: 'Create a Basic Webpage',
          language: 'html',
          code: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>My First Page</title>\n</head>\n<body>\n  <h1>Welcome</h1>\n  <p>Learning web development.</p>\n  <a href="https://example.com">Visit Example</a>\n</body>\n</html>',
          output: 'A webpage displaying a heading, paragraph, and clickable link.',
        },
        complexity_or_syntax:
          'HTML is a markup language used to describe webpage structure. Semantic elements such as header, nav, main, section, and footer communicate the meaning of page content.',
        practice_questions: [
          { q: 'What is HTML?', a: 'HTML is a markup language used to structure content on webpages.' },
          {
            q: 'What is the difference between div and semantic elements?',
            a: 'div is a generic container, while semantic elements such as main and article describe the purpose of their content.',
          },
          {
            q: 'What is the purpose of the alt attribute in an image?',
            a: 'The alt attribute provides alternative text for an image, supporting accessibility and serving as a fallback when the image cannot be displayed.',
          },
        ],
      },
      {
        slug: 'web-css-and-responsive-design',
        title: 'CSS, Layout, and Responsive Design',
        difficulty: 'Beginner',
        estimated_hours: 5,
        explanation:
          'Style webpages using CSS and create layouts that adapt to different screen sizes. Learn modern layout systems and basic visual design principles.',
        key_points: [
          'CSS syntax and selectors',
          'Colors, typography, and backgrounds',
          'Box model',
          'Margin, padding, and border',
          'Display and positioning',
          'Flexbox',
          'CSS Grid',
          'Media queries',
          'Responsive units',
          'Transitions and animations',
          'CSS variables',
          'Basic accessibility and contrast',
        ],
        code_example: {
          title: 'Responsive Card Layout',
          language: 'css',
          code: '.card {\n  width: min(90%, 400px);\n  margin: 20px auto;\n  padding: 24px;\n  border-radius: 12px;\n  box-shadow: 0 2px 8px #0002;\n}\n\n@media (max-width: 600px) {\n  .card {\n    padding: 16px;\n  }\n}',
          output: 'A centered card with rounded corners and smaller padding on narrow screens.',
        },
        complexity_or_syntax:
          'CSS controls presentation. Flexbox is useful for one-dimensional layouts, while Grid is designed for two-dimensional row-and-column layouts.',
        practice_questions: [
          { q: 'What is the CSS box model?', a: 'The box model describes an element as content surrounded by padding, border, and margin.' },
          {
            q: 'What is the difference between Flexbox and Grid?',
            a: 'Flexbox primarily handles one-dimensional layouts, while Grid handles two-dimensional layouts.',
          },
          {
            q: 'What is a media query?',
            a: 'A media query applies CSS rules based on conditions such as viewport width, orientation, or user preferences.',
          },
        ],
      },
      {
        slug: 'web-javascript-fundamentals',
        title: 'JavaScript Fundamentals and DOM',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Make webpages interactive using JavaScript. Learn variables, functions, arrays, objects, events, DOM manipulation, and asynchronous programming fundamentals.',
        key_points: [
          'Variables: let, const, and var',
          'Data types and operators',
          'Conditions and loops',
          'Functions and arrow functions',
          'Arrays and objects',
          'Array methods: map, filter, reduce',
          'DOM selection and manipulation',
          'Event handling',
          'Form validation',
          'Scope and closures',
          'Promises and async/await',
          'JSON',
        ],
        code_example: {
          title: 'Update Webpage Content with JavaScript',
          language: 'javascript',
          code: '<button id="btn">Click me</button>\n<p id="message"></p>\n\n<script>\n  const button = document.querySelector("#btn");\n  const message = document.querySelector("#message");\n\n  button.addEventListener("click", () => {\n    message.textContent = "Hello, Web!";\n  });\n</script>',
          output: 'Clicking the button displays Hello, Web! below it.',
        },
        complexity_or_syntax:
          'JavaScript runs in browsers and other environments. The DOM represents a webpage as a tree of objects that scripts can inspect and modify.',
        practice_questions: [
          { q: 'What is the DOM?', a: 'The Document Object Model is a programming interface that represents a webpage as a tree of objects.' },
          {
            q: 'What is the difference between let and const?',
            a: 'let allows reassignment, while const prevents reassignment of the binding. A const object may still have mutable properties.',
          },
          { q: 'What is a Promise?', a: 'A Promise represents the eventual completion or failure of an asynchronous operation.' },
        ],
      },
      {
        slug: 'web-react-frontend',
        title: 'React and Component-Based Frontend Development',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Build reusable user interfaces with React. Understand components, props, state, hooks, event handling, and frontend application structure.',
        key_points: [
          'React introduction',
          'JSX syntax',
          'Functional components',
          'Props and component composition',
          'State and useState',
          'Event handling',
          'Conditional rendering',
          'Lists and keys',
          'useEffect',
          'Controlled forms',
          'React Router basics',
          'Reusable component design',
        ],
        code_example: {
          title: 'React Counter Component',
          language: 'jsx',
          code: 'import { useState } from "react";\n\nexport default function Counter() {\n  const [count, setCount] = useState(0);\n\n  return (\n    <button onClick={() => setCount(count + 1)}>\n      Count: {count}\n    </button>\n  );\n}',
          output: 'A button displaying Count: 0 that increases the count each time it is clicked.',
        },
        complexity_or_syntax:
          'React components describe UI using JSX. State updates cause React to render the component again with the updated value.',
        practice_questions: [
          {
            q: 'What is a React component?',
            a: 'A React component is a reusable unit of UI, commonly defined as a JavaScript function that returns JSX.',
          },
          {
            q: 'What is the difference between props and state?',
            a: 'Props are inputs passed from a parent component, while state is data managed within a component or hook.',
          },
          { q: 'Why are keys used when rendering lists?', a: 'Keys help React identify list items consistently during updates and reconciliation.' },
        ],
      },
      {
        slug: 'web-backend-and-rest-apis',
        title: 'Backend Development and REST APIs',
        difficulty: 'Advanced',
        estimated_hours: 7,
        explanation:
          'Understand server-side development, HTTP requests, REST API design, routing, validation, authentication, and how frontend applications communicate with backend services.',
        key_points: [
          'Client-server architecture',
          'HTTP request and response',
          'HTTP methods and status codes',
          'REST principles',
          'API endpoints and routing',
          'Request parameters and JSON bodies',
          'Server-side validation',
          'Authentication and authorization',
          'Middleware',
          'Error handling',
          'CORS basics',
          'API testing',
        ],
        code_example: {
          title: 'Create a Simple REST API with Flask',
          language: 'python',
          code: 'from flask import Flask, jsonify\n\napp = Flask(__name__)\n\n@app.get("/api/message")\ndef message():\n    return jsonify({"message": "Hello from API"})\n\nif __name__ == "__main__":\n    app.run(debug=True)',
          output: 'GET /api/message returns {"message": "Hello from API"}',
        },
        complexity_or_syntax:
          'REST APIs commonly use HTTP methods such as GET, POST, PUT, PATCH, and DELETE. APIs should validate input and return appropriate status codes.',
        practice_questions: [
          {
            q: 'What is a REST API?',
            a: 'A REST API exposes resources through HTTP and follows architectural constraints such as stateless communication and a uniform interface.',
          },
          {
            q: 'What is the difference between GET and POST?',
            a: 'GET is intended to retrieve a resource, while POST is commonly used to submit data or trigger resource-related processing.',
          },
          {
            q: 'What is middleware?',
            a: 'Middleware is code that runs during request-response processing, often for logging, authentication, validation, or error handling.',
          },
        ],
      },
      {
        slug: 'web-databases-and-authentication',
        title: 'Database Integration, Authentication, and Security',
        difficulty: 'Advanced',
        estimated_hours: 6,
        explanation:
          'Connect web applications to databases and implement secure user authentication. Learn how to protect application data and manage user sessions.',
        key_points: [
          'Relational and NoSQL databases',
          'Database CRUD operations',
          'ORM concepts',
          'Connection pooling basics',
          'User registration and login',
          'Password hashing',
          'Sessions and cookies',
          'Token-based authentication',
          'Role-based access control',
          'SQL injection prevention',
          'XSS and CSRF basics',
          'Environment variables and secrets',
        ],
        code_example: {
          title: 'Parameterized SQL Query',
          language: 'python',
          code: 'import sqlite3\n\nconnection = sqlite3.connect("app.db")\nconnection.execute(\n    "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT)"\n)\nconnection.execute(\n    "INSERT INTO users (name) VALUES (?)",\n    ("Asha",)\n)\nconnection.commit()\n\nrows = connection.execute(\n    "SELECT name FROM users WHERE name = ?",\n    ("Asha",)\n).fetchall()\nprint(rows)\nconnection.close()',
          output: '[("Asha",)]',
        },
        complexity_or_syntax:
          'Parameterized queries separate SQL structure from user input and help prevent SQL injection. Passwords should be stored using an appropriate password-hashing algorithm, not as plain text.',
        practice_questions: [
          { q: 'What is authentication?', a: 'Authentication verifies the identity of a user or system.' },
          {
            q: 'What is authorization?',
            a: 'Authorization determines what an authenticated user or system is permitted to access or perform.',
          },
          {
            q: 'How can SQL injection be prevented?',
            a: 'Use parameterized queries or prepared statements, validate input, and avoid building SQL commands through unsafe string concatenation.',
          },
        ],
      },
      {
        slug: 'web-deployment-and-performance',
        title: 'Deployment, Testing, and Web Performance',
        difficulty: 'Advanced',
        estimated_hours: 5,
        explanation:
          'Prepare web applications for production by learning version control, testing, deployment, performance optimization, and basic monitoring.',
        key_points: [
          'Git and GitHub workflow',
          'Environment configuration',
          'Build and production mode',
          'Hosting frontend applications',
          'Backend deployment basics',
          'Domain names and DNS',
          'HTTPS and TLS',
          'Testing and debugging',
          'Browser developer tools',
          'Performance optimization',
          'Caching and lazy loading',
          'Logging and monitoring',
        ],
        code_example: {
          title: 'Build a Production Frontend',
          language: 'bash',
          code: 'npm install\nnpm run build',
          output: 'Installs project dependencies and generates the production build using the configured package scripts.',
        },
        complexity_or_syntax:
          'A production build optimizes application assets for deployment. Performance improvements may include reducing bundle size, compressing assets, caching resources, and loading noncritical content later.',
        practice_questions: [
          {
            q: 'What is deployment?',
            a: 'Deployment is the process of making an application available in an environment where users or other systems can access it.',
          },
          {
            q: 'What is the difference between development and production builds?',
            a: 'Development builds prioritize debugging and fast iteration, while production builds generally optimize assets and remove development-only behavior.',
          },
          {
            q: 'What is caching?',
            a: 'Caching stores reusable data or resources temporarily so future requests can be served faster and reduce repeated work.',
          },
        ],
      },
    ],
    linked_career_slugs: ['frontend-developer', 'backend-developer', 'full-stack-developer', 'web-developer', 'software-engineer', 'ui-engineer'],
    resources: [
      { type: 'documentation', title: 'MDN Web Docs', url: 'https://developer.mozilla.org/', is_free: true },
      { type: 'documentation', title: 'HTML Living Standard', url: 'https://html.spec.whatwg.org/', is_free: true },
      { type: 'documentation', title: 'CSS Documentation', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', is_free: true },
      { type: 'documentation', title: 'React Documentation', url: 'https://react.dev/', is_free: true },
      { type: 'practice', title: 'freeCodeCamp', url: 'https://www.freecodecamp.org/', is_free: true },
    ],
  },
  {
    slug: 'software-engineering',
    name: 'Software Engineering',
    kind: 'technical',
    domain: 'Computer Science',
    demand: 'Crucial',
    short_description:
      'Learn how to design, develop, test, maintain, and manage reliable software systems using structured engineering practices.',
    importance: {
      summary:
        'Software Engineering helps developers build software that is reliable, maintainable, scalable, secure, and delivered within realistic time and cost constraints. It is important for software development roles, project work, system design, and technical interviews.',
      where_used: [
        'Software development companies',
        'Product engineering teams',
        'Enterprise application development',
        'Web and mobile application projects',
        'Software testing and quality assurance',
        'System design and architecture',
        'Project planning and management',
        'Campus placement interviews',
      ],
    },
    types: [
      {
        name: 'Software Development Life Cycle Models',
        description: 'Different approaches used to organize software development from requirements to maintenance.',
        items: ['Waterfall Model', 'Incremental Model', 'Spiral Model', 'V-Model', 'Agile Model'],
      },
      {
        name: 'Software Testing',
        description: 'Methods used to verify that software behaves correctly and satisfies requirements.',
        items: ['Unit Testing', 'Integration Testing', 'System Testing', 'Acceptance Testing', 'Regression Testing'],
      },
      {
        name: 'Software Design',
        description: 'Techniques used to structure software into understandable and maintainable components.',
        items: ['Modular Design', 'Object-Oriented Design', 'Design Patterns', 'Architectural Design', 'UML Modeling'],
      },
      {
        name: 'Software Maintenance',
        description: 'Activities performed after software is delivered to improve, repair, or adapt it.',
        items: ['Corrective Maintenance', 'Adaptive Maintenance', 'Perfective Maintenance', 'Preventive Maintenance'],
      },
    ],
    topics: [
      {
        slug: 'software-engineering-fundamentals',
        title: 'Introduction to Software Engineering',
        difficulty: 'Beginner',
        estimated_hours: 4,
        explanation:
          'Software Engineering is the systematic application of engineering principles to software development. It focuses on producing quality software through planned processes rather than relying only on coding.',
        key_points: [
          'Software includes programs, documentation, and related data.',
          'Software Engineering applies systematic, disciplined, and measurable approaches.',
          'Software is developed, not manufactured like physical products.',
          'Software maintenance often takes a significant portion of its lifecycle cost.',
          'Quality software should be reliable, usable, maintainable, and efficient.',
        ],
        code_example: {
          title: 'A Simple Software Requirement',
          language: 'python',
          code: 'def calculate_total(price, quantity):\n    return price * quantity\n\nprint(calculate_total(100, 3))',
          output: '300',
        },
        complexity_or_syntax:
          'A simple function demonstrates how a small requirement can be translated into a reusable software component.',
        practice_questions: [
          {
            q: 'What is Software Engineering?',
            a: 'It is the systematic application of engineering principles, methods, and tools to develop, operate, and maintain software.',
          },
          {
            q: 'Why is Software Engineering needed?',
            a: 'It helps manage complexity, improve software quality, reduce development risks, and make software easier to maintain.',
          },
        ],
      },
      {
        slug: 'software-development-life-cycle',
        title: 'Software Development Life Cycle (SDLC)',
        difficulty: 'Beginner',
        estimated_hours: 6,
        explanation:
          'The Software Development Life Cycle defines the major stages involved in building software, from understanding requirements to maintaining the delivered product.',
        key_points: [
          'Typical phases include planning, requirements analysis, design, implementation, testing, deployment, and maintenance.',
          'Each phase produces outputs that support the next phase.',
          'The exact phases and their order depend on the development model.',
          'Proper planning helps control cost, schedule, and project risks.',
          'Maintenance continues after the software is released.',
        ],
        code_example: {
          title: 'Representing SDLC Phases',
          language: 'python',
          code: 'phases = [\n    "Requirements",\n    "Design",\n    "Implementation",\n    "Testing",\n    "Deployment",\n    "Maintenance"\n]\n\nfor phase in phases:\n    print(phase)',
          output: 'Requirements\nDesign\nImplementation\nTesting\nDeployment\nMaintenance',
        },
        complexity_or_syntax:
          'SDLC is a process model rather than an algorithm; its stages organize project activities and deliverables.',
        practice_questions: [
          {
            q: 'What are the major phases of SDLC?',
            a: 'Planning, requirements analysis, design, implementation, testing, deployment, and maintenance.',
          },
          {
            q: 'What is the purpose of the maintenance phase?',
            a: 'To correct defects, adapt software to changes, improve functionality, and prevent future problems.',
          },
        ],
      },
      {
        slug: 'sdlc-models',
        title: 'Software Process Models',
        difficulty: 'Intermediate',
        estimated_hours: 7,
        explanation:
          'Software process models define how development activities are arranged and managed. Different models suit different project requirements, risks, and levels of uncertainty.',
        key_points: [
          'Waterfall follows a largely sequential process.',
          'Incremental development delivers software in multiple functional releases.',
          'The Spiral Model emphasizes risk analysis and iterative development.',
          'The V-Model connects development stages with corresponding testing stages.',
          'Agile supports iterative delivery, feedback, and changing requirements.',
          'No single process model is ideal for every project.',
        ],
        code_example: {
          title: 'A Simple Incremental Release Plan',
          language: 'python',
          code: 'releases = [\n    "Release 1: Login",\n    "Release 2: User Profile",\n    "Release 3: Notifications"\n]\n\nfor release in releases:\n    print(release)',
          output: 'Release 1: Login\nRelease 2: User Profile\nRelease 3: Notifications',
        },
        complexity_or_syntax:
          'Process models describe project workflow and are selected based on factors such as requirement stability, risk, team size, and delivery expectations.',
        practice_questions: [
          {
            q: 'What is the main limitation of the Waterfall Model?',
            a: 'It is difficult and costly to accommodate major requirement changes after earlier phases have been completed.',
          },
          {
            q: 'Why is the Spiral Model useful for high-risk projects?',
            a: 'It incorporates repeated risk analysis and evaluation during development.',
          },
        ],
      },
      {
        slug: 'requirements-engineering',
        title: 'Requirements Engineering',
        difficulty: 'Intermediate',
        estimated_hours: 6,
        explanation:
          'Requirements Engineering identifies, analyzes, documents, validates, and manages what a software system must do and the constraints under which it must operate.',
        key_points: [
          'Functional requirements describe system features and behavior.',
          'Non-functional requirements describe quality attributes and constraints.',
          'Requirements gathering may use interviews, surveys, observation, and workshops.',
          'A Software Requirements Specification (SRS) documents agreed requirements.',
          'Requirements validation checks correctness, completeness, consistency, and feasibility.',
          'Requirements traceability connects requirements to design, implementation, and testing.',
        ],
        code_example: {
          title: 'Functional and Non-Functional Requirements',
          language: 'text',
          code: 'Functional Requirement:\nThe system shall allow users to reset their password.\n\nNon-Functional Requirement:\nThe password reset page shall load within 2 seconds under normal conditions.',
          output: 'A functional requirement describes a feature; a non-functional requirement describes a quality constraint.',
        },
        complexity_or_syntax:
          'Requirements are commonly documented using structured statements, use cases, user stories, and acceptance criteria.',
        practice_questions: [
          {
            q: 'What is the difference between functional and non-functional requirements?',
            a: 'Functional requirements specify what the system does; non-functional requirements specify qualities or constraints such as performance, security, and usability.',
          },
          {
            q: 'What is an SRS?',
            a: 'A Software Requirements Specification is a document that describes the functional and non-functional requirements of a software system.',
          },
        ],
      },
      {
        slug: 'software-design-and-uml',
        title: 'Software Design and UML',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Software design converts requirements into a blueprint describing components, interfaces, data structures, and interactions. UML provides standardized diagrams for modeling software systems.',
        key_points: [
          'High-level design describes system architecture and major components.',
          'Low-level design describes classes, methods, and detailed logic.',
          'Modularity divides a system into manageable components.',
          'Cohesion measures how closely related responsibilities within a module are.',
          'Coupling measures dependencies between modules; lower coupling is generally preferred.',
          'Common UML diagrams include use case, class, sequence, activity, and state diagrams.',
        ],
        code_example: {
          title: 'A Simple Class Design',
          language: 'python',
          code: 'class User:\n    def __init__(self, name, email):\n        self.name = name\n        self.email = email\n\n    def display(self):\n        return f"{self.name}: {self.email}"\n\nuser = User("Ravi", "ravi@example.com")\nprint(user.display())',
          output: 'Ravi: ravi@example.com',
        },
        complexity_or_syntax:
          'Design quality is improved through abstraction, encapsulation, modularity, high cohesion, and low coupling.',
        practice_questions: [
          {
            q: 'What is the difference between high-level and low-level design?',
            a: 'High-level design describes the overall architecture and components, while low-level design describes detailed classes, methods, and implementation logic.',
          },
          {
            q: 'What is the purpose of a UML class diagram?',
            a: 'It represents classes, their attributes and methods, and relationships such as inheritance and association.',
          },
        ],
      },
      {
        slug: 'software-testing-and-quality',
        title: 'Software Testing and Quality Assurance',
        difficulty: 'Intermediate',
        estimated_hours: 8,
        explanation:
          'Software testing evaluates software behavior to identify defects and verify that requirements are satisfied. Quality assurance focuses on improving the processes used to produce quality software.',
        key_points: [
          'Verification asks whether the product is being built correctly.',
          'Validation asks whether the correct product is being built.',
          'Unit testing checks individual components.',
          'Integration testing checks interactions between components.',
          'System testing evaluates the complete system.',
          'Acceptance testing checks whether the system meets user or business needs.',
          'Black-box testing focuses on inputs and outputs.',
          'White-box testing examines internal logic and structure.',
        ],
        code_example: {
          title: 'A Unit Test in Python',
          language: 'python',
          code: 'def add(a, b):\n    return a + b\n\nassert add(2, 3) == 5\nassert add(-1, 1) == 0\nprint("Tests passed")',
          output: 'Tests passed',
        },
        complexity_or_syntax:
          'Testing can be organized by test level, test technique, and test objective. Automated tests help detect regressions after code changes.',
        practice_questions: [
          {
            q: 'What is the difference between verification and validation?',
            a: 'Verification checks whether software conforms to specifications; validation checks whether it satisfies user needs.',
          },
          {
            q: 'What is regression testing?',
            a: 'Regression testing checks that previously working functionality remains correct after changes are made.',
          },
        ],
      },
      {
        slug: 'agile-scrum-and-project-management',
        title: 'Agile, Scrum, and Software Project Management',
        difficulty: 'Advanced',
        estimated_hours: 7,
        explanation:
          'Agile development emphasizes iterative delivery, collaboration, continuous feedback, and adapting to changing requirements. Scrum is a framework that organizes work into short iterations called sprints.',
        key_points: [
          'Agile values working software, collaboration, and responding to change.',
          'A Scrum sprint is a fixed-length iteration.',
          'The Product Owner manages and prioritizes the Product Backlog.',
          'The Scrum Master helps the team follow Scrum and remove impediments.',
          'Developers create the product increment during the sprint.',
          'Sprint Planning, Daily Scrum, Sprint Review, and Sprint Retrospective support team coordination.',
          'Project management considers scope, schedule, cost, quality, and risk.',
        ],
        code_example: {
          title: 'A Simple Sprint Backlog',
          language: 'text',
          code: 'Sprint Goal: Build basic user registration\n\nTasks:\n1. Create registration form\n2. Validate user input\n3. Store user details\n4. Add unit tests\n5. Review and demonstrate the feature',
          output: 'A small, prioritized set of tasks that supports one sprint goal.',
        },
        complexity_or_syntax:
          'Agile and Scrum are process frameworks, not programming languages. Their effectiveness depends on collaboration, clear goals, feedback, and realistic planning.',
        practice_questions: [
          {
            q: 'What is a sprint in Scrum?',
            a: 'A fixed-length period during which the Scrum team works to create a valuable product increment.',
          },
          {
            q: 'What is the difference between Agile and Scrum?',
            a: 'Agile is a set of values and principles; Scrum is a framework that implements an Agile approach.',
          },
        ],
      },
    ],
    linked_career_slugs: ['software-developer', 'software-engineer', 'quality-assurance-engineer', 'project-engineer', 'business-analyst', 'technical-lead'],
    resources: [
      { type: 'course', title: 'Software Engineering — NPTEL', url: 'https://nptel.ac.in/', is_free: true },
      { type: 'book', title: 'Software Engineering by Ian Sommerville — Pearson', url: 'https://www.pearson.com/', is_free: false },
      { type: 'reference', title: 'Agile Manifesto', url: 'https://agilemanifesto.org/', is_free: true },
      { type: 'reference', title: 'Scrum Guide', url: 'https://scrumguides.org/', is_free: true },
      { type: 'reference', title: 'UML Diagrams — Visual Paradigm Guide', url: 'https://www.visual-paradigm.com/guide/uml-unified-modeling-language/', is_free: true },
    ],
  },
];
