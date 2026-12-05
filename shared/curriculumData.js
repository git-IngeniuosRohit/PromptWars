export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

/**
 * Primary Topic Tabs requested for the main PromptWar navigation & dashboard.
 */
export const MAIN_TOPICS = [
  {
    id: 'binary-search',
    name: 'Binary Search',
    commandTag: './trace --binary-search',
    featured: true,
    badge: 'PRIMARY',
    tutorStyle: 'binary_search',
    description:
      'Flagship interactive Binary Search tracing challenge with progressive hints, 3-turn assessment, and 5 evidence-based checkpoints.',
    placeholder: '',
    examples: [],
  },
  {
    id: 'addition',
    name: 'Addition',
    commandTag: './math --op=add',
    featured: false,
    badge: 'MATH',
    tutorStyle: 'arithmetic_addition',
    description:
      'Practice adding two or more numbers, variables, or word problems with step-by-step hints.',
    placeholder: 'e.g., "Add 2+2" or "What is the sum of 15 and 25?" or "If a = 5 and b = 10, calculate a+b."',
    examples: [
      'Add 2+2',
      'What is the sum of 15 and 25?',
      'Add 10, 20 and 30.',
      'If a = 5 and b = 10, calculate a+b.',
    ],
  },
  {
    id: 'subtraction',
    name: 'Subtraction',
    commandTag: './math --op=sub',
    featured: false,
    badge: 'MATH',
    tutorStyle: 'arithmetic_subtraction',
    description:
      'Master difference calculations, operand ordering, and signed subtraction through guided hints.',
    placeholder: 'e.g., "Subtract 5 from 20." or "What is 100-45?"',
    examples: [
      'Subtract 5 from 20.',
      'What is 100-45?',
      'If x = 42 and y = 17, find x - y.',
      'What is 12 - 20?',
    ],
  },
  {
    id: 'multiplication',
    name: 'Multiplication',
    commandTag: './math --op=mul',
    featured: false,
    badge: 'MATH',
    tutorStyle: 'arithmetic_multiplication',
    description:
      'Build intuition for products, repeated addition, grouping, and multi-digit multiplication.',
    placeholder: 'e.g., "Multiply 5 and 10." or "Calculate 12*8."',
    examples: [
      'Multiply 5 and 10.',
      'Calculate 12*8.',
      'What is 7 times 9?',
      'If a = 6 and b = -4, compute a * b.',
    ],
  },
  {
    id: 'division',
    name: 'Division',
    commandTag: './math --op=div',
    featured: false,
    badge: 'MATH',
    tutorStyle: 'arithmetic_division',
    description:
      'Learn equal grouping, quotients, remainders, and division by zero safeguards.',
    placeholder: 'e.g., "Divide 100 by 5." or "What is 50/2?"',
    examples: [
      'Divide 100 by 5.',
      'What is 50/2?',
      'What is the quotient and remainder when 29 is divided by 4?',
      'Split 144 equally among 12 groups.',
    ],
  },
  {
    id: 'other-problems',
    name: 'Other Problems',
    commandTag: './solve --universal',
    featured: false,
    badge: 'UNIVERSAL',
    tutorStyle: 'general',
    description:
      'Enter any programming, algorithms, data structures, algebra, or logical reasoning problem for hint-first tutoring.',
    placeholder:
      'e.g., "Write a loop to find factorial of 5" or "Check if a string is a palindrome" or "Solve 2x + 6 = 14"',
    examples: [
      'Write a loop to compute the factorial of 5.',
      'Check whether "racecar" is a palindrome using two pointers.',
      'Trace Bubble Sort on [5, 1, 4, 2].',
      'Solve for x: 2x + 6 = 14.',
    ],
  },
];

export const TOPICS = [
  {
    id: 'binary-search',
    name: 'Binary Search',
    slug: 'binary-search',
    commandTag: './trace --topic=binary-search',
    description:
      'Official featured challenge: trace zero-based Binary Search step by step with progressive hints and evidence-based assessment.',
    featured: true,
    defaultDifficulty: 'Intermediate',
  },
  {
    id: 'basic-programming',
    name: 'Basic Programming',
    slug: 'basic-programming',
    commandTag: './learn --topic=basics',
    description:
      'Master variables, arithmetic expressions, input/output reasoning, and swapping logic.',
    featured: false,
    defaultDifficulty: 'Beginner',
  },
  {
    id: 'conditions',
    name: 'Conditions',
    slug: 'conditions',
    commandTag: './learn --topic=conditions',
    description:
      'Build decision-making logic with if/else branches, boolean conditions, and edge-case checks.',
    featured: false,
    defaultDifficulty: 'Beginner',
  },
  {
    id: 'loops',
    name: 'Loops',
    slug: 'loops',
    commandTag: './learn --topic=loops',
    description:
      'Trace loop invariants, accumulator updates, and iteration counts step by step.',
    featured: false,
    defaultDifficulty: 'Beginner',
  },
  {
    id: 'arrays',
    name: 'Arrays',
    slug: 'arrays',
    commandTag: './learn --topic=arrays',
    description:
      'Work with zero-indexed sequences, linear scans, reversals, and duplicate detection.',
    featured: false,
    defaultDifficulty: 'Beginner',
  },
  {
    id: 'strings',
    name: 'Strings',
    slug: 'strings',
    commandTag: './learn --topic=strings',
    description:
      'Analyze character indexing, two-pointer palindrome checks, and frequency counting.',
    featured: false,
    defaultDifficulty: 'Beginner',
  },
  {
    id: 'functions',
    name: 'Functions',
    slug: 'functions',
    commandTag: './learn --topic=functions',
    description:
      'Understand parameters, return values, base cases, and recursive call stacks.',
    featured: false,
    defaultDifficulty: 'Intermediate',
  },
  {
    id: 'sorting',
    name: 'Sorting Algorithms',
    slug: 'sorting',
    commandTag: './learn --topic=sorting',
    description:
      'Visualize element comparisons, swaps, and pass-by-pass array transformations.',
    featured: false,
    defaultDifficulty: 'Intermediate',
  },
  {
    id: 'data-structures',
    name: 'Data Structures',
    slug: 'data-structures',
    commandTag: './learn --topic=data-structures',
    description:
      'Trace LIFO/FIFO containers, linked nodes, and hierarchical tree operations.',
    featured: false,
    defaultDifficulty: 'Intermediate',
  },
];

export const PROBLEMS = [
  // 1. Basic Programming (5 problems)
  {
    id: 'basic-add-two-numbers',
    topicId: 'basic-programming',
    title: 'Add Two Numbers (A + B)',
    difficulty: 'Beginner',
    tutorStyle: 'math_io',
    statement:
      'Given two integers A and B, compute and output their sum (A + B). Explain the input, arithmetic operation, and output.',
    examples: [
      { input: 'A = 7, B = 5', output: '12', explanation: '7 + 5 evaluates to 12.' },
      { input: 'A = -4, B = 10', output: '6', explanation: '-4 + 10 evaluates to 6.' },
    ],
    constraints: ['-10^9 <= A, B <= 10^9', 'Handle positive, negative, and zero values.'],
    concepts: ['Input reading', 'Integer addition', 'Output formatting'],
  },
  {
    id: 'basic-subtract-two-numbers',
    topicId: 'basic-programming',
    title: 'Subtract Two Numbers (A - B)',
    difficulty: 'Beginner',
    tutorStyle: 'math_io',
    statement:
      'Given two integers A and B, compute the difference A - B. Pay attention to operand order when B is larger than A or negative.',
    examples: [
      { input: 'A = 15, B = 6', output: '9', explanation: '15 - 6 = 9.' },
      { input: 'A = 4, B = 10', output: '-6', explanation: '4 - 10 = -6.' },
    ],
    constraints: ['-10^9 <= A, B <= 10^9', 'Order matters: A - B is not equal to B - A.'],
    concepts: ['Operand order', 'Signed subtraction', 'Edge cases with negatives'],
  },
  {
    id: 'basic-multiply-two-numbers',
    topicId: 'basic-programming',
    title: 'Multiply Two Numbers (A × B)',
    difficulty: 'Beginner',
    tutorStyle: 'math_io',
    statement:
      'Given two integers A and B, compute their product A * B and explain how sign rules and overflow types apply.',
    examples: [
      { input: 'A = 6, B = 7', output: '42', explanation: '6 × 7 = 42.' },
      { input: 'A = -3, B = 5', output: '-15', explanation: 'Negative × positive produces a negative result.' },
    ],
    constraints: ['-10^6 <= A, B <= 10^6', 'Use 64-bit integers in statically typed languages if inputs are large.'],
    concepts: ['Multiplication', 'Sign rules', 'Integer data types'],
  },
  {
    id: 'basic-swap-two-numbers',
    topicId: 'basic-programming',
    title: 'Swap Two Numbers',
    difficulty: 'Beginner',
    tutorStyle: 'math_io',
    statement:
      'Given two variables A and B, swap their values so A holds B’s original value and B holds A’s original value. Trace why overwriting A directly fails without a temporary variable (or tuple/arithmetic swap).',
    examples: [
      { input: 'A = 10, B = 25', output: 'A = 25, B = 10', explanation: 'Save A in temp, set A = B, then set B = temp.' },
    ],
    constraints: ['Do not lose the original value of A during assignment.'],
    concepts: ['Variable assignment order', 'Temporary variable', 'State preservation'],
  },
  {
    id: 'basic-average-three-numbers',
    topicId: 'basic-programming',
    title: 'Average of Three Numbers',
    difficulty: 'Beginner',
    tutorStyle: 'math_io',
    statement:
      'Given three numbers A, B, and C, calculate their arithmetic mean. Explain operator precedence and floating-point division.',
    examples: [
      { input: 'A = 4, B = 8, C = 9', output: '7', explanation: '(4 + 8 + 9) / 3 = 21 / 3 = 7.' },
      { input: 'A = 2, B = 3, C = 5', output: '3.3333...', explanation: 'Parentheses ensure sum is computed before dividing by 3.0.' },
    ],
    constraints: ['Watch out for integer division truncation in languages like C++, Java, or Python (// vs /).'],
    concepts: ['Operator precedence', 'Floating-point division', 'Arithmetic mean'],
  },

  // 2. Conditions (4 problems)
  {
    id: 'cond-even-or-odd',
    topicId: 'conditions',
    title: 'Even or Odd Number',
    difficulty: 'Beginner',
    tutorStyle: 'branching',
    statement:
      'Given an integer N, determine whether N is "Even" or "Odd" using conditional logic and the modulo operator.',
    examples: [
      { input: 'N = 14', output: 'Even', explanation: '14 % 2 == 0.' },
      { input: 'N = -7', output: 'Odd', explanation: '-7 is not divisible by 2 (check N % 2 == 0 rather than N % 2 == 1).' },
    ],
    constraints: ['-10^9 <= N <= 10^9'],
    concepts: ['Modulo operator (%)', 'Boolean equality', 'Negative number edge case'],
  },
  {
    id: 'cond-largest-of-three',
    topicId: 'conditions',
    title: 'Largest of Three Numbers',
    difficulty: 'Beginner',
    tutorStyle: 'branching',
    statement:
      'Given three numbers A, B, and C, find and return the largest value, handling ties properly.',
    examples: [
      { input: 'A = 12, B = 45, C = 29', output: '45', explanation: '45 is greater than both 12 and 29.' },
      { input: 'A = 10, B = 10, C = 5', output: '10', explanation: 'Using >= ensures ties still yield 10.' },
    ],
    constraints: ['Handle equal values cleanly without falling through branches.'],
    concepts: ['Compound conditions (&&)', 'if / else-if / else', 'Boundary ties (>=)'],
  },
  {
    id: 'cond-leap-year',
    topicId: 'conditions',
    title: 'Leap Year Checker',
    difficulty: 'Intermediate',
    tutorStyle: 'branching',
    statement:
      'Given a positive year Y, determine if Y is a leap year. A year is a leap year if it is divisible by 400, OR divisible by 4 and NOT divisible by 100.',
    examples: [
      { input: 'Y = 2000', output: 'Leap Year', explanation: 'Divisible by 400.' },
      { input: 'Y = 1900', output: 'Not a Leap Year', explanation: 'Divisible by 100 but not 400.' },
      { input: 'Y = 2024', output: 'Leap Year', explanation: 'Divisible by 4 and not by 100.' },
    ],
    constraints: ['Y >= 1'],
    concepts: ['Nested/compound boolean rules', 'Divisibility precedence (400 vs 100 vs 4)'],
  },
  {
    id: 'cond-grading-system',
    topicId: 'conditions',
    title: 'Student Grading System',
    difficulty: 'Beginner',
    tutorStyle: 'branching',
    statement:
      'Given a score S (0 to 100), assign a grade: A (90–100), B (80–89), C (70–79), D (60–69), or F (below 60). Also validate out-of-range inputs.',
    examples: [
      { input: 'S = 84', output: 'B', explanation: '84 falls in 80–89.' },
      { input: 'S = 105', output: 'Invalid score', explanation: 'Outside 0..100.' },
    ],
    constraints: ['Validate S < 0 or S > 100 first.'],
    concepts: ['Ordered else-if ladder', 'Input validation', 'Inclusive range boundaries'],
  },

  // 3. Loops (4 problems)
  {
    id: 'loops-sum-n-natural',
    topicId: 'loops',
    title: 'Sum of N Natural Numbers',
    difficulty: 'Beginner',
    tutorStyle: 'iteration_trace',
    statement:
      'Given a positive integer N, compute 1 + 2 + ... + N using a loop. Trace the accumulator and loop counter across iterations for N = 5.',
    examples: [
      { input: 'N = 5', output: '15', explanation: '1 + 2 + 3 + 4 + 5 = 15.' },
    ],
    constraints: ['1 <= N <= 10^5'],
    concepts: ['Accumulator initialization', 'Loop bounds (1 to N)', 'Iteration tracing'],
  },
  {
    id: 'loops-factorial',
    topicId: 'loops',
    title: 'Factorial of N (N!)',
    difficulty: 'Beginner',
    tutorStyle: 'iteration_trace',
    statement:
      'Compute N! = 1 × 2 × ... × N using iteration, including the base case 0! = 1. Trace each step for N = 4.',
    examples: [
      { input: 'N = 4', output: '24', explanation: '1 × 2 × 3 × 4 = 24.' },
      { input: 'N = 0', output: '1', explanation: 'By definition, 0! = 1.' },
    ],
    constraints: ['0 <= N <= 20', 'Initialize product accumulator to 1, never 0.'],
    concepts: ['Product accumulator', 'Zero base case', 'Loop invariant'],
  },
  {
    id: 'loops-fibonacci',
    topicId: 'loops',
    title: 'Fibonacci Series (First N Terms)',
    difficulty: 'Intermediate',
    tutorStyle: 'iteration_trace',
    statement:
      'Generate the first N Fibonacci numbers starting from 0, 1 (where each next term is the sum of the previous two). Trace how the two state variables update each step.',
    examples: [
      { input: 'N = 6', output: '0, 1, 1, 2, 3, 5', explanation: 'Each term equals previous + current.' },
    ],
    constraints: ['N >= 1'],
    concepts: ['Sliding two-variable state', 'Update ordering', 'Edge cases N=1, N=2'],
  },
  {
    id: 'loops-reverse-number',
    topicId: 'loops',
    title: 'Reverse an Integer',
    difficulty: 'Intermediate',
    tutorStyle: 'iteration_trace',
    statement:
      'Given a non-negative integer N, reverse its digits mathematically using a while loop (% 10 and integer division / 10). Trace N = 1204.',
    examples: [
      { input: 'N = 1234', output: '4321', explanation: 'Extract last digit via N % 10, append via rev = rev * 10 + digit.' },
    ],
    constraints: ['N >= 0'],
    concepts: ['While loop condition (N > 0)', 'Digit extraction (% 10)', 'Place-value shifting (* 10)'],
  },

  // 4. Arrays (4 problems)
  {
    id: 'arrays-min-max',
    topicId: 'arrays',
    title: 'Find Maximum and Minimum',
    difficulty: 'Beginner',
    tutorStyle: 'array_trace',
    statement:
      'Given a non-empty array of integers, find both the maximum and minimum values in a single pass.',
    examples: [
      { input: '[14, 3, 27, -5, 19]', output: 'Min = -5, Max = 27', explanation: 'Initialize min and max to arr[0], then compare each element.' },
    ],
    constraints: ['Array length >= 1', 'Do NOT initialize max = 0 if all elements can be negative.'],
    concepts: ['Safe initialization (arr[0])', 'Single-pass linear scan', 'Index traversal'],
  },
  {
    id: 'arrays-sum',
    topicId: 'arrays',
    title: 'Sum of Array Elements',
    difficulty: 'Beginner',
    tutorStyle: 'array_trace',
    statement:
      'Given an array of integers of length N, compute the sum of all elements using zero-based indexing (0 to N - 1).',
    examples: [
      { input: '[4, 9, 2, 5]', output: '20', explanation: '4 + 9 + 2 + 5 = 20.' },
    ],
    constraints: ['Handle empty array [] -> 0.', 'Valid indices are 0 through N - 1.'],
    concepts: ['Zero-based indexing', 'Off-by-one avoidance', 'O(N) traversal'],
  },
  {
    id: 'arrays-linear-search',
    topicId: 'arrays',
    title: 'Linear Search',
    difficulty: 'Beginner',
    tutorStyle: 'array_trace',
    statement:
      'Given an unsorted array and a target X, return the first zero-based index where X appears, or -1 if X is absent.',
    examples: [
      { input: 'arr = [10, 42, 7, 19], target = 7', output: '2', explanation: 'arr[2] == 7.' },
      { input: 'arr = [10, 42, 7], target = 5', output: '-1', explanation: 'Loop finishes without a match.' },
    ],
    constraints: ['Unlike Binary Search, Linear Search works on unsorted arrays.'],
    concepts: ['Sequential scan', 'Early return on match', 'Sentinel -1 when absent'],
  },
  {
    id: 'arrays-find-duplicates',
    topicId: 'arrays',
    title: 'Find Duplicate Elements',
    difficulty: 'Intermediate',
    tutorStyle: 'array_trace',
    statement:
      'Given an integer array, identify which values appear more than once. Compare the nested-loop O(N^2) approach with a Hash Set O(N) approach.',
    examples: [
      { input: '[3, 1, 4, 3, 2, 1]', output: '[3, 1]', explanation: '3 and 1 each appear twice.' },
    ],
    constraints: ['Avoid reporting the same duplicate multiple times.'],
    concepts: ['Seen Set lookup', 'Time vs Space tradeoff', 'Duplicate deduplication'],
  },

  // 5. Strings (3 problems)
  {
    id: 'strings-reverse',
    topicId: 'strings',
    title: 'Reverse a String',
    difficulty: 'Beginner',
    tutorStyle: 'string_trace',
    statement:
      'Given a string S, produce its reverse without using a one-line built-in reverse shortcut. Explain either backward iteration or two-pointer swapping.',
    examples: [
      { input: '"trace"', output: '"ecart"', explanation: 'Indices 4 down to 0 form e-c-a-r-t.' },
    ],
    constraints: ['Handle empty string "" and single-character string "a".'],
    concepts: ['Character indexing', 'String immutability', 'Backward/two-pointer traversal'],
  },
  {
    id: 'strings-palindrome',
    topicId: 'strings',
    title: 'Palindrome Check',
    difficulty: 'Beginner',
    tutorStyle: 'string_trace',
    statement:
      'Determine whether a string S reads the same forward and backward using two pointers (left = 0, right = length - 1).',
    examples: [
      { input: '"level"', output: 'true', explanation: 'l==l, e==e, middle v matches itself.' },
      { input: '"hello"', output: 'false', explanation: 'h != o at step 1, terminate immediately.' },
    ],
    constraints: ['Compare pointers while left < right.'],
    concepts: ['Two-pointer technique', 'Early mismatch exit', 'Loop termination'],
  },
  {
    id: 'strings-vowels-frequency',
    topicId: 'strings',
    title: 'Count Vowels & Character Frequency',
    difficulty: 'Intermediate',
    tutorStyle: 'string_trace',
    statement:
      'Given a string S, count the total vowels (a, e, i, o, u, case-insensitive) and build a character frequency map.',
    examples: [
      { input: '"Apple"', output: 'Vowels = 2, Map = {a:1, p:2, l:1, e:1}', explanation: 'Normalize case before checking membership and incrementing counts.' },
    ],
    constraints: ['Handle uppercase and lowercase letters consistently.'],
    concepts: ['Case normalization', 'Membership check', 'Hash map / dictionary counting'],
  },

  // 6. Functions (3 problems)
  {
    id: 'func-parameters-return',
    topicId: 'functions',
    title: 'Functions: Parameters & Return Values',
    difficulty: 'Beginner',
    tutorStyle: 'call_stack',
    statement:
      'Write and trace a pure function rectangleStats(width, height) that accepts parameters and returns the area (rather than only printing it), so callers can reuse the result.',
    examples: [
      { input: 'rectangleStats(5, 3)', output: '15', explanation: 'Parameters receive arguments 5 and 3; return sends 15 back to caller.' },
    ],
    constraints: ['Explain the difference between return and print/console.log.'],
    concepts: ['Parameters vs Arguments', 'Return value vs side effect', 'Function reusability'],
  },
  {
    id: 'func-recursive-factorial',
    topicId: 'functions',
    title: 'Recursive Factorial Call Stack',
    difficulty: 'Intermediate',
    tutorStyle: 'call_stack',
    statement:
      'Trace factorial(n) recursively: base case n <= 1 returns 1; recursive case returns n * factorial(n - 1). Show the call stack unwinding for factorial(4).',
    examples: [
      { input: 'factorial(4)', output: '24', explanation: '4 * factorial(3) -> 3 * factorial(2) -> 2 * factorial(1) -> unwinds 1 -> 2 -> 6 -> 24.' },
    ],
    constraints: ['Missing base case causes infinite recursion / stack overflow.'],
    concepts: ['Base case', 'Recursive step', 'Call stack push and unwind'],
  },
  {
    id: 'func-recursive-power',
    topicId: 'functions',
    title: 'Recursive Power (x^n)',
    difficulty: 'Intermediate',
    tutorStyle: 'call_stack',
    statement:
      'Design and trace a recursive function power(x, n) for non-negative integer exponent n. Bonus: explain how fast exponentiation halves n when n is even.',
    examples: [
      { input: 'power(2, 5)', output: '32', explanation: '2 * power(2, 4) ... or (2^2)^2 * 2 = 32.' },
      { input: 'power(7, 0)', output: '1', explanation: 'Any number to power 0 returns 1.' },
    ],
    constraints: ['n >= 0'],
    concepts: ['Base case n == 0', 'Subproblem reduction', 'Divide-and-conquer optimization'],
  },

  // 7. Sorting Algorithms (4 problems)
  {
    id: 'sort-bubble',
    topicId: 'sorting',
    title: 'Bubble Sort (Pass-by-Pass)',
    difficulty: 'Beginner',
    tutorStyle: 'sorting_passes',
    statement:
      'Trace Bubble Sort on [5, 1, 4, 2, 8] pass by pass. Show how adjacent comparisons bubble the largest unsorted value to the right end of each pass.',
    examples: [
      { input: '[5, 1, 4, 2, 8]', output: '[1, 2, 4, 5, 8]', explanation: 'After Pass 1: [1, 4, 2, 5, 8]; Pass 2: [1, 2, 4, 5, 8].' },
    ],
    constraints: ['Explain early-exit optimization using a swapped flag.'],
    concepts: ['Adjacent swaps', 'Pass invariant', 'Early termination'],
  },
  {
    id: 'sort-selection',
    topicId: 'sorting',
    title: 'Selection Sort',
    difficulty: 'Intermediate',
    tutorStyle: 'sorting_passes',
    statement:
      'Trace Selection Sort on [29, 10, 14, 37, 13]. In each pass i, find the minimum element in the unsorted suffix and swap it into index i.',
    examples: [
      { input: '[29, 10, 14, 37, 13]', output: '[10, 13, 14, 29, 37]', explanation: 'Pass 1 selects 10 and swaps with 29 -> [10, 29, 14, 37, 13].' },
    ],
    constraints: ['At most 1 swap per outer pass; time complexity stays O(N^2).'],
    concepts: ['Minimum index tracking', 'Sorted prefix growth', 'Swap count O(N)'],
  },
  {
    id: 'sort-insertion',
    topicId: 'sorting',
    title: 'Insertion Sort',
    difficulty: 'Intermediate',
    tutorStyle: 'sorting_passes',
    statement:
      'Trace Insertion Sort on [12, 11, 13, 5, 6]. Show how each key is shifted left into its proper position within the already-sorted prefix.',
    examples: [
      { input: '[12, 11, 13, 5, 6]', output: '[5, 6, 11, 12, 13]', explanation: 'Insert 11 before 12 -> [11, 12, 13, 5, 6], etc.' },
    ],
    constraints: ['Best-case time on already sorted input is O(N).'],
    concepts: ['Key insertion & shifting', 'Sorted prefix', 'Adaptive O(N) best case'],
  },
  {
    id: 'sort-merge-quick',
    topicId: 'sorting',
    title: 'Merge Sort & Quick Sort',
    difficulty: 'Advanced',
    tutorStyle: 'sorting_passes',
    statement:
      'Compare how Merge Sort and Quick Sort sort [8, 3, 5, 2, 9]: trace Merge Sort’s split-and-merge phases OR Quick Sort’s pivot partitioning.',
    examples: [
      { input: '[8, 3, 5, 2, 9]', output: '[2, 3, 5, 8, 9]', explanation: 'Merge Sort splits into halves and merges sorted lists; Quick Sort partitions around a pivot.' },
    ],
    constraints: ['Discuss O(N log N) average runtime and space/worst-case differences.'],
    concepts: ['Divide and conquer', 'Merge step vs Partition step', 'Complexity tradeoffs'],
  },

  // 8. Data Structures (4 problems)
  {
    id: 'ds-stack-operations',
    topicId: 'data-structures',
    title: 'Stack Operations (LIFO)',
    difficulty: 'Intermediate',
    tutorStyle: 'ds_operations',
    statement:
      'Start with an empty Stack and trace: push(10), push(20), push(30), pop(), peek(), push(40), pop(). Report the return values and final stack from bottom to top.',
    examples: [
      { input: 'push(10), push(20), pop(), peek()', output: 'pop->20, peek->10, stack=[10]', explanation: 'Last-In, First-Out removes the top element.' },
    ],
    constraints: ['Check for underflow before pop/peek on an empty stack.'],
    concepts: ['LIFO ordering', 'push / pop / peek', 'Underflow safety'],
  },
  {
    id: 'ds-queue-operations',
    topicId: 'data-structures',
    title: 'Queue Operations (FIFO)',
    difficulty: 'Intermediate',
    tutorStyle: 'ds_operations',
    statement:
      'Start with an empty Queue and trace: enqueue(5), enqueue(12), dequeue(), enqueue(18), front(), dequeue(). Report each output and the remaining queue from front to rear.',
    examples: [
      { input: 'enqueue(5), enqueue(12), dequeue()', output: 'dequeue->5, queue=[12]', explanation: 'First-In, First-Out removes from the front.' },
    ],
    constraints: ['Distinguish front (dequeue) vs rear (enqueue).'],
    concepts: ['FIFO ordering', 'enqueue / dequeue / front', 'Queue state tracing'],
  },
  {
    id: 'ds-linked-list',
    topicId: 'data-structures',
    title: 'Linked List Traversal & Insertion',
    difficulty: 'Intermediate',
    tutorStyle: 'ds_operations',
    statement:
      'Given a Singly Linked List 10 -> 20 -> 30 -> null, trace inserting 15 after node 10 by updating next pointers without breaking the chain.',
    examples: [
      { input: '10 -> 20 -> 30 -> null, insert 15 after 10', output: '10 -> 15 -> 20 -> 30 -> null', explanation: 'Set newNode.next = node10.next BEFORE setting node10.next = newNode.' },
    ],
    constraints: ['Explain why pointer update order matters to avoid losing 20 -> 30.'],
    concepts: ['Node & next pointer', 'Pointer rewiring order', 'Null termination'],
  },
  {
    id: 'ds-bst-operations',
    topicId: 'data-structures',
    title: 'Binary Search Tree (BST) Insert & Search',
    difficulty: 'Advanced',
    tutorStyle: 'ds_operations',
    statement:
      'Insert keys [50, 30, 70, 20, 40, 60] sequentially into an empty Binary Search Tree, then trace searching for 40 and 65.',
    examples: [
      { input: 'Insert 50, 30, 70, 40; search 40', output: '50 -> left(30) -> right(40) (Found)', explanation: 'Values < node go left; values > node go right.' },
    ],
    constraints: ['Maintain the BST invariant at every node.'],
    concepts: ['BST invariant (left < root < right)', 'Tree insertion path', 'Search termination at null'],
  },
];

export function getMainTopicById(topicId) {
  return MAIN_TOPICS.find((t) => t.id === topicId) || null;
}

export function getTopicById(topicId) {
  return TOPICS.find((t) => t.id === topicId) || null;
}

export function getProblemsByTopic(topicId) {
  return PROBLEMS.filter((p) => p.topicId === topicId);
}

export function getProblemById(problemId) {
  return PROBLEMS.find((p) => p.id === problemId) || null;
}

export function getRecommendedNextProblem(completedIds = []) {
  const completedSet = new Set(completedIds);
  const difficultyOrder = { Beginner: 0, Intermediate: 1, Advanced: 2 };
  const remaining = PROBLEMS.filter((p) => !completedSet.has(p.id));
  if (remaining.length === 0) return PROBLEMS[0];
  remaining.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
  return remaining[0];
}
