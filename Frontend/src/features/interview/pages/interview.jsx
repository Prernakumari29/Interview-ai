import "../style/interview.scss"

const sections = [
  { id: "technicalQuestions", label: "Technical questions" },
  { id: "behavioralQuestions", label: "Behavioral questions" },
  { id: "preparationPlan", label: "Road map" },
]

const Interview = ({
  report = {},
  activeSection = "technicalQuestions",
  onSectionChange,
}) => {
  const activeSectionInfo = sections.find(({ id }) => id === activeSection) ?? sections[0]
  const questions = activeSectionInfo.id === "technicalQuestions"
    ? report.technicalQuestions
    : report.behavioralQuestions
  const preparationPlan = report.preparationPlan
  const skillGaps = Array.isArray(report.skillGaps) ? report.skillGaps : []
  const matchScore = report.matchScore
  const hasMatchScore = matchScore !== undefined && matchScore !== null && matchScore !== ""
  const isRoadmap = activeSectionInfo.id === "preparationPlan"
  const sectionItems = Array.isArray(isRoadmap ? preparationPlan : questions)
    ? (isRoadmap ? preparationPlan : questions)
    : []

  return (
    <main className="interview-page">
      <div className="interview-dashboard">
        <aside className="interview-sidebar" aria-label="Interview report sections">
          <div className="sidebar-heading">
            <span className="sidebar-kicker">YOUR PREP SPACE</span>
            <p>Interview plan</p>
          </div>

          <nav className="section-navigation" aria-label="Report sections">
            {sections.map(({ id, label }, index) => {
              const itemCount = id === "technicalQuestions"
                ? report.technicalQuestions?.length
                : id === "behavioralQuestions"
                  ? report.behavioralQuestions?.length
                  : report.preparationPlan?.length

              return (
                <button
                  className={`section-button${activeSectionInfo.id === id ? " is-active" : ""}`}
                  type="button"
                  key={id}
                  aria-current={activeSectionInfo.id === id ? "page" : undefined}
                  onClick={() => onSectionChange?.(id)}
                >
                  <span className="section-index">0{index + 1}</span>
                  <span className="section-label">{label}</span>
                  {Number.isFinite(itemCount) && (
                    <span className="section-count">{itemCount}</span>
                  )}
                </button>
              )
            })}
          </nav>

          <div className="sidebar-note">
            <span className="note-mark" aria-hidden="true">✦</span>
            <p>Small, focused practice sessions add up. You’ve got this.</p>
          </div>
        </aside>

        <section className="interview-content" aria-labelledby="content-title">
          <header className="content-header">
            <div>
              <span className="content-eyebrow">YOUR PERSONALIZED PREPARATION</span>
              <h1 id="content-title">
                {isRoadmap ? "Preparation roadmap" : activeSectionInfo.label}
              </h1>
              <p>
                {isRoadmap
                  ? "A focused, day-by-day plan to help you feel ready."
                  : "Review each prompt, what it evaluates, and how to shape your answer."}
              </p>
            </div>

            {hasMatchScore && (
              <div className="match-score" aria-label={`Match score: ${matchScore}%`}>
                <span className="score-value">{matchScore}<small>%</small></span>
                <span className="score-label">Match score</span>
              </div>
            )}
          </header>

          {isRoadmap ? (
            <div className="roadmap-list">
              {sectionItems.length > 0 ? sectionItems.map((dayPlan, index) => (
                <article className="roadmap-day" key={`${dayPlan.day ?? index}-${dayPlan.focus}`}>
                  <div className="day-marker">
                    <span>DAY</span>
                    <strong>{dayPlan.day ?? index + 1}</strong>
                  </div>
                  <div className="day-content">
                    <h2>{dayPlan.focus}</h2>
                    {Array.isArray(dayPlan.tasks) && dayPlan.tasks.length > 0 ? (
                      <ul className="task-list">
                        {dayPlan.tasks.map((task, taskIndex) => (
                          <li key={`${taskIndex}-${task}`}>
                            <span className="task-check" aria-hidden="true">✓</span>
                            {task}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="empty-detail">No tasks provided for this day.</p>
                    )}
                  </div>
                </article>
              )) : (
                <p className="empty-state">No preparation days are available yet.</p>
              )}
            </div>
          ) : (
            <div className="question-list">
              {sectionItems.length > 0 ? sectionItems.map((item, index) => (
                <details
                  className="question-card"
                  key={`${index}-${item.question}`}
                  open={index === 0}
                >
                  <summary>
                    <span className="question-number">Q{String(index + 1).padStart(2, "0")}</span>
                    <span className="question-prompt">{item.question}</span>
                    <span className="question-chevron" aria-hidden="true" />
                  </summary>
                  <div className="question-details">
                    <div className="answer-block">
                      <h3>What this evaluates</h3>
                      <p>{item.intention || "No evaluation notes provided."}</p>
                    </div>
                    <div className="answer-block suggested-answer">
                      <h3>Suggested answer</h3>
                      <p>{item.answer || "No suggested answer provided."}</p>
                    </div>
                  </div>
                </details>
              )) : (
                <p className="empty-state">No questions are available in this section yet.</p>
              )}
            </div>
          )}
        </section>

        <aside className="skill-panel" aria-labelledby="skill-heading">
          <header className="skill-header">
            <div>
              <span className="content-eyebrow">AREAS TO GROW</span>
              <h2 id="skill-heading">Skill gaps</h2>
            </div>
            <span className="skill-total">{skillGaps.length}</span>
          </header>

          {skillGaps.length > 0 ? (
            <ul className="skill-list">
              {skillGaps.map(({ skill, severity }, index) => (
                <li className="skill-item" key={`${skill}-${index}`}>
                  <span className="skill-name">{skill}</span>
                  <span className={`severity severity-${severity || "low"}`}>
                    {severity || "low"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state skill-empty">No skill gaps to show yet.</p>
          )}

          <div className="skill-footer">
            <span aria-hidden="true">✦</span>
            <p>Use these as a guide for your preparation, not a checklist of limits.</p>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default Interview
