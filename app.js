const express = require("express");
const app = express();

const path = require("path");
const mongoose = require("mongoose");

const Course = require("./models/courses");

const session = require("express-session");
const passport = require("passport");

const bcrypt = require("bcrypt");

const User = require("./models/User");

require("./config/passport");

// MongoDB Atlas Connection
async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is missing");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  console.log("MongoDB Atlas connected successfully");
}

main().catch((err) => {
  console.error("MongoDB connection failed:", err);
});

// View Engine
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Static Files
app.use(express.static(path.join(__dirname, "public")));

// Body Parser
app.use(
  express.urlencoded({
    extended: true,
  }),
);

// Session Setup
app.use(
  session({
    secret: process.env.SESSION_SECRET || "mysecretkey",
    resave: false,
    saveUninitialized: false,
  }),
);

// Passport Setup
app.use(passport.initialize());
app.use(passport.session());

// Make logged-in user available to every view
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  next();
});

// Require login
function requireLogin(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login?next=" + encodeURIComponent(req.originalUrl));
}

// Total lecture count
function countLectures(course) {
  return (course.sections || []).reduce(
    (sum, section) => sum + (section.lectures || []).length,
    0,
  );
}

// HOME PAGE
app.get("/", (req, res) => {
  res.render("index", {
    user: req.user || null,
  });
});

// SIGNUP PAGE
app.get("/signup", (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect("/");
  }

  res.render("signup");
});

// SIGNUP POST
app.post("/signup", async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.send("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    req.login(user, (err) => {
      if (err) return next(err);
      res.redirect("/");
    });
  } catch (err) {
    next(err);
  }
});

// LOGIN PAGE
app.get("/login", (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect("/");
  }

  res.render("login");
});

// LOGIN POST
app.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.redirect("/login");

    req.login(user, (err) => {
      if (err) return next(err);

      const next_ = req.body.next || req.query.next || "/";
      res.redirect(next_);
    });
  })(req, res, next);
});

// LOGOUT
app.get("/logout", (req, res, next) => {
  req.logout(function (err) {
    if (err) return next(err);

    req.session.destroy(function (err) {
      if (err) return next(err);

      res.clearCookie("connect.sid");
      res.redirect("/");
    });
  });
});

// STATIC PAGES
app.get("/helpcenter", (req, res) => res.render("help.ejs"));
app.get("/contact", (req, res) => res.render("contact.ejs"));
app.get("/privacy", (req, res) => res.render("privacy.ejs"));
app.get("/terms", (req, res) => res.render("terms.ejs"));
app.get("/about", (req, res) => res.render("about.ejs"));
app.get("/blog", (req, res) => res.render("blog.ejs"));
app.get("/careers", (req, res) => res.render("career.ejs"));

// COURSES — LISTING
app.get("/courses", async (req, res, next) => {
  try {
    await mongoose.connection.asPromise();

    const courses = await Course.find({});
    res.render("courses.ejs", { courses });
  } catch (err) {
    next(err);
  }
});

// COURSE DETAILS
app.get("/courses/:slug", async (req, res, next) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug });
    if (!course) return res.status(404).send("Course not found");

    let isEnrolled = false;

    if (req.user) {
      isEnrolled = req.user.enrolledCourses.some(
        (e) => e.course && e.course.toString() === course._id.toString(),
      );
    }

    res.render("course-details.ejs", {
      course,
      isEnrolled,
      totalLectures: countLectures(course),
    });
  } catch (err) {
    next(err);
  }
});

// ENROLL
app.post("/courses/:slug/enroll", requireLogin, async (req, res, next) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug });
    if (!course) return res.status(404).send("Course not found");

    res.redirect("/payment/" + course.slug);
  } catch (err) {
    next(err);
  }
});

// PAYMENT PAGE
app.get("/payment/:slug", requireLogin, async (req, res, next) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug });
    if (!course) return res.status(404).send("Course not found");

    res.render("payment.ejs", { course });
  } catch (err) {
    next(err);
  }
});

// PAYMENT SUBMISSION
app.post("/payment/:slug", requireLogin, async (req, res, next) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug });
    if (!course) return res.status(404).send("Course not found");

    const alreadyEnrolled = req.user.enrolledCourses.some(
      (e) => e.course && e.course.toString() === course._id.toString(),
    );

    if (!alreadyEnrolled) {
      await User.findByIdAndUpdate(req.user._id, {
        $push: { enrolledCourses: { course: course._id } },
      });

      course.totalStudents = (course.totalStudents || 0) + 1;
      await course.save();
    }

    res.redirect("/learn/" + course.slug);
  } catch (err) {
    next(err);
  }
});

// LEARN PAGE
app.get("/learn/:slug", requireLogin, async (req, res, next) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug });
    if (!course) return res.status(404).send("Course not found");

    const isEnrolled = req.user.enrolledCourses.some(
      (e) => e.course && e.course.toString() === course._id.toString(),
    );

    if (!isEnrolled) {
      return res.redirect("/courses/" + course.slug);
    }

    res.render("learn.ejs", {
      course,
      totalLectures: countLectures(course),
    });
  } catch (err) {
    next(err);
  }
});

// ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Something went wrong. Please try again later.");
});

// Export Express app for Vercel
module.exports = app;

// Local development server
if (require.main === module) {
  const PORT = process.env.PORT || 8000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
