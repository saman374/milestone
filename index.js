const express = require("express");
const mongoose = require("mongoose");

const Assignment = require("./models/Assignment");
const Submission = require("./models/Submission");

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

mongoose.connect("mongodb://127.0.0.1:27017/assignmentDB")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));


app.get("/", (req, res) => {
  res.send("API Working");
});

app.post("/assignments", async (req, res) => {
  const assignment = new Assignment(req.body);
  await assignment.save();
  res.json(assignment);
});


app.get("/assignments", async (req, res) => {
  const data = await Assignment.find();
  res.json(data);
});


app.get("/assignments/:id", async (req, res) => {
  const data = await Assignment.findById(req.params.id);
  res.json(data);
});


app.put("/assignments/:id", async (req, res) => {
  const data = await Assignment.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(data);
});


app.delete("/assignments/:id", async (req, res) => {
  await Assignment.findByIdAndDelete(req.params.id);
  res.send("Deleted");
});

app.post("/assignments/:id/submissions", async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);

  if (!assignment) {
    return res.status(404).send("Assignment not found");
  }

  if (new Date() > assignment.dueDate) {
    assignment.status = "closed";
    await assignment.save();
    return res.status(400).send("Deadline passed");
  }

  if (assignment.status !== "active") {
    return res.status(400).send("Assignment closed");
  }

  const submission = new Submission({
    assignmentId: req.params.id,
    studentName: req.body.studentName,
    content: req.body.content
  });

  await submission.save();
  res.json(submission);
});

app.get("/assignments/:id/submissions", async (req, res) => {
  const data = await Submission.find({
    assignmentId: req.params.id
  });
  res.json(data);
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});