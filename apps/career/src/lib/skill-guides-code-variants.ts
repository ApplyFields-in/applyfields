import type { SkillGuideCodeExample } from './skill-guides-types';

/** Raw multi-line code: backslashes stay as written (so "\n" inside C strings is kept). */
const code = (s: TemplateStringsArray) => String.raw(s).trim();

/**
 * The same example in other languages, keyed by topic slug. The topic's own code_example stays the
 * first tab; these are the extra tabs. Only language-neutral topics (DSA, OOP) belong here.
 */
export const CODE_VARIANTS: Record<string, SkillGuideCodeExample[]> = {
  /* ---------------- DSA ---------------- */
  'arrays-strings-and-hashing': [
    {
      title: 'Two Sum Using a HashMap',
      language: 'java',
      code: code`
import java.util.*;

public class Main {
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[] { seen.get(complement), i };
            }
            seen.put(nums[i], i);
        }
        return new int[0];
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[] {2, 7, 11, 15}, 9)));
    }
}`,
      output: '[0, 1]',
    },
    {
      title: 'Two Sum Using unordered_map',
      language: 'cpp',
      code: code`
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int complement = target - nums[i];
        if (seen.count(complement)) return {seen[complement], i};
        seen[nums[i]] = i;
    }
    return {};
}

int main() {
    vector<int> r = twoSum({2, 7, 11, 15}, 9);
    cout << "[" << r[0] << ", " << r[1] << "]" << endl;
    return 0;
}`,
      output: '[0, 1]',
    },
    {
      title: 'Two Sum by Checking Pairs',
      language: 'c',
      code: code`
#include <stdio.h>

/* C has no built-in hash map, so this checks every pair: O(n^2) time, O(1) space. */
int main(void) {
    int nums[] = {2, 7, 11, 15};
    int n = 4, target = 9;

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                printf("[%d, %d]\n", i, j);
                return 0;
            }
        }
    }
    printf("[]\n");
    return 0;
}`,
      output: '[0, 1]',
    },
  ],

  'linked-lists-stacks-and-queues': [
    {
      title: 'Stack Using java.util.Stack',
      language: 'java',
      code: code`
import java.util.Stack;

public class Main {
    public static void main(String[] args) {
        Stack<Integer> stack = new Stack<>();
        stack.push(10);
        stack.push(20);
        stack.push(30);
        System.out.println(stack.pop());
        System.out.println(stack);
    }
}`,
      output: '30\n[10, 20]',
    },
    {
      title: 'Stack Using std::vector',
      language: 'cpp',
      code: code`
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> stack;
    stack.push_back(10);
    stack.push_back(20);
    stack.push_back(30);

    cout << stack.back() << endl;  // top
    stack.pop_back();

    cout << "[";
    for (size_t i = 0; i < stack.size(); i++) {
        cout << stack[i] << (i + 1 < stack.size() ? ", " : "");
    }
    cout << "]" << endl;
    return 0;
}`,
      output: '30\n[10, 20]',
    },
    {
      title: 'Stack Using an Array',
      language: 'c',
      code: code`
#include <stdio.h>

int stack[100];
int top = -1;

void push(int x) { stack[++top] = x; }
int pop(void) { return stack[top--]; }

int main(void) {
    push(10);
    push(20);
    push(30);
    printf("%d\n", pop());

    printf("[");
    for (int i = 0; i <= top; i++) {
        printf("%d%s", stack[i], i < top ? ", " : "");
    }
    printf("]\n");
    return 0;
}`,
      output: '30\n[10, 20]',
    },
  ],

  'searching-and-sorting': [
    {
      title: 'Binary Search',
      language: 'java',
      code: code`
public class Main {
    static int binarySearch(int[] arr, int target) {
        int left = 0, right = arr.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        System.out.println(binarySearch(new int[] {1, 3, 5, 7, 9}, 7));
    }
}`,
      output: '3',
    },
    {
      title: 'Binary Search',
      language: 'cpp',
      code: code`
#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& arr, int target) {
    int left = 0, right = (int)arr.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main() {
    cout << binarySearch({1, 3, 5, 7, 9}, 7) << endl;
    return 0;
}`,
      output: '3',
    },
    {
      title: 'Binary Search',
      language: 'c',
      code: code`
#include <stdio.h>

int binary_search(int arr[], int n, int target) {
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main(void) {
    int arr[] = {1, 3, 5, 7, 9};
    printf("%d\n", binary_search(arr, 5, 7));
    return 0;
}`,
      output: '3',
    },
  ],

  'recursion-and-backtracking': [
    {
      title: 'Generate All Subsets',
      language: 'java',
      code: code`
import java.util.*;

public class Main {
    static void backtrack(int[] nums, int index, List<Integer> path, List<List<Integer>> result) {
        result.add(new ArrayList<>(path));
        for (int i = index; i < nums.length; i++) {
            path.add(nums[i]);
            backtrack(nums, i + 1, path, result);
            path.remove(path.size() - 1);
        }
    }

    public static void main(String[] args) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(new int[] {1, 2}, 0, new ArrayList<>(), result);
        System.out.println(result);
    }
}`,
      output: '[[], [1], [1, 2], [2]]',
    },
    {
      title: 'Generate All Subsets',
      language: 'cpp',
      code: code`
#include <iostream>
#include <vector>
using namespace std;

void backtrack(const vector<int>& nums, int index, vector<int>& path) {
    cout << "[";
    for (size_t i = 0; i < path.size(); i++) cout << path[i] << (i + 1 < path.size() ? ", " : "");
    cout << "]" << endl;

    for (int i = index; i < (int)nums.size(); i++) {
        path.push_back(nums[i]);
        backtrack(nums, i + 1, path);
        path.pop_back();
    }
}

int main() {
    vector<int> path;
    backtrack({1, 2}, 0, path);
    return 0;
}`,
      output: '[]\n[1]\n[1, 2]\n[2]',
    },
    {
      title: 'Generate All Subsets',
      language: 'c',
      code: code`
#include <stdio.h>

int nums[] = {1, 2};
int n = 2;
int path[10];

void backtrack(int index, int size) {
    printf("[");
    for (int i = 0; i < size; i++) printf("%d%s", path[i], i < size - 1 ? ", " : "");
    printf("]\n");

    for (int i = index; i < n; i++) {
        path[size] = nums[i];
        backtrack(i + 1, size + 1);
    }
}

int main(void) {
    backtrack(0, 0);
    return 0;
}`,
      output: '[]\n[1]\n[1, 2]\n[2]',
    },
  ],

  'trees-and-binary-search-trees': [
    {
      title: 'Inorder Traversal of a Binary Tree',
      language: 'java',
      code: code`
class Node {
    int value;
    Node left, right;
    Node(int value) { this.value = value; }
}

public class Main {
    static void inorder(Node root) {
        if (root == null) return;
        inorder(root.left);
        System.out.print(root.value + " ");
        inorder(root.right);
    }

    public static void main(String[] args) {
        Node root = new Node(2);
        root.left = new Node(1);
        root.right = new Node(3);
        inorder(root);
    }
}`,
      output: '1 2 3',
    },
    {
      title: 'Inorder Traversal of a Binary Tree',
      language: 'cpp',
      code: code`
#include <iostream>
using namespace std;

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
    Node(int v) : value(v) {}
};

void inorder(Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->value << " ";
    inorder(root->right);
}

int main() {
    Node root(2), a(1), b(3);
    root.left = &a;
    root.right = &b;
    inorder(&root);
    return 0;
}`,
      output: '1 2 3',
    },
    {
      title: 'Inorder Traversal of a Binary Tree',
      language: 'c',
      code: code`
#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    struct Node *left, *right;
};

struct Node* new_node(int value) {
    struct Node* node = malloc(sizeof(struct Node));
    node->value = value;
    node->left = node->right = NULL;
    return node;
}

void inorder(struct Node* root) {
    if (root == NULL) return;
    inorder(root->left);
    printf("%d ", root->value);
    inorder(root->right);
}

int main(void) {
    struct Node* root = new_node(2);
    root->left = new_node(1);
    root->right = new_node(3);
    inorder(root);
    return 0;
}`,
      output: '1 2 3',
    },
  ],

  'heaps-and-graphs': [
    {
      title: 'Breadth-First Search (BFS)',
      language: 'java',
      code: code`
import java.util.*;

public class Main {
    static List<Integer> bfs(Map<Integer, List<Integer>> graph, int start) {
        Set<Integer> visited = new HashSet<>(List.of(start));
        Deque<Integer> queue = new ArrayDeque<>(List.of(start));
        List<Integer> order = new ArrayList<>();

        while (!queue.isEmpty()) {
            int node = queue.poll();
            order.add(node);
            for (int neighbor : graph.get(node)) {
                if (visited.add(neighbor)) queue.add(neighbor);
            }
        }
        return order;
    }

    public static void main(String[] args) {
        Map<Integer, List<Integer>> graph = Map.of(
            1, List.of(2, 3), 2, List.of(4), 3, List.of(), 4, List.of());
        System.out.println(bfs(graph, 1));
    }
}`,
      output: '[1, 2, 3, 4]',
    },
    {
      title: 'Breadth-First Search (BFS)',
      language: 'cpp',
      code: code`
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    // graph[node] = neighbours (index 0 unused)
    vector<vector<int>> graph = {{}, {2, 3}, {4}, {}, {}};
    vector<bool> visited(graph.size(), false);
    queue<int> q;

    q.push(1);
    visited[1] = true;
    while (!q.empty()) {
        int node = q.front();
        q.pop();
        cout << node << " ";
        for (int next : graph[node]) {
            if (!visited[next]) {
                visited[next] = true;
                q.push(next);
            }
        }
    }
    return 0;
}`,
      output: '1 2 3 4',
    },
    {
      title: 'Breadth-First Search (BFS)',
      language: 'c',
      code: code`
#include <stdio.h>

#define N 5  /* nodes 1..4, index 0 unused */

int main(void) {
    int graph[N][N] = {0};  /* adjacency matrix */
    graph[1][2] = graph[1][3] = 1;
    graph[2][4] = 1;

    int visited[N] = {0}, queue[N], head = 0, tail = 0;
    queue[tail++] = 1;
    visited[1] = 1;

    while (head < tail) {
        int node = queue[head++];
        printf("%d ", node);
        for (int next = 1; next < N; next++) {
            if (graph[node][next] && !visited[next]) {
                visited[next] = 1;
                queue[tail++] = next;
            }
        }
    }
    return 0;
}`,
      output: '1 2 3 4',
    },
  ],

  'dynamic-programming-and-greedy-algorithms': [
    {
      title: 'Fibonacci Using Dynamic Programming',
      language: 'java',
      code: code`
public class Main {
    static long fibonacci(int n) {
        if (n <= 1) return n;
        long[] dp = new long[n + 1];
        dp[1] = 1;
        for (int i = 2; i <= n; i++) {
            dp[i] = dp[i - 1] + dp[i - 2];
        }
        return dp[n];
    }

    public static void main(String[] args) {
        System.out.println(fibonacci(10));
    }
}`,
      output: '55',
    },
    {
      title: 'Fibonacci Using Dynamic Programming',
      language: 'cpp',
      code: code`
#include <iostream>
#include <vector>
using namespace std;

long long fibonacci(int n) {
    if (n <= 1) return n;
    vector<long long> dp(n + 1, 0);
    dp[1] = 1;
    for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}

int main() {
    cout << fibonacci(10) << endl;
    return 0;
}`,
      output: '55',
    },
    {
      title: 'Fibonacci Using Dynamic Programming',
      language: 'c',
      code: code`
#include <stdio.h>

long long fibonacci(int n) {
    if (n <= 1) return n;
    long long dp[n + 1];
    dp[0] = 0;
    dp[1] = 1;
    for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}

int main(void) {
    printf("%lld\n", fibonacci(10));
    return 0;
}`,
      output: '55',
    },
  ],

  /* ---------------- OOP ---------------- */
  'classes-objects-and-constructors': [
    {
      title: 'Create a Student Class',
      language: 'java',
      code: code`
class Student {
    String name;
    int marks;

    Student(String name, int marks) {
        this.name = name;
        this.marks = marks;
    }

    void display() {
        System.out.println(name + " " + marks);
    }
}

public class Main {
    public static void main(String[] args) {
        Student student = new Student("Ravi", 90);
        student.display();
    }
}`,
      output: 'Ravi 90',
    },
    {
      title: 'Create a Student Class',
      language: 'cpp',
      code: code`
#include <iostream>
#include <string>
using namespace std;

class Student {
public:
    string name;
    int marks;

    Student(string name, int marks) : name(name), marks(marks) {}

    void display() const {
        cout << name << " " << marks << endl;
    }
};

int main() {
    Student student("Ravi", 90);
    student.display();
    return 0;
}`,
      output: 'Ravi 90',
    },
  ],

  'encapsulation-and-access-modifiers': [
    {
      title: 'Encapsulation with a Bank Account',
      language: 'java',
      code: code`
class BankAccount {
    private int balance;

    BankAccount(int balance) { this.balance = balance; }

    void deposit(int amount) {
        if (amount > 0) balance += amount;
    }

    int getBalance() { return balance; }
}

public class Main {
    public static void main(String[] args) {
        BankAccount account = new BankAccount(1000);
        account.deposit(500);
        System.out.println(account.getBalance());
    }
}`,
      output: '1500',
    },
    {
      title: 'Encapsulation with a Bank Account',
      language: 'cpp',
      code: code`
#include <iostream>
using namespace std;

class BankAccount {
private:
    int balance;

public:
    BankAccount(int balance) : balance(balance) {}

    void deposit(int amount) {
        if (amount > 0) balance += amount;
    }

    int getBalance() const { return balance; }
};

int main() {
    BankAccount account(1000);
    account.deposit(500);
    cout << account.getBalance() << endl;
    return 0;
}`,
      output: '1500',
    },
  ],

  'inheritance-and-its-types': [
    {
      title: 'Single Inheritance',
      language: 'java',
      code: code`
class Animal {
    void eat() { System.out.println("Eating"); }
}

class Dog extends Animal {
    void bark() { System.out.println("Barking"); }
}

public class Main {
    public static void main(String[] args) {
        Dog dog = new Dog();
        dog.eat();
        dog.bark();
    }
}`,
      output: 'Eating\nBarking',
    },
    {
      title: 'Single Inheritance',
      language: 'cpp',
      code: code`
#include <iostream>
using namespace std;

class Animal {
public:
    void eat() { cout << "Eating" << endl; }
};

class Dog : public Animal {
public:
    void bark() { cout << "Barking" << endl; }
};

int main() {
    Dog dog;
    dog.eat();
    dog.bark();
    return 0;
}`,
      output: 'Eating\nBarking',
    },
  ],

  'polymorphism-and-method-overriding': [
    {
      title: 'Method Overriding',
      language: 'java',
      code: code`
class Animal {
    String sound() { return "Animal sound"; }
}

class Dog extends Animal {
    @Override
    String sound() { return "Bark"; }
}

class Cat extends Animal {
    @Override
    String sound() { return "Meow"; }
}

public class Main {
    public static void main(String[] args) {
        Animal[] animals = { new Dog(), new Cat() };
        for (Animal animal : animals) {
            System.out.println(animal.sound());
        }
    }
}`,
      output: 'Bark\nMeow',
    },
    {
      title: 'Method Overriding with virtual',
      language: 'cpp',
      code: code`
#include <iostream>
#include <string>
using namespace std;

class Animal {
public:
    virtual string sound() const { return "Animal sound"; }
    virtual ~Animal() = default;
};

class Dog : public Animal {
public:
    string sound() const override { return "Bark"; }
};

class Cat : public Animal {
public:
    string sound() const override { return "Meow"; }
};

int main() {
    Dog dog;
    Cat cat;
    Animal* animals[] = {&dog, &cat};
    for (Animal* animal : animals) {
        cout << animal->sound() << endl;
    }
    return 0;
}`,
      output: 'Bark\nMeow',
    },
  ],

  'abstraction-abstract-classes-and-interfaces': [
    {
      title: 'Abstract Class in Java',
      language: 'java',
      code: code`
abstract class Shape {
    abstract int area();
}

class Rectangle extends Shape {
    private final int width, height;

    Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }

    @Override
    int area() { return width * height; }
}

public class Main {
    public static void main(String[] args) {
        Shape shape = new Rectangle(4, 5);
        System.out.println(shape.area());
    }
}`,
      output: '20',
    },
    {
      title: 'Abstract Class with a Pure Virtual Function',
      language: 'cpp',
      code: code`
#include <iostream>
using namespace std;

class Shape {
public:
    virtual int area() const = 0;  // pure virtual: Shape can't be created directly
    virtual ~Shape() = default;
};

class Rectangle : public Shape {
    int width, height;

public:
    Rectangle(int w, int h) : width(w), height(h) {}
    int area() const override { return width * height; }
};

int main() {
    Rectangle rect(4, 5);
    const Shape& shape = rect;
    cout << shape.area() << endl;
    return 0;
}`,
      output: '20',
    },
  ],

  'composition-aggregation-and-association': [
    {
      title: 'Composition Using Objects',
      language: 'java',
      code: code`
class Engine {
    void start() { System.out.println("Engine started"); }
}

class Car {
    private final Engine engine = new Engine();  // Car owns its Engine

    void start() {
        engine.start();
        System.out.println("Car started");
    }
}

public class Main {
    public static void main(String[] args) {
        new Car().start();
    }
}`,
      output: 'Engine started\nCar started',
    },
    {
      title: 'Composition Using Objects',
      language: 'cpp',
      code: code`
#include <iostream>
using namespace std;

class Engine {
public:
    void start() { cout << "Engine started" << endl; }
};

class Car {
    Engine engine;  // Car owns its Engine

public:
    void start() {
        engine.start();
        cout << "Car started" << endl;
    }
};

int main() {
    Car car;
    car.start();
    return 0;
}`,
      output: 'Engine started\nCar started',
    },
  ],

  'solid-principles-and-oop-design': [
    {
      title: 'Dependency Inversion with an Interface',
      language: 'java',
      code: code`
interface Notifier {
    void send(String message);
}

class EmailNotifier implements Notifier {
    public void send(String message) {
        System.out.println("Email: " + message);
    }
}

class AlertService {
    private final Notifier notifier;

    AlertService(Notifier notifier) { this.notifier = notifier; }

    void alert(String message) { notifier.send(message); }
}

public class Main {
    public static void main(String[] args) {
        AlertService service = new AlertService(new EmailNotifier());
        service.alert("System ready");
    }
}`,
      output: 'Email: System ready',
    },
    {
      title: 'Dependency Inversion with an Abstract Class',
      language: 'cpp',
      code: code`
#include <iostream>
#include <string>
using namespace std;

class Notifier {
public:
    virtual void send(const string& message) = 0;
    virtual ~Notifier() = default;
};

class EmailNotifier : public Notifier {
public:
    void send(const string& message) override {
        cout << "Email: " << message << endl;
    }
};

class AlertService {
    Notifier& notifier;

public:
    AlertService(Notifier& n) : notifier(n) {}
    void alert(const string& message) { notifier.send(message); }
};

int main() {
    EmailNotifier email;
    AlertService service(email);
    service.alert("System ready");
    return 0;
}`,
      output: 'Email: System ready',
    },
  ],
};
