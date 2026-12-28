import { useState, useEffect } from "react";
import "./App.css";

const scale = {
  "A+": 4, A: 4, "A-": 3.75, "B+": 3.5, B: 3, "B-": 2.75,
  "C+": 2.5, C: 2, "C-": 1.75, D: 1, F: 0,
};

const newCourse = () => ({
  id: Date.now() + Math.random(),
  name: "",
  credits: "",
  grade: "A",
});

function loadCourses() {
  try {
    const saved = JSON.parse(localStorage.getItem("gpa-courses"));
    if (Array.isArray(saved)) return saved;
  } catch {
    // bad or blocked storage: start fresh
  }
  return [newCourse()];
}

function title(gpa, total) {
  if (!total) return "Your story starts here";
  if (gpa >= 3.75) return "A legendary performance";
  if (gpa >= 3.25) return "A brilliant act";
  if (gpa >= 2.5) return "The hero is rising";
  if (gpa >= 2) return "The plot thickens";
  return "Every comeback needs a setback";
}

function CourseRow({ course, number, onUpdate, onRemove }) {
  const change = (field) => (e) => onUpdate(course.id, field, e.target.value);

  return (
    <div className="course-row">
      <span className="scene">{number}</span>
      <input className="name" aria-label="Course name" placeholder="Course name"
        value={course.name} onChange={change("name")} />
      <input aria-label="Credit hours" placeholder="Credits" type="number" min="0"
        value={course.credits} onChange={change("credits")} />
      <select aria-label="Grade" value={course.grade} onChange={change("grade")}>
        {Object.keys(scale).map((g) => <option key={g}>{g}</option>)}
      </select>
      <button className="delete-btn" aria-label="Delete course"
        onClick={() => onRemove(course.id)}>✕</button>
    </div>
  );
}

export default function App() {
  const [courses, setCourses] = useState(loadCourses);

  useEffect(() => {
    try {
      localStorage.setItem("gpa-courses", JSON.stringify(courses));
    } catch {
      // saving not available
    }
  }, [courses]);

  const addCourse = () => setCourses([...courses, newCourse()]);
  const removeCourse = (id) => setCourses(courses.filter((c) => c.id !== id));
  const updateCourse = (id, field, value) =>
    setCourses(courses.map((c) => (c.id === id ? { ...c, [field]: value } : c)));

  let points = 0;
  let total = 0;
  for (const c of courses) {
    const credits = Number(c.credits);
    if (credits > 0) {
      points += scale[c.grade] * credits;
      total += credits;
    }
  }
  const gpa = total ? points / total : 0;

  return (
    <main className="app">
      <header>
        <p className="kicker">Now showing</p>
        <h1>GPA Calculator</h1>
      </header>

      <section className="summary">
        <div className="ring" style={{ "--fill": `${(gpa / 4) * 100}%` }}>
          <div>
            <strong className="gpa">{gpa.toFixed(2)}</strong>
            <span>out of 4.00</span>
          </div>
        </div>
        <p className="verdict">{title(gpa, total)}</p>
        <p className="muted">Total credits: {total}</p>
      </section>

      {courses.length === 0 && <p className="empty">No courses yet. Add your first scene.</p>}

      {courses.map((course, i) => (
        <CourseRow key={course.id} course={course} number={i + 1}
          onUpdate={updateCourse} onRemove={removeCourse} />
      ))}

      <div className="actions">
        <button className="add-btn" onClick={addCourse}>+ Add course</button>
        <button className="clear-btn" onClick={() => setCourses([])}>Clear all</button>
      </div>
    </main>
  );
}