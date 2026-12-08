const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../middleware/file.middleware");
const { generateInterviewReportController } = require("../controllers/interview.controller");

const interviewRouter = express.Router();

/**
 * @route post/api/interview
 * @description generate new interview report on the basis of user self description, resume pdf and job description.
 * @access private
 */
interviewRouter.post("/",authMiddleware , upload.single("resume") , generateInterviewReportController )

module.exports = interviewRouter