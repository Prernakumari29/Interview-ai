
const pdfParse = require("pdf-parse");
const {generateInterviewReport , generateResumePdf} = require("../services/ai.service");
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

        const titleMatch = jobDescription.match(/Job Title\s*:\s*(.+)/i);

const jobTitle = titleMatch?.[1]?.trim();

if (!jobTitle) {
    return res.status(400).json({
        message: "Job title is missing in job description."
    });
}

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

    ...interviewReportByAi,

    title: jobTitle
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


// --------------------------------------------------------------------------------------------getInterviewReportByIdController
const getInterviewReportByIdController = async (req , res) => {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne( {_id:interviewId ,  user: req.user.id }  )

    if(!interviewReport){
        return res.status(404).json({
            message : "interview report not found"
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}

// ------------------------------------------------------------------------------------------------getAllInterviewReportsController
const getAllInterviewReportsController = async (req, res) => {
    const interviewReports = await interviewReportModel
        .find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .select("-resume -selfDescription -jobDescription");

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    });
};

// ---------------------------------------------------------------------------------------genrateResumePDF
/**
 * @description Controller to generate a PDF based on the user self description and job description.
 */

const generateResumePdfController = async(req,res)=>{
    const {interviewReportId} = req.params

    const interviewReport = await interviewReportModel.findById(interviewReportId)

    if(!interviewReport){
        return res.status(404).json({
            message : "interview report not found"
        })
    }

    const { resume , selfDescription , jobDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({resume , selfDescription , jobDescription})

    res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="resume_${interviewReportId}.pdf"`,
    })

    res.send(pdfBuffer)
}



module.exports = {
    generateInterviewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController
};
