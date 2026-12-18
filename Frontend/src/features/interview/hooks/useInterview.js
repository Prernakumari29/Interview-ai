
import { useContext, useEffect } from "react";
import {
    getAllInterviewReports,
    generateInterviewReport,
    generateInterviewReportById
} from "../services/interview.api";

import { InterviewContext } from "../interview.context";
import { useParams } from "react-router";

export const useInterview = () => {

    const context = useContext(InterviewContext);
    const { interviewId } = useParams();

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const {
        loading,
        setLoading,
        report,
        setReport,
        reports,
        setReports
    } = context;

    // Generate Report
    const generateReport = async ({
        jobDescription,
        selfDescription,
        resumeFile
    }) => {
        setLoading(true);

        try {
            const response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile
            });

            setReport(response.interviewReport);

            return response.interviewReport;

        } catch (error) {
            console.log("Generate Report Error:", error);
            return null;

        } finally {
            setLoading(false);
        }
    };

    // Get Report By ID
    const getReportById = async (interviewId) => {
        setLoading(true);
        setReport(null);

        try {
            const response = await generateInterviewReportById(interviewId);

            

            setReport(response.interviewReport);

            return response.interviewReport;

        } catch (error) {
            console.log("Get Report Error:", error);
            return null;

        } finally {
            setLoading(false);
        }
    };

    // Get All Reports
    const getReports = async () => {
        setLoading(true);

        try {
            const response = await getAllInterviewReports();

            setReports(response.interviewReports);

            return response.interviewReports;

        } catch (error) {
            console.log("Get Reports Error:", error);
            return null;

        } finally {
            setLoading(false);
        }
    };

    // Fetch data on page refresh
    useEffect(() => {

        if (interviewId) {
            getReportById(interviewId);
        } else {
            getReports();
        }
    }, [interviewId]);

    return {
        loading,
        report,
        reports,
        generateReport,
        getReportById,
        getReports
    };
};
