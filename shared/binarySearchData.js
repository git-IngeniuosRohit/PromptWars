export const CONCEPT_CARD = {
  title: 'Binary Search Trace',
  array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
  target: 31,
  rules: [
    'Binary Search works on a sorted array.',
    'Start low at the first index.',
    'Start high at the last index.',
    'Calculate mid = floor((low + high) / 2).',
    'If array[mid] equals target, the target is found.',
    'If array[mid] is smaller than target, set low = mid + 1.',
    'If array[mid] is greater than target, set high = mid - 1.',
    'Continue while low <= high.',
    'If low > high, the target is absent.',
    'Array indexing starts at zero.',
  ],
};

export const REFERENCE_TRACE = {
  iterations: [
    {
      iteration: 1,
      low: 0,
      high: 8,
      mid: 4,
      value: 23,
      comparison: '31 is greater than 23',
      action: 'Update low = 5',
    },
    {
      iteration: 2,
      low: 5,
      high: 8,
      mid: 6,
      value: 38,
      comparison: '31 is smaller than 38',
      action: 'Update high = 5',
    },
    {
      iteration: 3,
      low: 5,
      high: 5,
      mid: 5,
      value: 31,
      comparison: '31 equals 31',
      action: 'Target found',
    },
  ],
  final: {
    target: 31,
    index: 5,
    middleElementsInspected: 3,
    midSequence: [4, 6, 5],
  },
  formattedSolution: [
    'Iteration 1: low = 0, high = 8 → mid = floor((0 + 8) / 2) = 4 → array[4] = 23. Since 31 > 23, update low = 5.',
    'Iteration 2: low = 5, high = 8 → mid = floor((5 + 8) / 2) = 6 → array[6] = 38. Since 31 < 38, update high = 5.',
    'Iteration 3: low = 5, high = 5 → mid = floor((5 + 5) / 2) = 5 → array[5] = 31. Target found!',
    'Final Result: Target = 31, Index = 5, Middle elements inspected = 3 (mid sequence: 4, 6, 5).',
  ].join('\n'),
};

export const LEARNING_CHECKPOINTS = [
  {
    id: 'sorted_input',
    label: 'Understanding why input must be sorted',
    description: 'Explains or applies the prerequisite that elements must be ordered for midpoint comparisons to work.',
  },
  {
    id: 'middle_index',
    label: 'Calculating the middle index',
    description: 'Uses zero-based indexing and floor((low + high) / 2) to find mid (4, 6, 5).',
  },
  {
    id: 'half_discarded',
    label: 'Understanding why half the search range is discarded',
    description: 'Recognizes that comparing array[mid] to target eliminates the impossible half each step.',
  },
  {
    id: 'boundary_updates',
    label: 'Understanding low and high updates',
    description: 'Updates low = mid + 1 when target > array[mid] and high = mid - 1 when target < array[mid].',
  },
  {
    id: 'termination_condition',
    label: 'Understanding the termination condition',
    description: 'Knows the search stops when array[mid] == target (found) or when low > high (absent).',
  },
];

export const CHECKPOINT_STATUSES = [
  'Not yet demonstrated',
  'Developing',
  'Demonstrated',
];

export const UNDERSTANDING_LABELS = {
  DEMONSTRATED: 'Demonstrated Understanding',
  DEVELOPING: 'Developing',
  GETTING_STARTED: 'Getting Started',
};

export const DEFAULT_NEXT_STEP_NO_GAP =
  'Trace a Binary Search on the same sorted array [3, 8, 12, 17, 23, 31, 38, 42, 56] for an absent target such as 25, tracking how low eventually becomes greater than high.';
