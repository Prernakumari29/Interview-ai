
const pdfParse = require("pdf-parse");
const generateInterviewReport = require("../services/ai.service");
const interviewReportModel = require("../models/interviewReport.model");

const generateInterviewReportController = async (req, res) => {
    let parser;

    try {
        const resumeFile = req.file;

        // Check uploaded file
        if (!resumeFile) {
            return res.status(400).json({
                message: "Please upload a resume PDF."
            });
        }

        // Check file buffer (Multer memoryStorage)
        if (!resumeFile.buffer) {
            return res.status(400).json({
                message: "Resume file buffer not found."
            });
        }

        // Extract text from PDF (pdf-parse v2)
        parser = new pdfParse.PDFParse({
            data: new Uint8Array(resumeFile.buffer)
        });

        const resumeContent = await parser.getText();
        const resumeText = resumeContent.text;

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({
                message: "Could not extract text from the PDF."
            });
        }

        const { selfDescription, jobDescription } = req.body;

        // Generate report using AI
        const interviewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription,
            jobDescription
        });

        // Save report in MongoDB
        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription,
            jobDescription,
            ...interviewReportByAi
        });

        return res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        });

    } catch (error) {
        console.error("Interview controller error:", error);

        return res.status(500).json({
            message: "Interview report generation failed.",
            error: error.message
        });

    } finally {
        if (parser) {
            await parser.destroy().catch((error) => {
                console.error("PDF parser cleanup error:", error.message);
            });
        }
    }
};

module.exports = {
    generateInterviewReportController
};
