const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../middleware/file.middleware");
const { generateInterviewReportController, getInterviewReportByIdController, getAllInterviewReportsController } = require("../controllers/interview.controller");

const interviewRouter = express.Router();

/**
 * @route post/api/interview
 * @description generate new interview report on the basis of user self description, resume pdf and job description.
 * @access private
 */
interviewRouter.post("/",authMiddleware , upload.single("resume") , generateInterviewReportController )

/**
 * @route get/api/interview/report/:interviewID
 * @description get interview report on the basis of interviewID.
 * @access private
 */
interviewRouter.get("/report/:interviewId" , authMiddleware , getInterviewReportByIdController)

/**
 * @route Get/api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */
interviewRouter.get("/",authMiddleware , getAllInterviewReportsController )


module.exports = interviewRouter