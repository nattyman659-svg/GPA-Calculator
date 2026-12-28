import { useState , useEffect } from "react";

const scale = {
  "A+" : 4, A : 4, "A-": 3.75,
  "B+" : 3.5, B : 3, "B-": 2.75,
  "C+" : 2.5 , C : 2, "C-": 1.75,
  D : 1, F : 0
}

const newCourse = () => ({
  id : crypto.randomUUID(),
  name :"" , grade :"A"
});
function CourseRow({
  course , onUpdate , onRemove
}) {
  return (
    <div style={{display: "flex", flexWrap: "wrap", gap: 8 ,marginBottom: 8}}>
      <input
      aria-label="Course name"
      placeholder="Course name"
      value={course.name}
      onChange={(e) => onUpdate(course.id,"name", e.target.value)}
      />
      <input
      aria-label="Credit hours"
      placeholder="Credit hours"
      type="number"
      min="0"
      value={course.credits}
      onChange={(e) =>  onUpdate(course.id , "credits", e.target.value)}
      />
      <select
      aria-label="Grades"
      value={course.grade}
      onChange={(e) => onUpdate(course.id , "grade", e.target.value)}
      >
        {Object.keys(scale).map((g) => (<option key = {g}>{g}</option>))}
        </select>

      <button onClick={() => onRemove(course.id)}>Delete</button>
    </div>
  )
}

export default function App(){
  const [courses , setCourse] = useState(() => {
    try{
     return JSON.parse(localStorage.getItem("courses") || [newCourse()]);
    } catch {
     return [newCourse()];
    }
  })

  useEffect(() => {
    try{
      localStorage.setItem("courses" , JSON.stringfy(courses));
    } catch {

    }
  }, [courses]);
  
  const addCourse = () => setCourse([ ...courses, newCourse()]);
  const removeCourse = (id) => setCourse(courses.filter((c) => c.id !== id));
  const updateCourse = (id , field , value) => setCourse(courses.map((c) => (c.id === id ? {...c , [field]: value} : c)));

  let points = 0;
  let total = 0;
  for(const c of courses){
    const credits = Number(c.credits);
    if (credits > 0){
      const gradePoints = scale[c.grade] ?? 0;
      points += gradePoints * credits;
      total += credits;
    }
  }

  const gpa = total ? (points / total).toFixed(2) : "0.00";

  return (
    <main className="app" main style={{maxWidth :600, margin: "0 auto" , padding : 16, fontFamily :"system-ui"}}>

      <h1>GPA Calculator</h1>
     <div className="summary">
     <p className="gpa"> GPA: {gpa}</p>
    <p>Total credits : {total} </p>
       </div>
    {courses.length === 0 && <p>No courses added yet. Try to add some</p>}

    {courses.map((course) => {
        <CourseRow
        key={course.id}
        course={course}
        onUpdate={updateCourse}
        onRemove={removeCourse}/>
    })}
    
    <button onClick={addCourse}> Add Course </button>
    </main>
  )
}