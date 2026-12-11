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

// MongoDB Connection
main()
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/test");
}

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
    secret: "mysecretkey",

    resave: false,

    saveUninitialized: false,
  }),
);

// Passport Setup
app.use(passport.initialize());

app.use(passport.session());

// Make the logged-in user available to every view without passing it
// manually each time (so partials/navbar.ejs can just check `user`)
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  next();
});

// ---------------------------------------------------------------------------
// Small helper: require the user to be logged in before continuing
// ---------------------------------------------------------------------------
function requireLogin(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login?next=" + encodeURIComponent(req.originalUrl));
}

// Small helper: total lecture count for a course document
function countLectures(course) {
  return (course.sections || []).reduce(
    (sum, section) => sum + section.lectures.length,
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

    // Automatically login user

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
// NOTE: if a ?next= param was carried through, send the user back there
// after a successful login instead of always going home.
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
    if (err) {
      return next(err);
    }

    req.session.destroy(function (err) {
      if (err) {
        return next(err);
      }

      res.clearCookie("connect.sid");

      res.redirect("/");
    });
  });
});

app.get("/helpcenter", (req, res) => {
  res.render("help.ejs");
});

app.get("/contact", (req, res) => {
  res.render("contact.ejs");
});

app.get("/privacy", (req, res) => {
  res.render("privacy.ejs");
});

app.get("/terms", (req, res) => {
  res.render("terms.ejs");
});

app.get("/about", (req, res) => {
  res.render("about.ejs");
});

app.get("/blog", (req, res) => {
  res.render("blog.ejs");
});

app.get("/careers", (req, res) => {
  res.render("career.ejs");
});

// ---------------------------------------------------------------------------
// COURSES — listing
// ---------------------------------------------------------------------------
app.get("/courses", async (req, res) => {
  const courses = await Course.find({});
  res.render("courses.ejs", { courses });
});

// ---------------------------------------------------------------------------
// COURSE DETAILS — click a course card to land here, shows Enroll button
// ---------------------------------------------------------------------------
app.get("/courses/:slug", async (req, res) => {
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
});

// Enroll click -> sends the user to the payment page for this course
app.post("/courses/:slug/enroll", requireLogin, async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug });
  if (!course) return res.status(404).send("Course not found");
  res.redirect("/payment/" + course.slug);
});

// ---------------------------------------------------------------------------
// PAYMENT — dummy checkout page (no real gateway wired up yet)
// ---------------------------------------------------------------------------
app.get("/payment/:slug", requireLogin, async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug });
  if (!course) return res.status(404).send("Course not found");
  res.render("payment.ejs", { course });
});

// Submitting the payment form "completes" the purchase and unlocks the course
app.post("/payment/:slug", requireLogin, async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug });
  if (!course) return res.status(404).send("Course not found");

  const alreadyEnrolled = req.user.enrolledCourses.some(
    (e) => e.course && e.course.toString() === course._id.toString(),
  );

  if (!alreadyEnrolled) {
    // TODO: swap this block for a real payment gateway (Stripe, etc.)
    // once you're ready — right now any submitted card just "succeeds".
    await User.findByIdAndUpdate(req.user._id, {
      $push: { enrolledCourses: { course: course._id } },
    });

    course.totalStudents = (course.totalStudents || 0) + 1;
    await course.save();
  }

  res.redirect("/learn/" + course.slug);
});

// ---------------------------------------------------------------------------
// LEARN — the actual course player, only reachable once enrolled
// ---------------------------------------------------------------------------
app.get("/learn/:slug", requireLogin, async (req, res) => {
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
});

// SERVER START
app.listen(8000, () => {
  console.log("Server running on port 8000");
});
