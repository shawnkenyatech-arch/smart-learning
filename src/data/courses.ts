import { Course, Badge } from "../types";

// Achievement badges - these are now fetched from the Django backend
// This file serves as a fallback for development
export const ACHIEVEMENT_BADGES: Badge[] = [
  {
    id: "first_step",
    title: "First Contact",
    description: "Completed your very first video lecture lesson.",
    icon: "Milestone",
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: "quiz_master",
    title: "Perfect Score",
    description: "Scored 100% on any interactive quiz.",
    icon: "Award",
    color: "from-amber-400 to-orange-500",
  },
  {
    id: "active_student",
    title: "Studious Scholar",
    description: "Spent over 5 cumulative minutes actively studying videos.",
    icon: "Clock",
    color: "from-emerald-400 to-teal-600",
  },
  {
    id: "ai_learner",
    title: "Inquisitive Mind",
    description: "Asked the AI Teacher 3 or more questions during Live Q&A.",
    icon: "Cpu",
    color: "from-purple-500 to-pink-600",
  },
  {
    id: "course_grad_web",
    title: "TypeScript Engineer",
    description: "Completed all modules in the Modern Web Architecture course.",
    icon: "Code",
    color: "from-cyan-400 to-blue-600",
  },
  {
    id: "course_grad_astro",
    title: "Cosmos Pioneer",
    description: "Completed all modules in the Astrophysics course.",
    icon: "Orbit",
    color: "from-violet-500 to-fuchsia-600",
  },
  {
    id: "course_grad_ml",
    title: "Neural Architect",
    description: "Completed all modules in Neural Networks and Machine Learning.",
    icon: "BrainCircuit",
    color: "from-rose-500 to-red-600",
  },
];

// Demo courses for development - In production, these are fetched from Django API
// TODO: Remove these courses and fetch all courses from the backend API
export const COURSES_DATA: Course[] = [
  {
    id: "web-dev-101",
    title: "Modern Full-Stack Web Architecture",
    category: "Software Engineering",
    difficulty: "Intermediate",
    instructor: "Dr. Evelyn Vance",
    thumbnail: "from-blue-600 to-indigo-900",
    description: "Dive deep into modern full-stack web applications. Learn client-server design, state synchronization, reactive variables, and how TypeScript ensures system robustness.",
    totalDuration: "12 mins",
    lessons: [
      {
        id: "web-dev-l1",
        title: "1. Client-Server Architecture & API Routing",
        description: "Analyze the foundational flow of HTTP requests, JSON serialization, and how APIs act as gateways to durable backends.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        duration: 15, // standard short MP4 is ~15s, perfect for demoing timestamped quizzes
        timestampQuizzes: [
          {
            id: "web-dev-l1-q1",
            timestamp: 5,
            question: "What is the primary role of an API in Client-Server architecture?",
            options: [
              "To permanently store binary media on the hard drive",
              "To act as a secure communication bridge between client and server",
              "To re-render the Virtual DOM in React components",
              "To act as a physical fiber-optic connection"
            ],
            correctIndex: 1,
            explanation: "An API (Application Programming Interface) acts as a gateway or contract that allows frontend clients to request and exchange data securely with server backends."
          },
          {
            id: "web-dev-l1-q2",
            timestamp: 12,
            question: "Which HTTP method is most appropriate for submitting new structured form data to a database?",
            options: [
              "GET (Retrieves list items without state changes)",
              "POST (Submits a payload to create/process resources)",
              "DELETE (Permanently drops database collections)",
              "PATCH (Quick server status ping checking)"
            ],
            correctIndex: 1,
            explanation: "POST is standard for creating new entities or sending payload data to be processed by server controllers."
          }
        ]
      },
      {
        id: "web-dev-l2",
        title: "2. State Management & Component Lifecycle",
        description: "Unlock the secrets of reactive states. Learn why local variables fail to trigger re-renders and how state managers control component rendering tree cycles.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "web-dev-l2-q1",
            timestamp: 6,
            question: "What occurs immediately in React when a state setter function (e.g., setScore) is triggered?",
            options: [
              "The browser immediately downloads a fresh HTML document",
              "React schedules a re-render of the component and its children",
              "The TypeScript compiler runs static type checks again",
              "A hard refresh is issued to clear global storage keys"
            ],
            correctIndex: 1,
            explanation: "React schedules a re-render so that the component can compute the new UI representation corresponding to the updated state value."
          }
        ]
      },
      {
        id: "web-dev-l3",
        title: "3. TypeScript Type Safety & Structural Typing",
        description: "Demystify type safety. Explore compile-time static validation, named types, interfaces, and how TypeScript prevents standard runtime failures.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "web-dev-l3-q1",
            timestamp: 5,
            question: "Why does TypeScript improve code quality over standard JavaScript?",
            options: [
              "It compiles to a faster binary language that runs closer to CPU metals",
              "It identifies type conflicts and errors during development before runtime execution",
              "It automatically queries databases without writing queries",
              "It removes the need for web browsers to load stylesheets"
            ],
            correctIndex: 1,
            explanation: "TypeScript performs static analysis, checking your program's types and structure at design-time to catch potential runtime crashes early."
          }
        ]
      }
    ]
  },
  {
    id: "astrophysics-201",
    title: "Exploring the Cosmos: Astrophysics 101",
    category: "Science",
    difficulty: "Beginner",
    instructor: "Prof. Alistair Thorne",
    thumbnail: "from-purple-900 to-black",
    description: "Learn how solar systems are born, the thermonuclear secrets of main-sequence stellar bodies, and why dark matter holds galaxies together despite remaining invisible.",
    totalDuration: "8 mins",
    lessons: [
      {
        id: "astro-l1",
        title: "1. Mechanics of Stellar Fusion",
        description: "An intensive dive into stellar interiors. Discover how gravity and heat compress atomic nuclei, unleashing vast photons.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "astro-l1-q1",
            timestamp: 5,
            question: "Which light element serves as the primary fuel for stellar fusion in main-sequence stars?",
            options: [
              "Helium (Becomes carbon under ultra high pressures)",
              "Hydrogen (Fuses into helium via proton-proton chains)",
              "Iron (Halts fusion immediately, cooling stellar cores)",
              "Silicon (Fuses only during final supernova collapse stages)"
            ],
            correctIndex: 1,
            explanation: "Main-sequence stars generate energy primarily by fusing hydrogen nuclei into helium in their super-dense cores."
          }
        ]
      },
      {
        id: "astro-l2",
        title: "2. The Enigma of Dark Matter",
        description: "Observe the unseen. Explore galactic rotational velocities and gravitational lensing that point to massive, invisible cosmic halos.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "astro-l2-q1",
            timestamp: 6,
            question: "How do astrophysicists confidently infer the presence of Dark Matter in galaxies?",
            options: [
              "By picking up clear audio static on radio telescopes",
              "By observing galactic rotation curves that stay flat at great distances",
              "By capturing bright, high-intensity UV flashes in nebula clouds",
              "By measuring magnetic pulse variations on planetary fields"
            ],
            correctIndex: 1,
            explanation: "Galaxy rotational curves do not drop off at the edges as expected based on visible matter. This suggests a massive, unseen dark matter halo exerts immense gravity."
          }
        ]
      }
    ]
  },
  {
    id: "machine-learning-301",
    title: "Neural Networks & Foundations of ML",
    category: "Artificial Intelligence",
    difficulty: "Advanced",
    instructor: "Dr. Sarah Lin",
    thumbnail: "from-emerald-900 to-indigo-950",
    description: "Grasp the mathematical equations powering the modern AI revolution. Build deep intuition on weights, biases, backpropagation gradients, and activation functions.",
    totalDuration: "10 mins",
    lessons: [
      {
        id: "ml-l1",
        title: "1. The Mathematical Perceptron",
        description: "The brick of deep learning. Examine feed-forward computations, input summation products, and activation-function thresholds.",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
        duration: 15,
        timestampQuizzes: [
          {
            id: "ml-l1-q1",
            timestamp: 5,
            question: "What is the primary function of an activation function (like ReLU or Sigmoid) in an artificial neuron?",
            options: [
              "To store training records onto permanent solid-state storage",
              "To introduce non-linearity, allowing the network to learn complex non-linear boundaries",
              "To reduce the number of weights to speed up floating-point execution",
              "To automatically reset all input metrics to zero between steps"
            ],
            correctIndex: 1,
            explanation: "Without non-linear activation functions, stacking multiple neural layers would compress into a single linear operation, making it impossible to model non-linear relations."
          }
        ]
      }
    ]
  }
];
