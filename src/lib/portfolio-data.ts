export const projects = [
  {
    id: "01",
    name: "Autonomous Rover",
    category: "ROBOTICS",
    description: "A concept exploration of navigation, sensing, and real-world autonomy.",
    detail:
      "Autonomous navigation rover equipped with LiDAR, stereoscopic vision, and custom motor controllers. Features real-time obstacle avoidance, path planning using A* search, and telemetry streamed via ROS2.",
    technologies: ["Arduino", "C++", "Sensors", "ROS2", "Python"],
    icon: "bot",
  },
  {
    id: "02",
    name: "Smart Home Control",
    category: "IOT / AUTOMATION",
    description: "Connected devices and thoughtful control in one simple experience.",
    detail:
      "Distributed IoT environment orchestrating home sensors, relays, and power monitors. Low-latency communication over MQTT and encrypted WebSockets with companion mobile control app.",
    technologies: ["ESP-IDF", "Firebase", "Flutter", "MQTT"],
    icon: "home",
  },
  {
    id: "03",
    name: "Motion Lab",
    category: "MOBILE APPLICATION",
    description: "An intuitive mobile interface for monitoring and controlling motion.",
    detail:
      "Cross-platform Flutter application integrating with IMU sensors, BLE peripherals, and robotic arm kinematics. Displays 3D attitude representations with sub-20ms latency.",
    technologies: ["Flutter", "Dart", "BLE", "UI/UX"],
    icon: "phone",
  },
  {
    id: "04",
    name: "Vision Assist",
    category: "COMPUTER VISION",
    description: "An experimental vision workflow that turns images into useful signals.",
    detail:
      "Edge-computing visual pipeline performing object classification, bounding box tracking, and spatial depth estimation for pick-and-place robotic applications.",
    technologies: ["Python", "OpenCV", "TensorFlow", "Automation"],
    icon: "eye",
  },
  {
    id: "05",
    name: "Flow Dashboard",
    category: "WEB DEVELOPMENT",
    description: "A clear workspace for seeing data, tracking activity, and taking action.",
    detail:
      "Full-stack telemetry and industrial control interface with real-time chart feeds, device health heartbeat monitors, and automated alerts.",
    technologies: ["React", "TypeScript", "Tailwind", "WebSockets"],
    icon: "chart",
  },
  {
    id: "06",
    name: "Embedded Toolkit",
    category: "HARDWARE",
    description: "A compact set of tools for prototyping dependable embedded systems.",
    detail:
      "Custom carrier PCB, driver library, and debug harness for ESP32 and STM32 architectures. Simplifies rapid sensor interfacing and motor driver bench validation.",
    technologies: ["STM32", "Altium", "ESP-IDF", "C++"],
    icon: "cpu",
  },
];

export const achievements = [
  {
    id: "01",
    title: "National Robotics Championship",
    position: "Champion / 1st Place",
    participants: "85+ University Teams",
    description: "Led autonomous rover design and obstacle navigation algorithm.",
    detail:
      "National Robotics Championship held among top engineering universities. Led the autonomous maze solver and all-terrain rover category, finishing first with full autonomous run completion.",
  },
  {
    id: "02",
    title: "Innovation & Tech Expo Showcase",
    position: "Best Hardware Innovation",
    participants: "120+ Exhibitors",
    description: "Showcased smart automation and assistive robotics hardware.",
    detail:
      "Awarded Best Hardware Innovation for IoT sensor integration and robotics arm assist system. Recognized by industry panel and faculty judges for low-cost manufacturability.",
  },
  {
    id: "03",
    title: "Autonomous Systems Hackathon",
    position: "Runner Up / 2nd Place",
    participants: "45 Finalist Teams",
    description: "48-hour challenge building vision-guided robotic sorter.",
    detail:
      "Developed a vision-guided robotic sorting arm using OpenCV and embedded microcontrollers within 48 hours, securing runner-up place among national finalist teams.",
  },
];

export const skillGroups = [
  {
    title: "Programming",
    icon: "code",
    skills: [
      { name: "C++", level: 82 },
      { name: "Dart", level: 85 },
      { name: "Java", level: 72 },
      { name: "Python", level: 78 },
      { name: "C#", level: 68 },
    ],
  },
  {
    title: "Frontend",
    icon: "layout",
    skills: [
      { name: "Dart", level: 85 },
      { name: "HTML", level: 80 },
      { name: "CSS", level: 78 },
    ],
  },
  {
    title: "Database",
    icon: "database",
    skills: [
      { name: "Firebase", level: 80 },
      { name: "Supabase", level: 72 },
      { name: "SQL", level: 75 },
    ],
  },
  {
    title: "Tools & Platforms",
    icon: "wrench",
    skills: [
      { name: "Docker", level: 70 },
      { name: "ESP-IDF", level: 78 },
      { name: "Arduino IDE", level: 86 },
      { name: "Android Studio", level: 82 },
    ],
  },
];

export const services = [
  {
    number: "01",
    title: "Project Development",
    description: "From an early idea to a working, thoughtful solution.",
    icon: "layers",
  },
  {
    number: "02",
    title: "Mobile Apps",
    description: "Useful, polished mobile experiences built with Flutter.",
    icon: "phone",
  },
  {
    number: "03",
    title: "UI/UX Design",
    description: "Interfaces that feel clear, considered, and easy to use.",
    icon: "layout",
  },
  {
    number: "04",
    title: "AI Automation",
    description: "Smarter workflows that reduce repetition and unlock time.",
    icon: "sparkles",
  },
  {
    number: "05",
    title: "API Development",
    description: "Reliable connections between products, data, and services.",
    icon: "braces",
  },
  {
    number: "06",
    title: "Freelancing",
    description: "Hands-on collaboration for interesting technical challenges.",
    icon: "handshake",
  },
];

export const certifications = [
  { title: "Certificate title", organization: "Issuing organization", year: "Year" },
  { title: "Certificate title", organization: "Issuing organization", year: "Year" },
  { title: "Certificate title", organization: "Issuing organization", year: "Year" },
];

export const testimonials = [
  {
    quote: "A testimonial about the collaboration and the work will appear here.",
    name: "Client name",
    role: "Role / organization",
  },
  {
    quote: "A testimonial about the process and the results will appear here.",
    name: "Collaborator name",
    role: "Role / organization",
  },
  {
    quote: "A testimonial about the experience of working together will appear here.",
    name: "Teammate name",
    role: "Role / organization",
  },
];

export const defaultProfile = {
  name: "Md. Rezaul Karim Siam",
  overline: "HELLO, I'M",
  roles: ["Robotics Enthusiast", "Flutter Developer", "Hardware & Software Automation"],
  tagline: "Building ideas into reality.",
  aboutLead: "I’m drawn to the space where hardware, software, and imagination meet.",
  aboutParagraph1:
    "This is a space for my story. Add a short introduction about who you are, your background, and the experiences that shaped your journey.",
  aboutParagraph2:
    "Share your career objective, the work you’ve done so far, and the kind of challenges you hope to take on next. From robotics and mobile applications to connected systems, this is where your passion and interests come together.",
  aboutTags: ["Robotics", "Flutter", "Automation"],
  availability: "AVAILABLE FOR COLLABORATIONS",
  heroImageUrl: "",
  avatarUrl: "",
  resumeUrl: "/resume-placeholder.pdf",
  contactEmail: "Email address to be added",
  contactLocation: "Location to be added",
  socialLinks: {
    github: "",
    linkedin: "",
    instagram: "",
    twitter: "",
    youtube: "",
    portfolio: "",
  },
};
