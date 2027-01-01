(function (global) {
    "use strict";

    // Beginner and Intermediate snippets omit #include / import lines so the
    // typing focus stays on the logic. Hard snippets keep them.
    var snippets = [
        {
            id: "cpp-binary-search",
            language: "cpp",
            title: "Binary Search",
            difficulty: "beginner",
            category: "DSA",
            code: `int binarySearch(const vector<int>& nums, int target) {
    int left = 0;
    int right = (int)nums.size() - 1;

    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) {
            return mid;
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}`
        },
        {
            id: "cpp-reverse-linked-list",
            language: "cpp",
            title: "Reverse Linked List",
            difficulty: "intermediate",
            category: "DSA",
            code: `struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;

    while (curr != nullptr) {
        ListNode* nextNode = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nextNode;
    }
    return prev;
}`
        },
        {
            id: "cpp-bfs",
            language: "cpp",
            title: "Breadth-First Search",
            difficulty: "intermediate",
            category: "DSA",
            code: `vector<int> bfs(const vector<vector<int>>& graph, int start) {
    vector<int> order;
    vector<bool> visited(graph.size(), false);
    queue<int> q;

    visited[start] = true;
    q.push(start);

    while (!q.empty()) {
        int node = q.front();
        q.pop();
        order.push_back(node);

        for (int neighbour : graph[node]) {
            if (!visited[neighbour]) {
                visited[neighbour] = true;
                q.push(neighbour);
            }
        }
    }
    return order;
}`
        },
        {
            id: "cpp-merge-sort",
            language: "cpp",
            title: "Merge Sort",
            difficulty: "hard",
            category: "DSA",
            code: `#include <vector>
using namespace std;

void merge(vector<int>& nums, int left, int mid, int right) {
    vector<int> temp;
    int i = left;
    int j = mid + 1;

    while (i <= mid && j <= right) {
        if (nums[i] <= nums[j]) {
            temp.push_back(nums[i++]);
        } else {
            temp.push_back(nums[j++]);
        }
    }
    while (i <= mid) {
        temp.push_back(nums[i++]);
    }
    while (j <= right) {
        temp.push_back(nums[j++]);
    }
    for (int k = 0; k < (int)temp.size(); k++) {
        nums[left + k] = temp[k];
    }
}

void mergeSort(vector<int>& nums, int left, int right) {
    if (left >= right) {
        return;
    }
    int mid = left + (right - left) / 2;
    mergeSort(nums, left, mid);
    mergeSort(nums, mid + 1, right);
    merge(nums, left, mid, right);
}`
        },
        {
            id: "cpp-two-sum",
            language: "cpp",
            title: "Two Sum",
            difficulty: "beginner",
            category: "DSA",
            code: `vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;

    for (int i = 0; i < (int)nums.size(); i++) {
        int needed = target - nums[i];
        auto it = seen.find(needed);
        if (it != seen.end()) {
            return {it->second, i};
        }
        seen[nums[i]] = i;
    }
    return {};
}`
        },
        {
            id: "java-binary-search",
            language: "java",
            title: "Binary Search",
            difficulty: "beginner",
            category: "DSA",
            code: `class BinarySearch {
    static int search(int[] nums, int target) {
        int left = 0;
        int right = nums.length - 1;

        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                return mid;
            } else if (nums[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return -1;
    }
}`
        },
        {
            id: "java-reverse-linked-list",
            language: "java",
            title: "Reverse Linked List",
            difficulty: "intermediate",
            category: "DSA",
            code: `class ListNode {
    int val;
    ListNode next;

    ListNode(int val) {
        this.val = val;
    }
}

class ReverseLinkedList {
    static ListNode reverse(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;

        while (curr != null) {
            ListNode nextNode = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextNode;
        }
        return prev;
    }
}`
        },
        {
            id: "java-bfs",
            language: "java",
            title: "Breadth-First Search",
            difficulty: "intermediate",
            category: "DSA",
            code: `class Bfs {
    static List<Integer> bfs(List<List<Integer>> graph, int start) {
        List<Integer> order = new ArrayList<>();
        boolean[] visited = new boolean[graph.size()];
        Queue<Integer> queue = new ArrayDeque<>();

        visited[start] = true;
        queue.offer(start);

        while (!queue.isEmpty()) {
            int node = queue.poll();
            order.add(node);

            for (int neighbour : graph.get(node)) {
                if (!visited[neighbour]) {
                    visited[neighbour] = true;
                    queue.offer(neighbour);
                }
            }
        }
        return order;
    }
}`
        },
        {
            id: "java-merge-sort",
            language: "java",
            title: "Merge Sort",
            difficulty: "hard",
            category: "DSA",
            code: `class MergeSort {
    static void merge(int[] nums, int left, int mid, int right) {
        int[] temp = new int[right - left + 1];
        int i = left;
        int j = mid + 1;
        int k = 0;

        while (i <= mid && j <= right) {
            if (nums[i] <= nums[j]) {
                temp[k++] = nums[i++];
            } else {
                temp[k++] = nums[j++];
            }
        }
        while (i <= mid) {
            temp[k++] = nums[i++];
        }
        while (j <= right) {
            temp[k++] = nums[j++];
        }
        for (int p = 0; p < temp.length; p++) {
            nums[left + p] = temp[p];
        }
    }

    static void sort(int[] nums, int left, int right) {
        if (left >= right) {
            return;
        }
        int mid = left + (right - left) / 2;
        sort(nums, left, mid);
        sort(nums, mid + 1, right);
        merge(nums, left, mid, right);
    }
}`
        },
        {
            id: "java-two-sum",
            language: "java",
            title: "Two Sum",
            difficulty: "beginner",
            category: "DSA",
            code: `class TwoSum {
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();

        for (int i = 0; i < nums.length; i++) {
            int needed = target - nums[i];
            if (seen.containsKey(needed)) {
                return new int[] {seen.get(needed), i};
            }
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`
        },
        {
            id: "python-binary-search",
            language: "python",
            title: "Binary Search",
            difficulty: "beginner",
            category: "DSA",
            code: `def binary_search(nums, target):
    left = 0
    right = len(nums) - 1

    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`
        },
        {
            id: "python-reverse-linked-list",
            language: "python",
            title: "Reverse Linked List",
            difficulty: "intermediate",
            category: "DSA",
            code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def reverse_list(head):
    prev = None
    curr = head

    while curr is not None:
        next_node = curr.next
        curr.next = prev
        prev = curr
        curr = next_node
    return prev`
        },
        {
            id: "python-bfs",
            language: "python",
            title: "Breadth-First Search",
            difficulty: "intermediate",
            category: "DSA",
            code: `def bfs(graph, start):
    order = []
    visited = {start}
    queue = deque([start])

    while queue:
        node = queue.popleft()
        order.append(node)

        for neighbour in graph[node]:
            if neighbour not in visited:
                visited.add(neighbour)
                queue.append(neighbour)
    return order`
        },
        {
            id: "python-merge-sort",
            language: "python",
            title: "Merge Sort",
            difficulty: "hard",
            category: "DSA",
            code: `def merge(left, right):
    result = []
    i = 0
    j = 0

    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1

    result.extend(left[i:])
    result.extend(right[j:])
    return result


def merge_sort(nums):
    if len(nums) <= 1:
        return nums

    mid = len(nums) // 2
    left = merge_sort(nums[:mid])
    right = merge_sort(nums[mid:])
    return merge(left, right)`
        },
        {
            id: "python-two-sum",
            language: "python",
            title: "Two Sum",
            difficulty: "beginner",
            category: "DSA",
            code: `def two_sum(nums, target):
    seen = {}

    for i, num in enumerate(nums):
        needed = target - num
        if needed in seen:
            return [seen[needed], i]
        seen[num] = i
    return []`
        },
        {
            id: "cpp-fizzbuzz",
            language: "cpp",
            title: "FizzBuzz",
            difficulty: "beginner",
            category: "Everyday code",
            code: `int main() {
    for (int i = 1; i <= 30; i++) {
        if (i % 15 == 0) {
            cout << "FizzBuzz" << endl;
        } else if (i % 3 == 0) {
            cout << "Fizz" << endl;
        } else if (i % 5 == 0) {
            cout << "Buzz" << endl;
        } else {
            cout << i << endl;
        }
    }
    return 0;
}`
        },
        {
            id: "cpp-count-vowels",
            language: "cpp",
            title: "Count Vowels",
            difficulty: "beginner",
            category: "Everyday code",
            code: `int countVowels(const string& text) {
    int count = 0;
    string vowels = "aeiou";

    for (char ch : text) {
        char lower = tolower(ch);
        if (vowels.find(lower) != string::npos) {
            count++;
        }
    }
    return count;
}`
        },
        {
            id: "cpp-bank-account",
            language: "cpp",
            title: "Bank Account Class",
            difficulty: "beginner",
            category: "OOP",
            code: `class BankAccount {
private:
    string owner;
    double balance;

public:
    BankAccount(string name, double amount)
        : owner(name), balance(amount) {}

    void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
        }
    }

    bool withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            return false;
        }
        balance -= amount;
        return true;
    }

    double getBalance() const {
        return balance;
    }
};`
        },
        {
            id: "cpp-read-file-lines",
            language: "cpp",
            title: "Read File Lines",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `vector<string> readLines(const string& path) {
    vector<string> lines;
    ifstream file(path);
    string line;

    if (!file.is_open()) {
        return lines;
    }
    while (getline(file, line)) {
        if (!line.empty()) {
            lines.push_back(line);
        }
    }
    return lines;
}`
        },
        {
            id: "cpp-word-frequency",
            language: "cpp",
            title: "Word Frequency",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `map<string, int> wordFrequency(const string& text) {
    map<string, int> counts;
    stringstream stream(text);
    string word;

    while (stream >> word) {
        counts[word]++;
    }
    return counts;
}

string mostCommon(const map<string, int>& counts) {
    string best;
    int bestCount = 0;
    for (const auto& pair : counts) {
        if (pair.second > bestCount) {
            best = pair.first;
            bestCount = pair.second;
        }
    }
    return best;
}`
        },
        {
            id: "cpp-sort-students",
            language: "cpp",
            title: "Sort Students with Lambda",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `struct Student {
    string name;
    int marks;
};

void sortByMarks(vector<Student>& students) {
    sort(students.begin(), students.end(),
         [](const Student& a, const Student& b) {
             if (a.marks != b.marks) {
                 return a.marks > b.marks;
             }
             return a.name < b.name;
         });
}

vector<Student> passedStudents(const vector<Student>& students) {
    vector<Student> result;
    for (const Student& student : students) {
        if (student.marks >= 40) {
            result.push_back(student);
        }
    }
    return result;
}`
        },
        {
            id: "cpp-dijkstra",
            language: "cpp",
            title: "Dijkstra Shortest Path",
            difficulty: "hard",
            category: "DSA",
            code: `#include <limits>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<int> dijkstra(
    const vector<vector<pair<int, int>>>& graph, int start) {
    int n = graph.size();
    vector<int> dist(n, numeric_limits<int>::max());
    priority_queue<pair<int, int>,
                   vector<pair<int, int>>,
                   greater<pair<int, int>>> pq;

    dist[start] = 0;
    pq.push({0, start});

    while (!pq.empty()) {
        auto [d, node] = pq.top();
        pq.pop();
        if (d != dist[node]) {
            continue;
        }
        for (auto [neighbour, weight] : graph[node]) {
            if (dist[node] + weight < dist[neighbour]) {
                dist[neighbour] = dist[node] + weight;
                pq.push({dist[neighbour], neighbour});
            }
        }
    }
    return dist;
}`
        },
        {
            id: "cpp-lru-cache",
            language: "cpp",
            title: "LRU Cache",
            difficulty: "hard",
            category: "DSA",
            code: `#include <list>
#include <unordered_map>
#include <utility>
using namespace std;

class LruCache {
private:
    int capacity;
    list<pair<int, int>> items;
    unordered_map<int, list<pair<int, int>>::iterator> index;

    void touch(list<pair<int, int>>::iterator it) {
        items.splice(items.begin(), items, it);
    }

public:
    LruCache(int cap) : capacity(cap) {}

    int get(int key) {
        auto found = index.find(key);
        if (found == index.end()) {
            return -1;
        }
        touch(found->second);
        return found->second->second;
    }

    void put(int key, int value) {
        auto found = index.find(key);
        if (found != index.end()) {
            found->second->second = value;
            touch(found->second);
            return;
        }
        if ((int)items.size() == capacity) {
            index.erase(items.back().first);
            items.pop_back();
        }
        items.push_front({key, value});
        index[key] = items.begin();
    }
};`
        },
        {
            id: "cpp-thread-safe-counter",
            language: "cpp",
            title: "Thread-Safe Counter",
            difficulty: "hard",
            category: "Everyday code",
            code: `#include <mutex>
#include <thread>
#include <vector>
using namespace std;

class Counter {
private:
    int value = 0;
    mutex lock;

public:
    void increment() {
        lock_guard<mutex> guard(lock);
        value++;
    }

    int get() {
        lock_guard<mutex> guard(lock);
        return value;
    }
};

int runWorkers() {
    Counter counter;
    vector<thread> workers;

    for (int i = 0; i < 4; i++) {
        workers.emplace_back([&counter]() {
            for (int j = 0; j < 1000; j++) {
                counter.increment();
            }
        });
    }
    for (thread& worker : workers) {
        worker.join();
    }
    return counter.get();
}`
        },
        {
            id: "cpp-template-stack",
            language: "cpp",
            title: "Template Stack",
            difficulty: "hard",
            category: "OOP",
            code: `#include <stdexcept>
#include <vector>
using namespace std;

template <typename T>
class Stack {
private:
    vector<T> items;

public:
    void push(const T& value) {
        items.push_back(value);
    }

    T pop() {
        if (items.empty()) {
            throw runtime_error("stack is empty");
        }
        T value = items.back();
        items.pop_back();
        return value;
    }

    const T& peek() const {
        if (items.empty()) {
            throw runtime_error("stack is empty");
        }
        return items.back();
    }

    bool empty() const {
        return items.empty();
    }

    int size() const {
        return (int)items.size();
    }
};`
        },
        {
            id: "java-fizzbuzz",
            language: "java",
            title: "FizzBuzz",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class FizzBuzz {
    public static void main(String[] args) {
        for (int i = 1; i <= 30; i++) {
            if (i % 15 == 0) {
                System.out.println("FizzBuzz");
            } else if (i % 3 == 0) {
                System.out.println("Fizz");
            } else if (i % 5 == 0) {
                System.out.println("Buzz");
            } else {
                System.out.println(i);
            }
        }
    }
}`
        },
        {
            id: "java-count-vowels",
            language: "java",
            title: "Count Vowels",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class CountVowels {
    static int count(String text) {
        int count = 0;
        String vowels = "aeiou";

        for (char ch : text.toCharArray()) {
            char lower = Character.toLowerCase(ch);
            if (vowels.indexOf(lower) >= 0) {
                count++;
            }
        }
        return count;
    }
}`
        },
        {
            id: "java-bank-account",
            language: "java",
            title: "Bank Account Class",
            difficulty: "beginner",
            category: "OOP",
            code: `class BankAccount {
    private String owner;
    private double balance;

    BankAccount(String owner, double balance) {
        this.owner = owner;
        this.balance = balance;
    }

    void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
        }
    }

    boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            return false;
        }
        balance -= amount;
        return true;
    }

    double getBalance() {
        return balance;
    }
}`
        },
        {
            id: "java-read-file-lines",
            language: "java",
            title: "Read File Lines",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class ReadFileLines {
    static List<String> readLines(String path) throws IOException {
        List<String> lines = new ArrayList<>();

        for (String line : Files.readAllLines(Path.of(path))) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty()) {
                lines.add(trimmed);
            }
        }
        return lines;
    }
}`
        },
        {
            id: "java-word-frequency",
            language: "java",
            title: "Word Frequency",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class WordFrequency {
    static Map<String, Integer> count(String text) {
        Map<String, Integer> counts = new HashMap<>();

        for (String word : text.toLowerCase().split(" ")) {
            if (!word.isEmpty()) {
                counts.merge(word, 1, Integer::sum);
            }
        }
        return counts;
    }

    static String mostCommon(Map<String, Integer> counts) {
        String best = "";
        int bestCount = 0;
        for (Map.Entry<String, Integer> entry : counts.entrySet()) {
            if (entry.getValue() > bestCount) {
                best = entry.getKey();
                bestCount = entry.getValue();
            }
        }
        return best;
    }
}`
        },
        {
            id: "java-sort-students",
            language: "java",
            title: "Sort Students with Lambda",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class Student {
    String name;
    int marks;

    Student(String name, int marks) {
        this.name = name;
        this.marks = marks;
    }
}

class SortStudents {
    static void sortByMarks(List<Student> students) {
        students.sort(Comparator
            .comparingInt((Student s) -> s.marks)
            .reversed()
            .thenComparing(s -> s.name));
    }

    static List<Student> passed(List<Student> students) {
        List<Student> result = new ArrayList<>();
        for (Student student : students) {
            if (student.marks >= 40) {
                result.add(student);
            }
        }
        return result;
    }
}`
        },
        {
            id: "java-dijkstra",
            language: "java",
            title: "Dijkstra Shortest Path",
            difficulty: "hard",
            category: "DSA",
            code: `import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

class Edge {
    int to;
    int weight;

    Edge(int to, int weight) {
        this.to = to;
        this.weight = weight;
    }
}

class Dijkstra {
    static int[] shortestPaths(List<List<Edge>> graph, int start) {
        int n = graph.size();
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        PriorityQueue<int[]> pq =
            new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));

        dist[start] = 0;
        pq.offer(new int[] {0, start});

        while (!pq.isEmpty()) {
            int[] current = pq.poll();
            int d = current[0];
            int node = current[1];
            if (d != dist[node]) {
                continue;
            }
            for (Edge edge : graph.get(node)) {
                int next = dist[node] + edge.weight;
                if (next < dist[edge.to]) {
                    dist[edge.to] = next;
                    pq.offer(new int[] {next, edge.to});
                }
            }
        }
        return dist;
    }
}`
        },
        {
            id: "java-lru-cache",
            language: "java",
            title: "LRU Cache",
            difficulty: "hard",
            category: "DSA",
            code: `import java.util.LinkedHashMap;
import java.util.Map;

class LruCache {
    private final int capacity;
    private final Map<Integer, Integer> cache;

    LruCache(int capacity) {
        this.capacity = capacity;
        this.cache = new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(
                    Map.Entry<Integer, Integer> eldest) {
                return size() > LruCache.this.capacity;
            }
        };
    }

    int get(int key) {
        Integer value = cache.get(key);
        return value == null ? -1 : value;
    }

    void put(int key, int value) {
        cache.put(key, value);
    }
}`
        },
        {
            id: "java-thread-safe-counter",
            language: "java",
            title: "Thread-Safe Counter",
            difficulty: "hard",
            category: "Everyday code",
            code: `import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

class Counter {
    private final AtomicInteger value = new AtomicInteger(0);

    void increment() {
        value.incrementAndGet();
    }

    int get() {
        return value.get();
    }
}

class ThreadSafeCounter {
    static int runWorkers() throws InterruptedException {
        Counter counter = new Counter();
        List<Thread> workers = new ArrayList<>();

        for (int i = 0; i < 4; i++) {
            Thread worker = new Thread(() -> {
                for (int j = 0; j < 1000; j++) {
                    counter.increment();
                }
            });
            workers.add(worker);
            worker.start();
        }
        for (Thread worker : workers) {
            worker.join();
        }
        return counter.get();
    }
}`
        },
        {
            id: "java-generic-stack",
            language: "java",
            title: "Generic Stack",
            difficulty: "hard",
            category: "OOP",
            code: `import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

class Stack<T> {
    private final List<T> items = new ArrayList<>();

    void push(T value) {
        items.add(value);
    }

    T pop() {
        if (items.isEmpty()) {
            throw new NoSuchElementException("stack is empty");
        }
        return items.remove(items.size() - 1);
    }

    T peek() {
        if (items.isEmpty()) {
            throw new NoSuchElementException("stack is empty");
        }
        return items.get(items.size() - 1);
    }

    boolean isEmpty() {
        return items.isEmpty();
    }

    int size() {
        return items.size();
    }
}`
        },
        {
            id: "python-fizzbuzz",
            language: "python",
            title: "FizzBuzz",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def fizzbuzz(limit):
    result = []

    for i in range(1, limit + 1):
        if i % 15 == 0:
            result.append("FizzBuzz")
        elif i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(i))
    return result`
        },
        {
            id: "python-count-vowels",
            language: "python",
            title: "Count Vowels",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def count_vowels(text):
    vowels = "aeiou"
    count = 0

    for ch in text.lower():
        if ch in vowels:
            count += 1
    return count

def vowel_positions(text):
    positions = []
    for index, ch in enumerate(text.lower()):
        if ch in "aeiou":
            positions.append(index)
    return positions`
        },
        {
            id: "python-bank-account",
            language: "python",
            title: "Bank Account Class",
            difficulty: "beginner",
            category: "OOP",
            code: `class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount > 0:
            self.balance += amount
        return self.balance

    def withdraw(self, amount):
        if amount <= 0 or amount > self.balance:
            return False
        self.balance -= amount
        return True

    def __str__(self):
        return self.owner + ": " + str(self.balance)`
        },
        {
            id: "python-read-file-lines",
            language: "python",
            title: "Read File Lines",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def read_lines(path):
    lines = []

    try:
        with open(path, "r", encoding="utf-8") as file:
            for line in file:
                cleaned = line.strip()
                if cleaned:
                    lines.append(cleaned)
    except FileNotFoundError:
        return []
    return lines

def count_words(path):
    total = 0
    for line in read_lines(path):
        total += len(line.split())
    return total`
        },
        {
            id: "python-word-frequency",
            language: "python",
            title: "Word Frequency",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def word_frequency(text):
    words = text.lower().split()
    return Counter(words)

def most_common(text, limit=3):
    counts = word_frequency(text)
    ranked = sorted(
        counts.items(),
        key=lambda item: item[1],
        reverse=True,
    )
    return ranked[:limit]`
        },
        {
            id: "python-sort-students",
            language: "python",
            title: "Sort Students with Lambda",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def sort_by_marks(students):
    return sorted(
        students,
        key=lambda student: (-student["marks"], student["name"]),
    )

def passed_students(students):
    return [
        student
        for student in students
        if student["marks"] >= 40
    ]

def topper(students):
    ranked = sort_by_marks(students)
    return ranked[0] if ranked else None`
        },
        {
            id: "python-dijkstra",
            language: "python",
            title: "Dijkstra Shortest Path",
            difficulty: "hard",
            category: "DSA",
            code: `import heapq


def dijkstra(graph, start):
    distances = {node: float("inf") for node in graph}
    distances[start] = 0
    heap = [(0, start)]

    while heap:
        distance, node = heapq.heappop(heap)
        if distance != distances[node]:
            continue

        for neighbour, weight in graph[node]:
            new_distance = distance + weight
            if new_distance < distances[neighbour]:
                distances[neighbour] = new_distance
                heapq.heappush(heap, (new_distance, neighbour))
    return distances`
        },
        {
            id: "python-lru-cache",
            language: "python",
            title: "LRU Cache",
            difficulty: "hard",
            category: "DSA",
            code: `from collections import OrderedDict


class LruCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value

        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)`
        },
        {
            id: "python-timing-decorator",
            language: "python",
            title: "Timing Decorator",
            difficulty: "hard",
            category: "Everyday code",
            code: `import time
from functools import wraps


def timed(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(func.__name__, "took", round(elapsed, 4), "seconds")
        return result

    return wrapper


@timed
def slow_sum(limit):
    total = 0
    for number in range(limit):
        total += number
    return total`
        },
        {
            id: "python-trie",
            language: "python",
            title: "Trie Insert and Search",
            difficulty: "hard",
            category: "DSA",
            code: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False


class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def search(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.is_end

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True`
        },
        {
            id: "cpp-sum-array",
            language: "cpp",
            title: "Sum of Array",
            difficulty: "beginner",
            category: "Everyday code",
            code: `int sumArray(const vector<int>& nums) {
    int total = 0;
    for (int num : nums) {
        total += num;
    }
    return total;
}`
        },
        {
            id: "cpp-max-element",
            language: "cpp",
            title: "Maximum Element",
            difficulty: "beginner",
            category: "Everyday code",
            code: `int maxElement(const vector<int>& nums) {
    int best = nums[0];
    for (int num : nums) {
        if (num > best) {
            best = num;
        }
    }
    return best;
}`
        },
        {
            id: "cpp-reverse-string",
            language: "cpp",
            title: "Reverse a String",
            difficulty: "beginner",
            category: "Everyday code",
            code: `string reverseString(string text) {
    int left = 0;
    int right = (int)text.size() - 1;
    while (left < right) {
        swap(text[left], text[right]);
        left++;
        right--;
    }
    return text;
}`
        },
        {
            id: "cpp-palindrome",
            language: "cpp",
            title: "Palindrome Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `bool isPalindrome(const string& text) {
    int left = 0;
    int right = (int)text.size() - 1;
    while (left < right) {
        if (text[left] != text[right]) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}`
        },
        {
            id: "cpp-factorial",
            language: "cpp",
            title: "Factorial",
            difficulty: "beginner",
            category: "Everyday code",
            code: `long long factorial(int n) {
    long long result = 1;
    for (int i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}`
        },
        {
            id: "cpp-prime-check",
            language: "cpp",
            title: "Prime Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `bool isPrime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}`
        },
        {
            id: "cpp-count-evens",
            language: "cpp",
            title: "Count Even Numbers",
            difficulty: "beginner",
            category: "Everyday code",
            code: `int countEvens(const vector<int>& nums) {
    int count = 0;
    for (int num : nums) {
        if (num % 2 == 0) {
            count++;
        }
    }
    return count;
}`
        },
        {
            id: "cpp-temperature",
            language: "cpp",
            title: "Temperature Converter",
            difficulty: "beginner",
            category: "Everyday code",
            code: `double celsiusToFahrenheit(double celsius) {
    return celsius * 9.0 / 5.0 + 32.0;
}

double fahrenheitToCelsius(double fahrenheit) {
    return (fahrenheit - 32.0) * 5.0 / 9.0;
}`
        },
        {
            id: "cpp-grade-calculator",
            language: "cpp",
            title: "Grade Calculator",
            difficulty: "beginner",
            category: "Everyday code",
            code: `string gradeFor(int marks) {
    if (marks >= 90) {
        return "A";
    } else if (marks >= 75) {
        return "B";
    } else if (marks >= 60) {
        return "C";
    } else if (marks >= 40) {
        return "D";
    }
    return "F";
}`
        },
        {
            id: "cpp-multiplication-table",
            language: "cpp",
            title: "Multiplication Table",
            difficulty: "beginner",
            category: "Everyday code",
            code: `void printTable(int n) {
    for (int i = 1; i <= 10; i++) {
        cout << n << " x " << i;
        cout << " = " << n * i << endl;
    }
}`
        },
        {
            id: "cpp-average-marks",
            language: "cpp",
            title: "Average Marks",
            difficulty: "beginner",
            category: "Everyday code",
            code: `double averageMarks(const vector<int>& marks) {
    if (marks.empty()) {
        return 0.0;
    }
    int total = 0;
    for (int mark : marks) {
        total += mark;
    }
    return (double)total / marks.size();
}`
        },
        {
            id: "cpp-remove-duplicates",
            language: "cpp",
            title: "Remove Duplicates",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `vector<int> removeDuplicates(const vector<int>& nums) {
    unordered_set<int> seen;
    vector<int> result;
    for (int num : nums) {
        if (seen.insert(num).second) {
            result.push_back(num);
        }
    }
    return result;
}`
        },
        {
            id: "cpp-anagram",
            language: "cpp",
            title: "Anagram Check",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `bool isAnagram(string first, string second) {
    if (first.size() != second.size()) {
        return false;
    }
    sort(first.begin(), first.end());
    sort(second.begin(), second.end());
    return first == second;
}`
        },
        {
            id: "cpp-matrix-row-sums",
            language: "cpp",
            title: "Matrix Row Sums",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `vector<int> rowSums(const vector<vector<int>>& matrix) {
    vector<int> sums;
    for (const auto& row : matrix) {
        int total = 0;
        for (int value : row) {
            total += value;
        }
        sums.push_back(total);
    }
    return sums;
}`
        },
        {
            id: "cpp-valid-parentheses",
            language: "cpp",
            title: "Valid Parentheses",
            difficulty: "intermediate",
            category: "DSA",
            code: `bool isValid(const string& text) {
    stack<char> open;
    for (char ch : text) {
        if (ch == '(' || ch == '[' || ch == '{') {
            open.push(ch);
        } else {
            if (open.empty()) {
                return false;
            }
            char top = open.top();
            open.pop();
            if ((ch == ')' && top != '(') ||
                (ch == ']' && top != '[') ||
                (ch == '}' && top != '{')) {
                return false;
            }
        }
    }
    return open.empty();
}`
        },
        {
            id: "cpp-group-by-grade",
            language: "cpp",
            title: "Group Students by Grade",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `map<char, vector<string>> groupByGrade(
    const vector<pair<string, char>>& students) {
    map<char, vector<string>> groups;
    for (const auto& student : students) {
        groups[student.second].push_back(student.first);
    }
    return groups;
}`
        },
        {
            id: "cpp-safe-divide",
            language: "cpp",
            title: "Safe Divide with Exceptions",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `double safeDivide(double a, double b) {
    if (b == 0.0) {
        throw invalid_argument("cannot divide by zero");
    }
    return a / b;
}

int main() {
    try {
        cout << safeDivide(10.0, 0.0) << endl;
    } catch (const exception& error) {
        cout << "Error: " << error.what() << endl;
    }
    return 0;
}`
        },
        {
            id: "cpp-email-check",
            language: "cpp",
            title: "Simple Email Check",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `bool looksLikeEmail(const string& email) {
    size_t at = email.find('@');
    if (at == string::npos || at == 0) {
        return false;
    }
    size_t dot = email.find('.', at);
    return dot != string::npos &&
           dot + 1 < email.size();
}`
        },
        {
            id: "cpp-quicksort",
            language: "cpp",
            title: "Quicksort Partition",
            difficulty: "hard",
            category: "DSA",
            code: `#include <utility>
#include <vector>
using namespace std;

int partition(vector<int>& nums, int low, int high) {
    int pivot = nums[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (nums[j] < pivot) {
            i++;
            swap(nums[i], nums[j]);
        }
    }
    swap(nums[i + 1], nums[high]);
    return i + 1;
}

void quickSort(vector<int>& nums, int low, int high) {
    if (low < high) {
        int pivot = partition(nums, low, high);
        quickSort(nums, low, pivot - 1);
        quickSort(nums, pivot + 1, high);
    }
}`
        },
        {
            id: "cpp-knapsack",
            language: "cpp",
            title: "0/1 Knapsack DP",
            difficulty: "hard",
            category: "DSA",
            code: `#include <algorithm>
#include <vector>
using namespace std;

int knapsack(const vector<int>& weights,
             const vector<int>& values, int capacity) {
    vector<int> dp(capacity + 1, 0);
    for (int i = 0; i < (int)weights.size(); i++) {
        for (int cap = capacity; cap >= weights[i]; cap--) {
            dp[cap] = max(dp[cap],
                          dp[cap - weights[i]] + values[i]);
        }
    }
    return dp[capacity];
}`
        },
        {
            id: "cpp-lis",
            language: "cpp",
            title: "Longest Increasing Subsequence",
            difficulty: "hard",
            category: "DSA",
            code: `#include <algorithm>
#include <vector>
using namespace std;

int lengthOfLis(const vector<int>& nums) {
    vector<int> tails;
    for (int num : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), num);
        if (it == tails.end()) {
            tails.push_back(num);
        } else {
            *it = num;
        }
    }
    return (int)tails.size();
}`
        },
        {
            id: "cpp-dfs",
            language: "cpp",
            title: "Depth-First Search",
            difficulty: "hard",
            category: "DSA",
            code: `#include <vector>
using namespace std;

void dfs(const vector<vector<int>>& graph, int node,
         vector<bool>& visited, vector<int>& order) {
    visited[node] = true;
    order.push_back(node);
    for (int neighbour : graph[node]) {
        if (!visited[neighbour]) {
            dfs(graph, neighbour, visited, order);
        }
    }
}

vector<int> depthFirst(const vector<vector<int>>& graph,
                       int start) {
    vector<bool> visited(graph.size(), false);
    vector<int> order;
    dfs(graph, start, visited, order);
    return order;
}`
        },
        {
            id: "cpp-tree-inorder",
            language: "cpp",
            title: "Binary Tree Inorder",
            difficulty: "hard",
            category: "DSA",
            code: `#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

void inorder(TreeNode* root, vector<int>& result) {
    if (root == nullptr) {
        return;
    }
    inorder(root->left, result);
    result.push_back(root->val);
    inorder(root->right, result);
}`
        },
        {
            id: "cpp-unique-ptr-factory",
            language: "cpp",
            title: "Smart Pointer Factory",
            difficulty: "hard",
            category: "OOP",
            code: `#include <memory>
#include <string>
using namespace std;

class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};

class Circle : public Shape {
private:
    double radius;

public:
    Circle(double r) : radius(r) {}
    double area() const override {
        return 3.14159 * radius * radius;
    }
};

unique_ptr<Shape> makeCircle(double radius) {
    return make_unique<Circle>(radius);
}`
        },
        {
            id: "cpp-singleton",
            language: "cpp",
            title: "Singleton Logger",
            difficulty: "hard",
            category: "OOP",
            code: `#include <iostream>
#include <string>
using namespace std;

class Logger {
private:
    Logger() = default;

public:
    Logger(const Logger&) = delete;
    Logger& operator=(const Logger&) = delete;

    static Logger& instance() {
        static Logger logger;
        return logger;
    }

    void log(const string& message) {
        cout << "[log] " << message << endl;
    }
};`
        },
        {
            id: "java-sum-array",
            language: "java",
            title: "Sum of Array",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class SumArray {
    static int sum(int[] nums) {
        int total = 0;
        for (int num : nums) {
            total += num;
        }
        return total;
    }
}`
        },
        {
            id: "java-max-element",
            language: "java",
            title: "Maximum Element",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class MaxElement {
    static int max(int[] nums) {
        int best = nums[0];
        for (int num : nums) {
            if (num > best) {
                best = num;
            }
        }
        return best;
    }
}`
        },
        {
            id: "java-reverse-string",
            language: "java",
            title: "Reverse a String",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class ReverseString {
    static String reverse(String text) {
        StringBuilder result = new StringBuilder();
        for (int i = text.length() - 1; i >= 0; i--) {
            result.append(text.charAt(i));
        }
        return result.toString();
    }
}`
        },
        {
            id: "java-palindrome",
            language: "java",
            title: "Palindrome Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class Palindrome {
    static boolean isPalindrome(String text) {
        int left = 0;
        int right = text.length() - 1;
        while (left < right) {
            if (text.charAt(left) != text.charAt(right)) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }
}`
        },
        {
            id: "java-factorial",
            language: "java",
            title: "Factorial",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class Factorial {
    static long factorial(int n) {
        long result = 1;
        for (int i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }
}`
        },
        {
            id: "java-prime-check",
            language: "java",
            title: "Prime Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class PrimeCheck {
    static boolean isPrime(int n) {
        if (n < 2) {
            return false;
        }
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) {
                return false;
            }
        }
        return true;
    }
}`
        },
        {
            id: "java-count-evens",
            language: "java",
            title: "Count Even Numbers",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class CountEvens {
    static int count(int[] nums) {
        int count = 0;
        for (int num : nums) {
            if (num % 2 == 0) {
                count++;
            }
        }
        return count;
    }
}`
        },
        {
            id: "java-temperature",
            language: "java",
            title: "Temperature Converter",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class Temperature {
    static double celsiusToFahrenheit(double celsius) {
        return celsius * 9.0 / 5.0 + 32.0;
    }

    static double fahrenheitToCelsius(double fahrenheit) {
        return (fahrenheit - 32.0) * 5.0 / 9.0;
    }
}`
        },
        {
            id: "java-grade-calculator",
            language: "java",
            title: "Grade Calculator",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class GradeCalculator {
    static String gradeFor(int marks) {
        if (marks >= 90) {
            return "A";
        } else if (marks >= 75) {
            return "B";
        } else if (marks >= 60) {
            return "C";
        } else if (marks >= 40) {
            return "D";
        }
        return "F";
    }
}`
        },
        {
            id: "java-multiplication-table",
            language: "java",
            title: "Multiplication Table",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class MultiplicationTable {
    static void printTable(int n) {
        for (int i = 1; i <= 10; i++) {
            System.out.println(n + " x " + i + " = " + (n * i));
        }
    }
}`
        },
        {
            id: "java-average-marks",
            language: "java",
            title: "Average Marks",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class AverageMarks {
    static double average(int[] marks) {
        if (marks.length == 0) {
            return 0.0;
        }
        int total = 0;
        for (int mark : marks) {
            total += mark;
        }
        return (double) total / marks.length;
    }
}`
        },
        {
            id: "java-remove-duplicates",
            language: "java",
            title: "Remove Duplicates",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class RemoveDuplicates {
    static List<Integer> remove(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        List<Integer> result = new ArrayList<>();
        for (int num : nums) {
            if (seen.add(num)) {
                result.add(num);
            }
        }
        return result;
    }
}`
        },
        {
            id: "java-anagram",
            language: "java",
            title: "Anagram Check",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class Anagram {
    static boolean isAnagram(String first, String second) {
        if (first.length() != second.length()) {
            return false;
        }
        char[] a = first.toCharArray();
        char[] b = second.toCharArray();
        Arrays.sort(a);
        Arrays.sort(b);
        return Arrays.equals(a, b);
    }
}`
        },
        {
            id: "java-matrix-row-sums",
            language: "java",
            title: "Matrix Row Sums",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class MatrixRowSums {
    static int[] rowSums(int[][] matrix) {
        int[] sums = new int[matrix.length];
        for (int i = 0; i < matrix.length; i++) {
            int total = 0;
            for (int value : matrix[i]) {
                total += value;
            }
            sums[i] = total;
        }
        return sums;
    }
}`
        },
        {
            id: "java-valid-parentheses",
            language: "java",
            title: "Valid Parentheses",
            difficulty: "intermediate",
            category: "DSA",
            code: `class ValidParentheses {
    static boolean isValid(String text) {
        Deque<Character> open = new ArrayDeque<>();
        for (char ch : text.toCharArray()) {
            if (ch == '(' || ch == '[' || ch == '{') {
                open.push(ch);
            } else {
                if (open.isEmpty()) {
                    return false;
                }
                char top = open.pop();
                if ((ch == ')' && top != '(') ||
                    (ch == ']' && top != '[') ||
                    (ch == '}' && top != '{')) {
                    return false;
                }
            }
        }
        return open.isEmpty();
    }
}`
        },
        {
            id: "java-group-by-grade",
            language: "java",
            title: "Group Students by Grade",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class GroupByGrade {
    static Map<Character, List<String>> group(
            Map<String, Character> students) {
        Map<Character, List<String>> groups = new HashMap<>();
        for (Map.Entry<String, Character> entry : students.entrySet()) {
            groups.computeIfAbsent(entry.getValue(),
                key -> new ArrayList<>()).add(entry.getKey());
        }
        return groups;
    }
}`
        },
        {
            id: "java-safe-divide",
            language: "java",
            title: "Safe Divide with Exceptions",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class SafeDivide {
    static double divide(double a, double b) {
        if (b == 0.0) {
            throw new IllegalArgumentException(
                "cannot divide by zero");
        }
        return a / b;
    }

    public static void main(String[] args) {
        try {
            System.out.println(divide(10.0, 0.0));
        } catch (IllegalArgumentException error) {
            System.out.println("Error: " + error.getMessage());
        }
    }
}`
        },
        {
            id: "java-email-check",
            language: "java",
            title: "Simple Email Check",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class EmailCheck {
    static boolean looksLikeEmail(String email) {
        int at = email.indexOf('@');
        if (at <= 0) {
            return false;
        }
        int dot = email.indexOf('.', at);
        return dot > at && dot + 1 < email.length();
    }
}`
        },
        {
            id: "java-quicksort",
            language: "java",
            title: "Quicksort Partition",
            difficulty: "hard",
            category: "DSA",
            code: `class QuickSort {
    static int partition(int[] nums, int low, int high) {
        int pivot = nums[high];
        int i = low - 1;
        for (int j = low; j < high; j++) {
            if (nums[j] < pivot) {
                i++;
                swap(nums, i, j);
            }
        }
        swap(nums, i + 1, high);
        return i + 1;
    }

    static void sort(int[] nums, int low, int high) {
        if (low < high) {
            int pivot = partition(nums, low, high);
            sort(nums, low, pivot - 1);
            sort(nums, pivot + 1, high);
        }
    }

    static void swap(int[] nums, int i, int j) {
        int temp = nums[i];
        nums[i] = nums[j];
        nums[j] = temp;
    }
}`
        },
        {
            id: "java-knapsack",
            language: "java",
            title: "0/1 Knapsack DP",
            difficulty: "hard",
            category: "DSA",
            code: `class Knapsack {
    static int solve(int[] weights, int[] values, int capacity) {
        int[] dp = new int[capacity + 1];
        for (int i = 0; i < weights.length; i++) {
            for (int cap = capacity; cap >= weights[i]; cap--) {
                dp[cap] = Math.max(dp[cap],
                    dp[cap - weights[i]] + values[i]);
            }
        }
        return dp[capacity];
    }
}`
        },
        {
            id: "java-lis",
            language: "java",
            title: "Longest Increasing Subsequence",
            difficulty: "hard",
            category: "DSA",
            code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class LongestIncreasing {
    static int lengthOfLis(int[] nums) {
        List<Integer> tails = new ArrayList<>();
        for (int num : nums) {
            int index = Collections.binarySearch(tails, num);
            if (index < 0) {
                index = -index - 1;
            }
            if (index == tails.size()) {
                tails.add(num);
            } else {
                tails.set(index, num);
            }
        }
        return tails.size();
    }
}`
        },
        {
            id: "java-dfs",
            language: "java",
            title: "Depth-First Search",
            difficulty: "hard",
            category: "DSA",
            code: `import java.util.ArrayList;
import java.util.List;

class DepthFirstSearch {
    static void dfs(List<List<Integer>> graph, int node,
                    boolean[] visited, List<Integer> order) {
        visited[node] = true;
        order.add(node);
        for (int neighbour : graph.get(node)) {
            if (!visited[neighbour]) {
                dfs(graph, neighbour, visited, order);
            }
        }
    }

    static List<Integer> search(List<List<Integer>> graph,
                                int start) {
        boolean[] visited = new boolean[graph.size()];
        List<Integer> order = new ArrayList<>();
        dfs(graph, start, visited, order);
        return order;
    }
}`
        },
        {
            id: "java-tree-inorder",
            language: "java",
            title: "Binary Tree Inorder",
            difficulty: "hard",
            category: "DSA",
            code: `import java.util.ArrayList;
import java.util.List;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode(int val) {
        this.val = val;
    }
}

class InorderTraversal {
    static void inorder(TreeNode root, List<Integer> result) {
        if (root == null) {
            return;
        }
        inorder(root.left, result);
        result.add(root.val);
        inorder(root.right, result);
    }

    static List<Integer> traverse(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        inorder(root, result);
        return result;
    }
}`
        },
        {
            id: "java-streams-grouping",
            language: "java",
            title: "Streams Grouping",
            difficulty: "hard",
            category: "Everyday code",
            code: `import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

class StreamsGrouping {
    static Map<Integer, List<String>> groupByLength(
            List<String> words) {
        return words.stream()
            .filter(word -> !word.isBlank())
            .collect(Collectors.groupingBy(String::length));
    }

    static List<String> longWords(List<String> words) {
        return words.stream()
            .map(String::toUpperCase)
            .filter(word -> word.length() > 5)
            .sorted()
            .collect(Collectors.toList());
    }
}`
        },
        {
            id: "java-singleton",
            language: "java",
            title: "Singleton Logger",
            difficulty: "hard",
            category: "OOP",
            code: `class Logger {
    private static final Logger INSTANCE = new Logger();

    private Logger() {
    }

    static Logger getInstance() {
        return INSTANCE;
    }

    void log(String message) {
        System.out.println("[log] " + message);
    }
}`
        },
        {
            id: "python-sum-array",
            language: "python",
            title: "Sum of Array",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def sum_array(nums):
    total = 0
    for num in nums:
        total += num
    return total`
        },
        {
            id: "python-max-element",
            language: "python",
            title: "Maximum Element",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def max_element(nums):
    best = nums[0]
    for num in nums:
        if num > best:
            best = num
    return best`
        },
        {
            id: "python-reverse-string",
            language: "python",
            title: "Reverse a String",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def reverse_string(text):
    result = ""
    for ch in text:
        result = ch + result
    return result`
        },
        {
            id: "python-palindrome",
            language: "python",
            title: "Palindrome Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def is_palindrome(text):
    left = 0
    right = len(text) - 1
    while left < right:
        if text[left] != text[right]:
            return False
        left += 1
        right -= 1
    return True`
        },
        {
            id: "python-factorial",
            language: "python",
            title: "Factorial",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result`
        },
        {
            id: "python-prime-check",
            language: "python",
            title: "Prime Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True`
        },
        {
            id: "python-count-evens",
            language: "python",
            title: "Count Even Numbers",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def count_evens(nums):
    count = 0
    for num in nums:
        if num % 2 == 0:
            count += 1
    return count`
        },
        {
            id: "python-temperature",
            language: "python",
            title: "Temperature Converter",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def celsius_to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32

def fahrenheit_to_celsius(fahrenheit):
    return (fahrenheit - 32) * 5 / 9`
        },
        {
            id: "python-grade-calculator",
            language: "python",
            title: "Grade Calculator",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def grade_for(marks):
    if marks >= 90:
        return "A"
    elif marks >= 75:
        return "B"
    elif marks >= 60:
        return "C"
    elif marks >= 40:
        return "D"
    return "F"`
        },
        {
            id: "python-multiplication-table",
            language: "python",
            title: "Multiplication Table",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def multiplication_table(n):
    lines = []
    for i in range(1, 11):
        lines.append(str(n) + " x " + str(i) + " = " + str(n * i))
    return lines`
        },
        {
            id: "python-average-marks",
            language: "python",
            title: "Average Marks",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def average_marks(marks):
    if not marks:
        return 0.0
    total = 0
    for mark in marks:
        total += mark
    return total / len(marks)`
        },
        {
            id: "python-remove-duplicates",
            language: "python",
            title: "Remove Duplicates",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def remove_duplicates(nums):
    seen = set()
    result = []
    for num in nums:
        if num not in seen:
            seen.add(num)
            result.append(num)
    return result`
        },
        {
            id: "python-anagram",
            language: "python",
            title: "Anagram Check",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def is_anagram(first, second):
    if len(first) != len(second):
        return False
    return sorted(first) == sorted(second)`
        },
        {
            id: "python-matrix-row-sums",
            language: "python",
            title: "Matrix Row Sums",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def row_sums(matrix):
    sums = []
    for row in matrix:
        total = 0
        for value in row:
            total += value
        sums.append(total)
    return sums`
        },
        {
            id: "python-valid-parentheses",
            language: "python",
            title: "Valid Parentheses",
            difficulty: "intermediate",
            category: "DSA",
            code: `def is_valid(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack`
        },
        {
            id: "python-group-by-grade",
            language: "python",
            title: "Group Students by Grade",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def group_by_grade(students):
    groups = {}
    for name, grade in students:
        if grade not in groups:
            groups[grade] = []
        groups[grade].append(name)
    return groups`
        },
        {
            id: "python-safe-divide",
            language: "python",
            title: "Safe Divide with Exceptions",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None

def divide_all(values, divisor):
    results = []
    for value in values:
        results.append(safe_divide(value, divisor))
    return results`
        },
        {
            id: "python-email-check",
            language: "python",
            title: "Simple Email Check",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def looks_like_email(email):
    if "@" not in email:
        return False
    name, domain = email.split("@", 1)
    if not name or "." not in domain:
        return False
    return not domain.startswith(".") and not domain.endswith(".")`
        },
        {
            id: "python-quicksort",
            language: "python",
            title: "Quicksort Partition",
            difficulty: "hard",
            category: "DSA",
            code: `def quicksort(nums):
    if len(nums) <= 1:
        return nums
    pivot = nums[len(nums) // 2]
    left = [num for num in nums if num < pivot]
    middle = [num for num in nums if num == pivot]
    right = [num for num in nums if num > pivot]
    return quicksort(left) + middle + quicksort(right)`
        },
        {
            id: "python-knapsack",
            language: "python",
            title: "0/1 Knapsack DP",
            difficulty: "hard",
            category: "DSA",
            code: `def knapsack(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for weight, value in zip(weights, values):
        for cap in range(capacity, weight - 1, -1):
            dp[cap] = max(dp[cap], dp[cap - weight] + value)
    return dp[capacity]`
        },
        {
            id: "python-lis",
            language: "python",
            title: "Longest Increasing Subsequence",
            difficulty: "hard",
            category: "DSA",
            code: `import bisect


def length_of_lis(nums):
    tails = []
    for num in nums:
        index = bisect.bisect_left(tails, num)
        if index == len(tails):
            tails.append(num)
        else:
            tails[index] = num
    return len(tails)`
        },
        {
            id: "python-dfs",
            language: "python",
            title: "Depth-First Search",
            difficulty: "hard",
            category: "DSA",
            code: `def dfs(graph, start):
    visited = set()
    order = []

    def visit(node):
        visited.add(node)
        order.append(node)
        for neighbour in graph[node]:
            if neighbour not in visited:
                visit(neighbour)

    visit(start)
    return order`
        },
        {
            id: "python-tree-inorder",
            language: "python",
            title: "Binary Tree Inorder",
            difficulty: "hard",
            category: "DSA",
            code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.val] + inorder(root.right)`
        },
        {
            id: "python-generator-pipeline",
            language: "python",
            title: "Generator Pipeline",
            difficulty: "hard",
            category: "Everyday code",
            code: `def read_numbers(lines):
    for line in lines:
        line = line.strip()
        if line:
            yield int(line)


def only_even(numbers):
    for number in numbers:
        if number % 2 == 0:
            yield number


def squared(numbers):
    for number in numbers:
        yield number * number`
        },
        {
            id: "python-singleton",
            language: "python",
            title: "Singleton Logger",
            difficulty: "hard",
            category: "OOP",
            code: `class Logger:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def log(self, message):
        print("[log]", message)`
        },
        {
            id: "cpp-count-words",
            language: "cpp",
            title: "Count Words",
            difficulty: "beginner",
            category: "Everyday code",
            code: `int countWords(const string& text) {
    stringstream stream(text);
    string word;
    int count = 0;
    while (stream >> word) {
        count++;
    }
    return count;
}`
        },
        {
            id: "cpp-linear-search",
            language: "cpp",
            title: "Linear Search",
            difficulty: "beginner",
            category: "DSA",
            code: `int linearSearch(const vector<int>& nums, int target) {
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] == target) {
            return i;
        }
    }
    return -1;
}`
        },
        {
            id: "cpp-sum-digits",
            language: "cpp",
            title: "Sum of Digits",
            difficulty: "beginner",
            category: "Everyday code",
            code: `int sumDigits(int n) {
    if (n < 0) {
        n = -n;
    }
    int total = 0;
    while (n > 0) {
        total += n % 10;
        n /= 10;
    }
    return total;
}`
        },
        {
            id: "cpp-leap-year",
            language: "cpp",
            title: "Leap Year Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `bool isLeapYear(int year) {
    if (year % 400 == 0) {
        return true;
    }
    if (year % 100 == 0) {
        return false;
    }
    return year % 4 == 0;
}`
        },
        {
            id: "cpp-flatten-list",
            language: "cpp",
            title: "Flatten Nested List",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `vector<int> flatten(const vector<vector<int>>& nested) {
    vector<int> result;
    for (const auto& inner : nested) {
        for (int value : inner) {
            result.push_back(value);
        }
    }
    return result;
}`
        },
        {
            id: "cpp-rotate-array",
            language: "cpp",
            title: "Rotate Array",
            difficulty: "intermediate",
            category: "DSA",
            code: `void rotateArray(vector<int>& nums, int k) {
    if (nums.empty()) {
        return;
    }
    k %= (int)nums.size();
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
}`
        },
        {
            id: "cpp-merge-maps",
            language: "cpp",
            title: "Merge Two Maps",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `map<string, int> mergeMaps(const map<string, int>& first,
                           const map<string, int>& second) {
    map<string, int> merged = first;
    for (const auto& pair : second) {
        merged[pair.first] += pair.second;
    }
    return merged;
}`
        },
        {
            id: "cpp-coin-change",
            language: "cpp",
            title: "Coin Change DP",
            difficulty: "hard",
            category: "DSA",
            code: `#include <algorithm>
#include <limits>
#include <vector>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    const int INF = numeric_limits<int>::max() - 1;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int total = 1; total <= amount; total++) {
        for (int coin : coins) {
            if (coin <= total) {
                dp[total] = min(dp[total], dp[total - coin] + 1);
            }
        }
    }
    return dp[amount] == INF ? -1 : dp[amount];
}`
        },
        {
            id: "cpp-union-find",
            language: "cpp",
            title: "Union Find",
            difficulty: "hard",
            category: "DSA",
            code: `#include <numeric>
#include <vector>
using namespace std;

class UnionFind {
private:
    vector<int> parent;
    vector<int> rank;

public:
    UnionFind(int n) : parent(n), rank(n, 0) {
        iota(parent.begin(), parent.end(), 0);
    }

    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]);
        }
        return parent[x];
    }

    void unite(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (rank[rootA] < rank[rootB]) {
            parent[rootA] = rootB;
        } else if (rank[rootA] > rank[rootB]) {
            parent[rootB] = rootA;
        } else {
            parent[rootB] = rootA;
            rank[rootA]++;
        }
    }
};`
        },
        {
            id: "cpp-observer",
            language: "cpp",
            title: "Observer Pattern",
            difficulty: "hard",
            category: "OOP",
            code: `#include <functional>
#include <string>
#include <vector>
using namespace std;

class EventSource {
private:
    vector<function<void(const string&)>> listeners;

public:
    void subscribe(function<void(const string&)> listener) {
        listeners.push_back(listener);
    }

    void emit(const string& event) {
        for (auto& listener : listeners) {
            listener(event);
        }
    }
};`
        },
        {
            id: "java-count-words",
            language: "java",
            title: "Count Words",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class CountWords {
    static int count(String text) {
        String trimmed = text.trim();
        if (trimmed.isEmpty()) {
            return 0;
        }
        return trimmed.split(" +").length;
    }
}`
        },
        {
            id: "java-linear-search",
            language: "java",
            title: "Linear Search",
            difficulty: "beginner",
            category: "DSA",
            code: `class LinearSearch {
    static int search(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) {
                return i;
            }
        }
        return -1;
    }
}`
        },
        {
            id: "java-sum-digits",
            language: "java",
            title: "Sum of Digits",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class SumDigits {
    static int sum(int n) {
        int value = Math.abs(n);
        int total = 0;
        while (value > 0) {
            total += value % 10;
            value /= 10;
        }
        return total;
    }
}`
        },
        {
            id: "java-leap-year",
            language: "java",
            title: "Leap Year Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `class LeapYear {
    static boolean isLeapYear(int year) {
        if (year % 400 == 0) {
            return true;
        }
        if (year % 100 == 0) {
            return false;
        }
        return year % 4 == 0;
    }
}`
        },
        {
            id: "java-flatten-list",
            language: "java",
            title: "Flatten Nested List",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class FlattenList {
    static List<Integer> flatten(List<List<Integer>> nested) {
        List<Integer> result = new ArrayList<>();
        for (List<Integer> inner : nested) {
            result.addAll(inner);
        }
        return result;
    }
}`
        },
        {
            id: "java-rotate-array",
            language: "java",
            title: "Rotate Array",
            difficulty: "intermediate",
            category: "DSA",
            code: `class RotateArray {
    static void rotate(int[] nums, int k) {
        if (nums.length == 0) {
            return;
        }
        k %= nums.length;
        reverse(nums, 0, nums.length - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, nums.length - 1);
    }

    static void reverse(int[] nums, int left, int right) {
        while (left < right) {
            int temp = nums[left];
            nums[left] = nums[right];
            nums[right] = temp;
            left++;
            right--;
        }
    }
}`
        },
        {
            id: "java-merge-maps",
            language: "java",
            title: "Merge Two Maps",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `class MergeMaps {
    static Map<String, Integer> merge(
            Map<String, Integer> first,
            Map<String, Integer> second) {
        Map<String, Integer> merged = new HashMap<>(first);
        for (Map.Entry<String, Integer> entry : second.entrySet()) {
            merged.merge(entry.getKey(), entry.getValue(),
                Integer::sum);
        }
        return merged;
    }
}`
        },
        {
            id: "java-coin-change",
            language: "java",
            title: "Coin Change DP",
            difficulty: "hard",
            category: "DSA",
            code: `import java.util.Arrays;

class CoinChange {
    static int solve(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int total = 1; total <= amount; total++) {
            for (int coin : coins) {
                if (coin <= total) {
                    dp[total] = Math.min(dp[total],
                        dp[total - coin] + 1);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`
        },
        {
            id: "java-union-find",
            language: "java",
            title: "Union Find",
            difficulty: "hard",
            category: "DSA",
            code: `class UnionFind {
    private final int[] parent;
    private final int[] rank;

    UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
        }
    }

    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]);
        }
        return parent[x];
    }

    void union(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        if (rootA == rootB) {
            return;
        }
        if (rank[rootA] < rank[rootB]) {
            parent[rootA] = rootB;
        } else if (rank[rootA] > rank[rootB]) {
            parent[rootB] = rootA;
        } else {
            parent[rootB] = rootA;
            rank[rootA]++;
        }
    }
}`
        },
        {
            id: "java-observer",
            language: "java",
            title: "Observer Pattern",
            difficulty: "hard",
            category: "OOP",
            code: `import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

class EventSource {
    private final List<Consumer<String>> listeners =
        new ArrayList<>();

    void subscribe(Consumer<String> listener) {
        listeners.add(listener);
    }

    void emit(String event) {
        for (Consumer<String> listener : listeners) {
            listener.accept(event);
        }
    }
}`
        },
        {
            id: "python-count-words",
            language: "python",
            title: "Count Words",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def count_words(text):
    words = text.split()
    return len(words)`
        },
        {
            id: "python-linear-search",
            language: "python",
            title: "Linear Search",
            difficulty: "beginner",
            category: "DSA",
            code: `def linear_search(nums, target):
    for index, num in enumerate(nums):
        if num == target:
            return index
    return -1`
        },
        {
            id: "python-sum-digits",
            language: "python",
            title: "Sum of Digits",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def sum_digits(n):
    value = abs(n)
    total = 0
    while value > 0:
        total += value % 10
        value //= 10
    return total`
        },
        {
            id: "python-leap-year",
            language: "python",
            title: "Leap Year Check",
            difficulty: "beginner",
            category: "Everyday code",
            code: `def is_leap_year(year):
    if year % 400 == 0:
        return True
    if year % 100 == 0:
        return False
    return year % 4 == 0`
        },
        {
            id: "python-flatten-list",
            language: "python",
            title: "Flatten Nested List",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def flatten(nested):
    result = []
    for inner in nested:
        for value in inner:
            result.append(value)
    return result`
        },
        {
            id: "python-rotate-array",
            language: "python",
            title: "Rotate Array",
            difficulty: "intermediate",
            category: "DSA",
            code: `def rotate_array(nums, k):
    if not nums:
        return nums
    k %= len(nums)
    return nums[-k:] + nums[:-k] if k else nums[:]`
        },
        {
            id: "python-merge-maps",
            language: "python",
            title: "Merge Two Dictionaries",
            difficulty: "intermediate",
            category: "Everyday code",
            code: `def merge_dicts(first, second):
    merged = dict(first)
    for key, value in second.items():
        merged[key] = merged.get(key, 0) + value
    return merged`
        },
        {
            id: "python-coin-change",
            language: "python",
            title: "Coin Change DP",
            difficulty: "hard",
            category: "DSA",
            code: `def coin_change(coins, amount):
    unreachable = amount + 1
    dp = [unreachable] * (amount + 1)
    dp[0] = 0
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                dp[total] = min(dp[total], dp[total - coin] + 1)
    return dp[amount] if dp[amount] != unreachable else -1`
        },
        {
            id: "python-union-find",
            language: "python",
            title: "Union Find",
            difficulty: "hard",
            category: "DSA",
            code: `class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a, b):
        root_a = self.find(a)
        root_b = self.find(b)
        if root_a == root_b:
            return
        if self.rank[root_a] < self.rank[root_b]:
            self.parent[root_a] = root_b
        elif self.rank[root_a] > self.rank[root_b]:
            self.parent[root_b] = root_a
        else:
            self.parent[root_b] = root_a
            self.rank[root_a] += 1`
        },
        {
            id: "python-observer",
            language: "python",
            title: "Observer Pattern",
            difficulty: "hard",
            category: "OOP",
            code: `class EventSource:
    def __init__(self):
        self.listeners = []

    def subscribe(self, listener):
        self.listeners.append(listener)

    def emit(self, event):
        for listener in self.listeners:
            listener(event)`
        }
    ];

    global.CodeTrainerSnippets = snippets;

    if (typeof module !== "undefined" && module.exports) {
        module.exports = snippets;
    }
})(typeof window !== "undefined" ? window : globalThis);
