import { useContext } from "react";
import { getAllInterviewReports , generateInterviewReport , generateInterviewReportById } from "../services/interview.api";
import { InterviewContext } from "../interview.context";

export const useInterview = ()=>{

    const context = useContext(InterviewContext)

    if(!context){
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading , setLoading , report , setReport , reports , setReports } = context

    const generateReport = async ({jobDescription, selfDescription, resumeFile}) =>{
        setLoading(true)
        try {
            const response = await generateInterviewReport({jobDescription, selfDescription, resumeFile})
            setReport(response.interviewReport)
        } catch (error) {
            console.log(error)
            res.status(500).json({
                message:"Internal server error",             
            })
        }finally{
            setLoading(false)
        }
    }

    const getReportById = async(interviewId)=>{
        setLoading(true)
        try {
            const response = await generateInterviewReportById(interviewId)
            setReport(response.interviewReport)
        } catch (error) {
             console.log(error)
            res.status(500).json({
                message:"Internal server error",             
            })
        }finally{
            setLoading(false)
        }

    }

    const getReports = async ()=>{
        setLoading(true)
        try {
            const response = await getAllInterviewReports()
            setReports(response.interviewReports)
        } catch (error) {
             console.log(error)
            res.status(500).json({
                message:"Internal server error",             
            })
        }finally{
            setLoading(false)
        }
    }

    return { loading , report , reports , generateReport , getReportById , getReports}
}