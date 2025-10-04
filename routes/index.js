const express = require("express");
const router = express.Router();

const {
  getTeachers,
  createTeacher,
} = require("../controllers/teacherController");

const {
  getTeacherPositions,
  createTeacherPosition,
} = require("../controllers/teacherPositionController");

// Teacher routes
router.get("/teachers", getTeachers);
router.post("/teachers", createTeacher);

// Teacher Position routes
router.get("/teacher-positions", getTeacherPositions);
router.post("/teacher-positions", createTeacherPosition);

module.exports = router;
