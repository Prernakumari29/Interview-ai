const {GoogleGenAI ,  Type} = require("@google/genai")
const {z} = require("zod")
const {zodToJsonSchema} = require("zod-to-json-schema");
const pupppeteer = require("puppeteer")
const {PDFParse} = require("pdf-parse");



const geminiResponseSchema = {
    type: Type.OBJECT,
    properties: {
        matchScore: {
            type: Type.NUMBER
        },
        technicalQuestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING },
                    intention: { type: Type.STRING },
                    answer: { type: Type.STRING }
                },
                required: ["question", "intention", "answer"]
            }
        },
        behavioralQuestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING },
                    intention: { type: Type.STRING },
                    answer: { type: Type.STRING }
                },
                required: ["question", "intention", "answer"]
            }
        },
        skillGaps: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    skill: { type: Type.STRING },
                    severity: {
                        type: Type.STRING,
                        enum: ["low", "medium", "high"]
                    }
                },
                required: ["skill", "severity"]
            }
        },
        preparationPlan: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.NUMBER },
                    focus: { type: Type.STRING },
                    tasks: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                },
                required: ["day", "focus", "tasks"]
            }
        }
    },
    required: [
        "matchScore",
        "technicalQuestions",
        "behavioralQuestions",
        "skillGaps",
        "preparationPlan"
    ]
};


const ai = new GoogleGenAI({
    apiKey:process.env.GOOGLE_GENAI_API_KEY
})

// const invokeGeminiAi = async()=>{
//     const response = await ai.models.generateContent({
//         model:"gemini-3.8-flash",
//         contents:"Hello gemini ! Explain what is Ai? "
//     })

//     console.log(response.text)
// }



const interviewReportSchema = z.object({

    matchScore:z.number().describe("A Score between 0 and 100 indicationg how well the candidate's profile matches the job description "),


    technicalQuestions:z.array(z.object({
        question:z.string().describe("The technical question can be asked in the interview"),
        intention:z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover , what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),


    behavioralQuestions: z.array(z.object({
        question:z.string().describe("The behavioral or HR question that can be asked in the interview"),
        intention:z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover , what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),

    skillGaps: z.array(z.object({
        skill:z.string().describe("The skill which the candidate is laking"),
        severity:z.enum(["low" , "medium" , "high"]).describe("The severity of the skill gap: low means the skill is slightly lacking or less important, medium means the candidate needs further improvement, and high means the skill is missing or is a critical requirement for the job.")
    })).describe("List of skill gap in the candidate's profile along with their severity"),

    preparationPlan:z.array(z.object({
        day:z.number().describe("The day number in the prepration plan , starting from 1"),
        focus: z.string().describe("The main topic, skill, or subject the candidate should focus on for the day."),
        tasks:z.array(z.string()).describe("A list of specific and actionable tasks the candidate should complete to improve their skills and prepare for the target job.")
    })).describe("A structured day-by-day preparation plan tailored to the candidate's skill gaps and the requirements of the target job.")
})



const generateInterviewReport = async({resume , selfDescription , jobDescription})=>{

    const prompt = `
You are CareerLens AI, an expert interview preparation assistant.

Your task is to generate a personalized interview preparation report
using the candidate's resume, self-description, and job description.

CANDIDATE RESUME:
${resume}

CANDIDATE SELF-DESCRIPTION:
${selfDescription}

TARGET JOB DESCRIPTION:
${jobDescription}

Follow these instructions carefully:

1. MATCH SCORE:
- Generate a score from 0 to 100.
- Compare the candidate's demonstrated skills, projects, and experience
  against the job requirements.
- Do not give a high score without sufficient evidence.

2. TECHNICAL QUESTIONS:
- Generate 10 relevant technical interview questions.
- Prioritize the technologies and skills explicitly mentioned
  in the job description.
- Include questions about the candidate's actual projects and
  the technical decisions described in the resume.
- Include conceptual, practical, and problem-solving questions.
- For every question, explain the interviewer's intention.
- Provide an answer guide with the key points the candidate should cover.
- Never invent project details or claim the candidate used a technology
  that is not mentioned in the input.

3. BEHAVIORAL QUESTIONS:
- Generate 5 behavioral or HR interview questions.
- Cover self-introduction, project challenges, teamwork,
  problem-solving, learning from mistakes, and motivation where relevant.
- Explain what the interviewer wants to evaluate.
- Provide an answer approach tailored to the supplied candidate details.
- Do not invent personal experiences. Use hypothetical examples or
  clearly mark details the candidate needs to fill in.

4. SKILL GAPS:
- Identify missing or insufficiently demonstrated skills by comparing
  the resume with the job description.
- Assign severity as high, medium, or low based on job importance
  and the available evidence.
- Do not label a skill missing merely because the resume does not
  mention it; distinguish "not mentioned" from "confirmed lack of skill"
  in the skill description.

5. PREPARATION PLAN:
- Generate a practical 7-day preparation plan.
- Start from the most important skill gaps and technical topics.
- Include specific daily tasks, practice questions, and revision.
- Make the plan achievable for the candidate's stated experience level.

title: z.string().describe("The title of the job for which the interview report is generated")

OUTPUT REQUIREMENTS:

- Return exactly these five top-level fields:
  matchScore, technicalQuestions, behavioralQuestions, skillGaps, preparationPlan.

- Follow the provided JSON schema exactly.
- technicalQuestions must contain exactly 10 objects.
- behavioralQuestions must contain exactly 5 objects.
- Every question object must contain question, intention, and answer.
- Every preparation plan object must contain day, focus, and tasks.
- Generate exactly 7 preparation plan objects, with day values from 1 to 7.
- Do not replace arrays of objects with plain strings or separate arrays.
- Do not omit any required field.
- Do not add unrelated fields.
- Return valid JSON only, without Markdown code fences.
- Do not generate a general candidate evaluation report.
- Base all content on the provided resume, self-description, and job description.
`


    const response = await ai.models.generateContent({
        model:"gemini-3-flash-preview",
        contents:prompt,
        config:{
            responseMimeType:"application/json",
            responseSchema:geminiResponseSchema
        }
    })

   const responseText = response.text;

if (!responseText) {
    throw new Error("Gemini returned an empty response");
}

try {
    return interviewReportSchema.parse(JSON.parse(responseText));
} catch (error) {
    console.error("Gemini response parsing failed:", error.message);
    console.error("Response length:", responseText.length);
    console.error("Response ending:", responseText.slice(-500));
    throw error;
}


}

// -------------------------------------------------------------------------------------------generate pdf from html
const generatePdfFromHtml = async (htmlContent) => {
    const browser = await pupppeteer.launch();

    try {
        const page = await browser.newPage();

        if (!htmlContent || typeof htmlContent !== "string") {
            throw new Error("Invalid HTML content");
        }

        await page.setContent(htmlContent, {
            waitUntil: "networkidle0"
        });

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true
        });

        return pdfBuffer;

    } finally {
        await browser.close();
    }
};

// ----------------------------------------------------------------------------------------generate resume pdf


const generateResumePdf = async ({ resume, selfDescription, jobDescription }) => {

    const resumePdfSchema = z.object({
        html: z.string()
    });

    const prompt = `
You are a professional resume designer and HTML developer.

Create a professional, ATS-friendly resume using the following information.

RESUME:
${resume}

SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}

INSTRUCTIONS:
1. Create a clean, professional, one-page resume.
2. Use proper HTML5 structure.
3. Include all important resume sections such as Summary, Skills,
   Projects, Education and Contact Information wherever information is available.
4. Use professional CSS styling.
5. Use inline CSS inside a <style> tag.
6. Use a simple professional font.
7. Make the resume suitable for A4 PDF printing.
8. Do not invent any information.
9. Do not include explanations or comments outside the HTML.

IMPORTANT:
- Return the complete HTML document.
- HTML must start with <!DOCTYPE html>.
- Include <html>, <head>, <style>, and <body> tags.
- Return the HTML inside the JSON property named "html".
`;

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(resumePdfSchema)
        }
    });


    if (!response.text) {
        throw new Error("Gemini returned an empty response");
    }

    let jsonContent;

    try {
        jsonContent = JSON.parse(response.text);
    } catch (error) {
        console.error("JSON parsing error:", response.text);
        throw new Error("Gemini returned invalid JSON");
    }

    const htmlContent = jsonContent.html;

    if (
        typeof htmlContent !== "string" ||
        !htmlContent.trim().toLowerCase().includes("<html")
    ) {
        console.log("Invalid HTML received:", jsonContent);
        throw new Error("Invalid HTML generated by Gemini");
    }

    const pdfBuffer = await generatePdfFromHtml(htmlContent);

    return pdfBuffer;
};


module.exports = {generateInterviewReport , generateResumePdf}