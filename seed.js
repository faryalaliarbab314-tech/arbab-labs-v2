// Run with: node seed.js
// Inserts one course per card shown on your homepage, so every link on
// index.ejs (/courses/fullstack, /courses/dsa, etc.) resolves to a real
// course instead of 404ing. Uses a public sample video as a placeholder
// for every lecture — swap videoUrl values for your real uploads later.

const mongoose = require("mongoose");
const Course = require("./models/courses");

const SAMPLE_VIDEO = "https://www.w3schools.com/html/mov_bbb.mp4";

function lecture(title, duration, description, isFree = false) {
  return { title, videoUrl: SAMPLE_VIDEO, duration, description, isFree };
}

const courses = [
  {
    title: "Full-Stack Web Development",
    slug: "fullstack",
    category: "Engineering",
    description:
      "Build and ship a production web app with a React frontend and a Node backend — the exact stack powering this site.",
    level: "Beginner",
    duration: "10 weeks",
    totalStudents: 128,
    rating: 4.8,
    price: 49,
    whatYouWillLearn: [
      "Build REST routes with Express",
      "Model data with Mongoose & MongoDB",
      "Add authentication with Passport.js",
      "Render dynamic pages with EJS",
      "Deploy a full-stack app to production",
    ],
    requirements: ["Basic HTML & CSS", "A computer with Node.js installed"],
    sections: [
      {
        title: "Getting Started",
        lectures: [
          lecture("Course Introduction", "4:12", "What we're building.", true),
          lecture("Setting Up Your Environment", "8:45", "Installing Node and scaffolding.", true),
        ],
      },
      {
        title: "Building the Backend",
        lectures: [
          lecture("Express Routing Basics", "12:30", "GET/POST routes and route params."),
          lecture("Connecting MongoDB with Mongoose", "15:02", "Schemas, models, and querying data."),
          lecture("Authentication with Passport.js", "18:20", "Sessions, local strategy, and protecting routes."),
        ],
      },
      {
        title: "Shipping It",
        lectures: [lecture("Deploying Your App", "10:15", "Taking your app from localhost to production.")],
      },
    ],
  },
  {
    title: "Data Structures & Algorithms",
    slug: "dsa",
    category: "Engineering",
    description:
      "The sixteen algorithms and data structures that show up in every technical interview.",
    level: "Intermediate",
    duration: "6 weeks",
    totalStudents: 302,
    rating: 4.7,
    price: 39,
    whatYouWillLearn: [
      "Analyze time and space complexity",
      "Implement core data structures from scratch",
      "Recognize and apply common patterns",
      "Solve interview-style problems confidently",
    ],
    requirements: ["Comfortable writing basic functions in any language"],
    sections: [
      {
        title: "Foundations",
        lectures: [
          lecture("Big-O Notation", "9:40", "How to reason about time and space complexity.", true),
          lecture("Arrays & Strings", "14:10", "The building blocks of most interview questions."),
        ],
      },
      {
        title: "Core Structures",
        lectures: [
          lecture("Linked Lists", "13:05", "Singly and doubly linked lists."),
          lecture("Trees & Graphs", "20:30", "Traversals, BSTs, and graph search."),
        ],
      },
    ],
  },
  {
    title: "Applied Machine Learning",
    slug: "machine-learning",
    category: "Data",
    description: "Train, evaluate, and deploy models using scikit-learn and PyTorch.",
    level: "Intermediate",
    duration: "8 weeks",
    totalStudents: 211,
    rating: 4.9,
    price: 59,
    whatYouWillLearn: [
      "Clean and prepare real-world datasets",
      "Train and evaluate classic ML models",
      "Build a neural network with PyTorch",
      "Deploy a model behind an API",
    ],
    requirements: ["Basic Python", "High school-level statistics"],
    sections: [
      {
        title: "Fundamentals",
        lectures: [
          lecture("What Machine Learning Actually Is", "7:50", "Framing the problem.", true),
          lecture("Data Cleaning & Features", "16:20", "Getting a dataset model-ready."),
        ],
      },
      {
        title: "Modeling",
        lectures: [
          lecture("Classic Models with scikit-learn", "19:00", "Regression, trees, and evaluation."),
          lecture("Neural Networks with PyTorch", "22:15", "Building and training your first network."),
        ],
      },
    ],
  },
  {
    title: "SQL & Data Analysis",
    slug: "sql-data-analysis",
    category: "Data",
    description: "Query, join, and analyze real datasets using SQL and Pandas.",
    level: "Beginner",
    duration: "4 weeks",
    totalStudents: 415,
    rating: 4.6,
    price: 0,
    whatYouWillLearn: [
      "Write SELECT, JOIN, and GROUP BY queries",
      "Analyze data with Pandas",
      "Build simple charts from query results",
    ],
    requirements: ["No prior experience needed"],
    sections: [
      {
        title: "SQL Basics",
        lectures: [
          lecture("SELECT & WHERE", "6:30", "Filtering rows.", true),
          lecture("JOINs Explained", "11:45", "Combining tables."),
        ],
      },
      {
        title: "Analysis with Pandas",
        lectures: [lecture("From SQL to DataFrames", "13:10", "Bringing query results into Pandas.")],
      },
    ],
  },
  {
    title: "Cloud Infrastructure with AWS",
    slug: "aws-cloud",
    category: "Cloud",
    description: "Provision infrastructure, set up CI/CD, and deploy containers on AWS.",
    level: "Intermediate",
    duration: "6 weeks",
    totalStudents: 176,
    rating: 4.7,
    price: 55,
    whatYouWillLearn: [
      "Provision infrastructure with the AWS console and CLI",
      "Set up a CI/CD pipeline",
      "Deploy containers with ECS",
    ],
    requirements: ["Basic command line comfort"],
    sections: [
      {
        title: "AWS Fundamentals",
        lectures: [
          lecture("IAM & Core Services", "10:00", "The services you'll use in every project.", true),
          lecture("Provisioning with the CLI", "14:30", "Scripting your infrastructure."),
        ],
      },
      {
        title: "Shipping Containers",
        lectures: [lecture("CI/CD to ECS", "17:45", "From git push to running container.")],
      },
    ],
  },
  {
    title: "Product Design Fundamentals",
    slug: "product-design",
    category: "Design",
    description: "Wireframe, prototype, and test interfaces using Figma.",
    level: "Beginner",
    duration: "5 weeks",
    totalStudents: 264,
    rating: 4.8,
    price: 35,
    whatYouWillLearn: [
      "Wireframe a product from scratch",
      "Build interactive Figma prototypes",
      "Run a basic usability test",
    ],
    requirements: ["A free Figma account"],
    sections: [
      {
        title: "Design Basics",
        lectures: [
          lecture("Wireframing", "8:20", "Low-fidelity layout first.", true),
          lecture("Typography & Color", "12:00", "Building a visual system."),
        ],
      },
      {
        title: "Prototyping",
        lectures: [lecture("Interactive Prototypes in Figma", "15:40", "Making it feel real.")],
      },
    ],
  },
];

async function seed() {
  await mongoose.connect("mongodb://127.0.0.1:27017/test");

  for (const c of courses) {
    await Course.deleteOne({ slug: c.slug });
    await Course.create({
      instructor: "Arbab Labs",
      language: "English",
      certificate: true,
      thumbnail: { url: "", filename: "" },
      ...c,
    });
    console.log("Seeded:", "/courses/" + c.slug);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
