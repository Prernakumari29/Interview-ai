import { useRef, useState } from "react"
import { useInterview } from "../hooks/useInterview"
import "../style/home.scss"
import {useNavigate} from 'react-router' 


const Home = () => {

  const {loading , generateReport , reports} = useInterview()
  const[ jobDescription , setJobDescription] = useState("")
  const[selfDescription , setSelfDescription] = useState("")
  const resumeInputRef = useRef()
  const navigate = useNavigate()

  const handleGenerateReport = async()=>{
    const resumeFile = resumeInputRef.current.files[0]
    const data = await generateReport({jobDescription , selfDescription , resumeFile})
    navigate(`/interview/${data._id}`)
    
  }

  if(loading){
    return(
      <main className="loading-screen">
        <h1>Loading your interview plan...</h1>
      </main>
    )
  }

  return (
    <div className="page-wrapper" >
    <main className="home">
      <div className="home-content">
        <header className="page-header">
          <nav className="progress" aria-label="Progress">
            <span className="progress-step progress-step-active">
              <span className="progress-icon" aria-hidden="true">1</span>
              1. Your Inputs
            </span>
            <span className="progress-arrow" aria-hidden="true">→</span>
            <span className="progress-step">
              <span className="progress-icon" aria-hidden="true">2</span>
              2. Custom Plan
            </span>
          </nav>

          <div className="page-intro">
            <h1>Design Your Custom Interview Plan</h1>
            <p>
              Combine the target job description with your resume and background to
              generate a tailored preparation roadmap.
            </p>
          </div>
        </header>

        <form className="interview-form">
          <section className="form-card job-card" aria-labelledby="job-heading">
            <header className="card-heading">
              <div className="card-title">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 3.75h8l4 4v12.5H6zM14 3.75v4h4M9 12h6M9 16h6" />
                </svg>
                <h2 id="job-heading">Job Description</h2>
              </div>
            </header>

            <label className="textarea-label" htmlFor="job-description">
              <span className="visually-hidden">Job Description</span>
              <textarea
              onChange={(e)=>setJobDescription(e.target.value)}
                id="job-description"
                name="jobDescription"
                placeholder="Enter job description here..."
              />
            </label>

            <p className="field-hint">
              Include responsibilities, required skills, and level expectations.
            </p>
          </section>

          <div className="form-column">
            <section className="form-card resume-card" aria-labelledby="resume-heading">
              <header className="card-heading resume-heading">
                <div className="card-title">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0M18 7h3m-1.5-1.5v3" />
                  </svg>
                  <h2 id="resume-heading">Resume</h2>
                </div>
                <span className="file-types">PDF / DOCX</span>
              </header>

              <p className="resume-hint">
                Use Resume and self description together for best results
              </p>

              <div className="upload-area">
                <input
                  ref={resumeInputRef}
                  className="visually-hidden"
                  id="resume-file"
                  name="resume"
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                />
                <label className="upload-button" htmlFor="resume-file">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 15V3m0 0L8 7m4-4 4 4M5 13v6h14v-6" />
                  </svg>
                  Upload Resume
                </label>
                <span className="drop-hint">or drop file here</span>
              </div>
            </section>

            <section className="form-card description-card" aria-labelledby="description-heading">
              <header className="card-heading">
                <div className="card-title">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="3.5" />
                    <path d="M5 20a7 7 0 0 1 14 0" />
                  </svg>
                  <h2 id="description-heading">Self Description</h2>
                </div>
              </header>

              <label className="textarea-label" htmlFor="self-description">
                <span className="visually-hidden">Self Description</span>
                <textarea
                onChange={(e)=>setSelfDescription(e.target.value)}
                  id="self-description"
                  name="selfDescription"
                  placeholder="Describe yourself in a few sentences..."
                />
              </label>
            </section>

            <div className="form-actions">
              <button className="generate-button" onClick={handleGenerateReport} type="button">
                
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3ZM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
                </svg>
                Generate Interview Plan
              </button>
            </div>
          </div>
        </form>
      </div>

    </main>
    <div className="show-reports">
      {/* Recent Reports list */}

      {
        reports.length > 0 && (
          <section className="recent-reports">
            <h3 className="recent-reports-heading">My Recent Interview Plans -:</h3>
            <ul className="reports-list">
              {reports.map((report) => (
                <li key={report._id} className="report-item" onClick={() => navigate(`/interview/${report._id}`)} >
                  <h3>{report.title || "Untitled Position"}</h3>
                  <p className="report-meta">Generated on {new Date(report.createdAt).toLocaleDateString()}</p>
                  <p className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--medium' : 'score--low'}`}>
                    Match Score: {report.matchScore}%
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )
      }
    </div>
    </div>
    
  )
}

export default Home
