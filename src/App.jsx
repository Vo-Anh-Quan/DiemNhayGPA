import React, { useEffect, useState } from "react";
import {
  GraduationCap, Calculator, ChartNoAxesCombined, House, Menu, X,
  Plus, Trash2, ArrowRight, LockKeyhole, RotateCcw,
  Settings2, Info, CheckCircle2
} from "lucide-react";

const DEFAULT_SCALE = [
  { letter: "A", point: 4.0 }, { letter: "B+", point: 3.5 },
  { letter: "B", point: 3.0 }, { letter: "C+", point: 2.5 },
  { letter: "C", point: 2.0 }, { letter: "D+", point: 1.5 },
  { letter: "D", point: 1.0 }, { letter: "F", point: 0.0 },
];
const TP_GRADES = [
  { letter: "A+", score: 9.5, four: 4.0 }, { letter: "A", score: 8.5, four: 4.0 },
  { letter: "B+", score: 8.0, four: 3.5 }, { letter: "B", score: 7.0, four: 3.0 },
  { letter: "C+", score: 6.5, four: 2.5 }, { letter: "C", score: 5.5, four: 2.0 },
  { letter: "D+", score: 5.0, four: 1.5 }, { letter: "D", score: 4.0, four: 1.0 },
  { letter: "F", score: 0, four: 0 },
];
const initialCourses = [
  { id: 1, name: "Môn 1", credits: 3, grade: "A" },
  { id: 2, name: "Môn 2", credits: 3, grade: "B+" },
  { id: 3, name: "Môn 3", credits: 2, grade: "B" },
];
const n = (v) => Math.max(0, Number(v) || 0);
const fmt = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d).replace(".", ",") : "—";
const readStore = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
};

function App() {
  const [page, setPage] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scale, setScale] = useState(() => readStore("dngpa-scale", DEFAULT_SCALE));
  const [courses, setCourses] = useState(() => readStore("dngpa-courses", initialCourses));
  const [tp, setTp] = useState(() => readStore("dngpa-tp", {
    p1: 8, p2: 9, w1: 15, w2: 25, target: "A", targetScore: 8.5, w3: 60
  }));
  const [jump, setJump] = useState(() => readStore("dngpa-jump", {
    currentGpa: "", accumulatedCredits: "", semesterCredits: 17,
    subjects: [
      { id: 1, name: "", credits: 3, grade: "A" },
      { id: 2, name: "", credits: 3, grade: "B+" },
      { id: 3, name: "", credits: 3, grade: "B" },
    ]
  }));
  useEffect(() => localStorage.setItem("dngpa-scale", JSON.stringify(scale)), [scale]);
  useEffect(() => localStorage.setItem("dngpa-courses", JSON.stringify(courses)), [courses]);
  useEffect(() => localStorage.setItem("dngpa-tp", JSON.stringify(tp)), [tp]);
  useEffect(() => localStorage.setItem("dngpa-jump", JSON.stringify(jump)), [jump]);

  const nav = [
    { id: "home", label: "Trang chủ", icon: House },
    { id: "tp3", label: "Tính TP3", icon: Calculator },
    { id: "gpa", label: "GPA học kỳ", icon: GraduationCap },
    { id: "jump", label: "Điểm nhảy", icon: ChartNoAxesCombined },
    { id: "settings", label: "Thang điểm", icon: Settings2 },
  ];
  const go = (id) => { setPage(id); setMobileOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const updateCourse = (id, key, value) => setCourses(old => old.map(c => c.id === id ? { ...c, [key]: value } : c));
  const addCourse = () => setCourses(old => [...old, { id: Date.now(), name: `Môn ${old.length + 1}`, credits: 3, grade: "B" }]);
  const removeCourse = (id) => setCourses(old => old.length > 1 ? old.filter(c => c.id !== id) : old);
  const gradePoint = (letter) => scale.find(g => g.letter === letter)?.point ?? 0;
  const scaleValid = Array.isArray(scale) && scale.length > 0 &&
    new Set(scale.map(g => g.letter)).size === scale.length &&
    scale.every(g => Number.isFinite(Number(g.point)) && Number(g.point) >= 0 && Number(g.point) <= 4);
  const validCourses = scaleValid && courses.length > 0 && courses.every(c =>
    Number.isInteger(Number(c.credits)) && Number(c.credits) > 0 && scale.some(g => g.letter === c.grade));
  const totalCredits = courses.reduce((s, c) => s + n(c.credits), 0);
  const totalPoints = courses.reduce((s, c) => s + n(c.credits) * gradePoint(c.grade), 0);
  const semesterGpa = validCourses && totalCredits ? totalPoints / totalCredits : NaN;
  const topCourse = courses.length ? courses.reduce((best, c) => n(c.credits) * gradePoint(c.grade) > n(best.credits) * gradePoint(best.grade) ? c : best, courses[0]) : null;

  const tpWeights = n(tp.w1) + n(tp.w2) + n(tp.w3);
  const validTpInputs = [tp.p1, tp.p2, tp.w1, tp.w2, tp.w3, tp.targetScore].every(v => v !== "" && Number.isFinite(Number(v))) &&
    Number(tp.p1) >= 0 && Number(tp.p1) <= 10 && Number(tp.p2) >= 0 && Number(tp.p2) <= 10 &&
    [tp.w1, tp.w2, tp.w3].every(v => Number(v) >= 0 && Number(v) <= 100) &&
    Number(tp.targetScore) >= 0 && Number(tp.targetScore) <= 10;
  const tpRequired = validTpInputs && Number(tp.w3) > 0 && tpWeights === 100
    ? (Number(tp.targetScore) * 100 - Number(tp.p1) * Number(tp.w1) - Number(tp.p2) * Number(tp.w2)) / Number(tp.w3)
    : NaN;
  const tpStatus = !validTpInputs ? "invalid" : tpWeights !== 100 ? "weights" : tpRequired <= 0 ? "easy" : tpRequired > 10 ? "hard" : "ok";
  const tpTable = TP_GRADES.map(g => {
    const needed = tp.w3 > 0 ? (g.score * 100 - n(tp.p1) * n(tp.w1) - n(tp.p2) * n(tp.w2)) / n(tp.w3) : NaN;
    return { ...g, needed };
  });

  const jumpSubjects = jump.subjects || [];
  const jumpCredits = jumpSubjects.reduce((s, c) => s + n(c.credits), 0);
  const jumpPoints = jumpSubjects.reduce((s, c) => s + n(c.credits) * gradePoint(c.grade), 0);
  const oldCredits = n(jump.accumulatedCredits);
  const oldGpa = n(jump.currentGpa);
  const validJumpSubjects = scaleValid && jumpSubjects.length > 0 && jumpSubjects.every(c =>
    Number.isInteger(Number(c.credits)) && Number(c.credits) > 0 && scale.some(g => g.letter === c.grade));
  const validOldRecord = Number.isInteger(Number(jump.accumulatedCredits || 0)) && Number(jump.accumulatedCredits || 0) >= 0 &&
    (oldCredits === 0 || (jump.currentGpa !== "" && Number.isFinite(Number(jump.currentGpa)) && oldGpa >= 0 && oldGpa <= 4));
  const validJump = validJumpSubjects && Number.isInteger(Number(jump.semesterCredits)) &&
    Number(jump.semesterCredits) > 0 && jumpCredits <= Number(jump.semesterCredits) && validOldRecord;
  const semesterJumpGpa = jumpCredits ? jumpPoints / jumpCredits : 0;
  const projectedGpa = oldCredits + jumpCredits > 0
    ? (oldGpa * oldCredits + jumpPoints) / (oldCredits + jumpCredits) : semesterJumpGpa;
  const jumpDelta = projectedGpa - oldGpa;
  const strongestSubject = jumpSubjects.length && oldCredits > 0 ? jumpSubjects.reduce((best, c) =>
    (gradePoint(c.grade) - oldGpa) * n(c.credits) > (gradePoint(best.grade) - oldGpa) * n(best.credits) ? c : best, jumpSubjects[0]) : null;
  const updateJump = (key, value) => setJump(old => ({ ...old, [key]: value }));
  const updateJumpSubject = (id, key, value) => updateJump("subjects", jumpSubjects.map(s => s.id === id ? { ...s, [key]: value } : s));
  const addJumpSubject = () => updateJump("subjects", [...jumpSubjects, { id: Date.now(), name: "", credits: 3, grade: "B" }]);
  const removeJumpSubject = (id) => updateJump("subjects", jumpSubjects.length > 1 ? jumpSubjects.filter(s => s.id !== id) : jumpSubjects);

  return <div className="app-shell">
    <header className="mobile-header">
      <button className="icon-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Mở menu">{mobileOpen ? <X/> : <Menu/>}</button>
      <div className="brand compact"><span className="brand-mark">GPA</span><span>Điểm Nhảy GPA</span></div>
      <span className="mobile-spacer"/>
    </header>
    {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Đóng menu"/>}
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="brand"><span className="brand-mark">GPA</span><span><b>Điểm Nhảy GPA</b><small>Công cụ cho sinh viên</small></span></div>
      <nav>{nav.map(item => {
        const Icon = item.icon;
        return <button key={item.id} className={`nav-link ${page === item.id ? "active" : ""}`} onClick={() => go(item.id)}>
          <Icon size={18}/><span>{item.label}</span>
        </button>;
      })}</nav>
      <div className="sidebar-bottom"><LockKeyhole size={13}/> Dữ liệu lưu trên máy bạn. Công cụ độc lập, mang tính tham khảo.</div>
    </aside>

    <main className="main">
      {page === "home" && <Home go={go} semesterGpa={semesterGpa} courses={courses}/>}
      {page === "tp3" && <section className="page-content">
        <PageHeading icon={<Calculator/>} title="Tính điểm TP3" subtitle="Tính điểm thành phần cuối cần đạt để chạm mức điểm chữ mong muốn."/>
        <div className="tp-hero">
          <div><span className="eyebrow">ĐIỂM TP3 CẦN ĐẠT</span><div className="big-number">{tpWeights === 100 && Number.isFinite(tpRequired) ? fmt(tpRequired, 2) : "—"}</div><p>Để đạt điểm tổng kết mục tiêu: {tp.target} ({fmt(tp.targetScore, 1)})</p></div>
          <div className="tp-meter"><span style={{ width: `${Math.min(100, Math.max(0, Number.isFinite(tpRequired) ? tpRequired * 10 : 0))}%` }}/></div>
          {tpWeights !== 100 && <div className="notice warning">Tổng trọng số hiện là {fmt(tpWeights, 0)}%. Vui lòng điều chỉnh để tổng bằng 100%.</div>}
          {!validTpInputs && <div className="notice warning">Điểm TP1, TP2 phải từ 0–10; trọng số phải từ 0–100%. Vui lòng kiểm tra dữ liệu nhập.</div>}
          {tpWeights === 100 && tpStatus === "easy" && <div className="notice success">Bạn đã đạt hoặc vượt mức mục tiêu theo điểm TP1 và TP2.</div>}
          {tpWeights === 100 && tpStatus === "hard" && <div className="notice warning">Điểm cần đạt vượt 10. Mục tiêu này không thể đạt nếu thang điểm tối đa là 10.</div>}
        </div>
        <div className="panel">
          <div className="panel-heading"><h3>Thông tin thành phần</h3><span className="muted small">Nhập điểm và trọng số theo đề cương môn học</span></div>
          <div className="form-grid three">
            <Field label="Điểm TP1" value={tp.p1} type="number" min="0" max="10" step="0.1" onChange={v=>setTp({...tp,p1:v})}/>
            <Field label="Trọng số TP1 (%)" value={tp.w1} type="number" min="0" max="100" onChange={v=>setTp({...tp,w1:v})}/>
            <Field label="Điểm TP2" value={tp.p2} type="number" min="0" max="10" step="0.1" onChange={v=>setTp({...tp,p2:v})}/>
            <Field label="Trọng số TP2 (%)" value={tp.w2} type="number" min="0" max="100" onChange={v=>setTp({...tp,w2:v})}/>
            <div className="field"><label>Điểm chữ mục tiêu</label><select value={tp.target} onChange={e=>{const g=TP_GRADES.find(x=>x.letter===e.target.value);setTp({...tp,target:g.letter,targetScore:g.score});}}>{TP_GRADES.map(g=><option key={g.letter}>{g.letter}</option>)}</select></div>
            <Field label="Trọng số TP3 (%)" value={tp.w3} type="number" min="0" max="100" onChange={v=>setTp({...tp,w3:v})}/>
          </div>
          <div className="target-row"><span>Mốc điểm mục tiêu</span><b>{fmt(tp.targetScore,1)} / 10</b></div>
          <button className="subtle-button" onClick={()=>setTp({p1:8,p2:9,w1:15,w2:25,w3:60,target:"A",targetScore:8.5})}><RotateCcw size={15}/> Khôi phục ví dụ</button>
        </div>
        <div className="panel">
          <div className="panel-heading"><h3>Bảng điểm cần đạt theo từng bậc</h3><span className="muted small">Giả định thang điểm 10</span></div>
          <div className="table-wrap"><table><thead><tr><th>Điểm chữ</th><th>Mốc điểm</th><th>Hệ 4</th><th>TP3 tối thiểu</th></tr></thead><tbody>{tpTable.map(g=><tr key={g.letter} className={g.letter===tp.target?"highlight-row":""}><td>{g.letter}</td><td>{fmt(g.score,1)}</td><td>{fmt(g.four,1)}</td><td>{validTpInputs && tp.w3>0 && tpWeights===100 ? g.needed<=0?"Đã đạt":g.needed>10?"Không thể":fmt(g.needed,2) : "—"}</td></tr>)}</tbody></table></div>
        </div>
        <p className="disclaimer"><Info size={14}/> Công cụ tham khảo. Điểm chính thức do nhà trường và giảng viên xác nhận.</p>
      </section>}
      {page === "gpa" && <section className="page-content">
        <PageHeading icon={<GraduationCap/>} title="Tính GPA học kỳ" subtitle="Thêm từng môn, tín chỉ và điểm chữ để xem GPA ngay trên máy."/>
        <div className="gpa-hero">
          <span className="eyebrow">GPA HỌC KỲ (THANG 4)</span>
          <div className="big-number">{validCourses ? fmt(semesterGpa) : "—"}</div>
          <div className="gpa-bar">{courses.map((c,i)=><span key={c.id} style={{flex:n(c.credits),background:["#ffffff","#65dba0","#ffae72","#f6d46c"][i%4]}}/>)}</div>
          <div className="bar-legend"><span>● Tổng hợp theo tín chỉ</span><span>{totalCredits} tín chỉ</span></div>
          <div className="stat-grid"><Stat label="Tổng môn" value={courses.length}/><Stat label="Tổng tín chỉ" value={totalCredits}/><Stat label="Điểm hệ 4 × tín chỉ" value={validCourses ? fmt(totalPoints) : "—"}/><Stat label="Môn đóng góp nhiều nhất" value={topCourse?.name || "—"}/></div>
          <p className="hero-note">GPA = Tổng (điểm hệ 4 × tín chỉ) / Tổng tín chỉ.</p>
        </div>
        <div className="panel">
          <div className="panel-heading"><div><h3>Các môn học</h3><span className="muted small">Điểm chữ được quy đổi theo thang điểm bên dưới.</span></div><button className="outline-button" onClick={addCourse}><Plus size={16}/> Thêm môn</button></div>
          <div className="course-list">{courses.map((c,i)=><div className="course-row" key={c.id}>
            <span className="course-index">{String(i+1).padStart(2,"0")}</span>
            <div className="field course-name"><label>Tên môn</label><input value={c.name} onChange={e=>updateCourse(c.id,"name",e.target.value)} placeholder="Tên môn học"/></div>
            <div className="field credits-field"><label>Tín chỉ</label><input type="number" min="1" step="1" value={c.credits} onChange={e=>updateCourse(c.id,"credits",e.target.value)}/></div>
            <div className="field grade-field"><label>Điểm chữ</label><select value={c.grade} onChange={e=>updateCourse(c.id,"grade",e.target.value)}>{scale.map(g=><option key={g.letter} value={g.letter}>{g.letter}</option>)}</select></div>
            <div className="course-contribution"><b>Hệ 4 {fmt(gradePoint(c.grade),2)}</b><small>Đóng góp {fmt(n(c.credits)*gradePoint(c.grade),2)}</small></div>
            <button className="delete-button" onClick={()=>removeCourse(c.id)} aria-label="Xóa môn"><Trash2 size={16}/></button>
          </div>)}</div>
          {!validCourses && <div className="notice warning">Mỗi môn cần có số tín chỉ là số nguyên lớn hơn 0; thang điểm phải hợp lệ (0–4).</div>}
          <div className="notice success"><CheckCircle2 size={16}/> {topCourse ? `${topCourse.name || "Môn học"} đang đóng góp ${fmt(n(topCourse.credits)*gradePoint(topCourse.grade),2)} điểm hệ 4 × tín chỉ.` : "Chưa có môn học."}</div>
        </div>
        <div className="panel">
          <h3>GPA tích lũy & mục tiêu</h3>
          <div className="form-grid three">
            <Field label="GPA tích lũy hiện tại" type="number" min="0" max="4" step="0.01" value={jump.currentGpa} onChange={v=>updateJump("currentGpa",v)} placeholder="Ví dụ: 3,15"/>
            <Field label="Tín chỉ đã tích lũy" type="number" min="0" value={jump.accumulatedCredits} onChange={v=>updateJump("accumulatedCredits",v)} placeholder="Ví dụ: 45"/>
            <div className="field"><label>GPA học kỳ hiện tại</label><div className="readout">{validCourses ? fmt(semesterGpa) : "—"}</div></div>
          </div>
          <p className="muted small">Nhập GPA và tín chỉ tích lũy để xem GPA dự kiến sau học kỳ này tại trang Điểm nhảy.</p>
        </div>
        <p className="disclaimer"><Info size={14}/> Kết quả phụ thuộc vào thang điểm và quy định tính GPA của trường.</p>
      </section>}
      {page === "jump" && <section className="page-content">
        <PageHeading icon={<ChartNoAxesCombined/>} title="Điểm vừa nhảy là môn nào?" subtitle="Ước tính GPA sau học kỳ và xem môn học đóng góp như thế nào."/>
        <div className="panel">
          <div className="step-heading"><span>1</span><div><h3>Thông tin GPA tích lũy</h3><p className="muted small">Nhập GPA và tổng tín chỉ đã tích lũy trước học kỳ đang tính.</p></div></div>
          <div className="form-grid two">
            <Field label="GPA hiện tại (hệ 4)" value={jump.currentGpa} type="number" min="0" max="4" step="0.01" placeholder="Ví dụ: 3,15" onChange={v=>updateJump("currentGpa",v)}/>
            <Field label="Tín chỉ đã tích lũy" value={jump.accumulatedCredits} type="number" min="0" placeholder="Ví dụ: 45" onChange={v=>updateJump("accumulatedCredits",v)}/>
          </div>
        </div>
        <div className="panel">
          <div className="step-heading"><span>2</span><div><h3>Các môn trong học kỳ</h3><p className="muted small">Nhập tên môn, số tín chỉ và điểm chữ dự kiến.</p></div></div>
          <div className="field semester-total"><label>Tổng tín chỉ học kỳ (mức dự kiến)</label><input type="number" min="1" value={jump.semesterCredits} onChange={e=>updateJump("semesterCredits",e.target.value)}/></div>
          <div className="course-list">{jumpSubjects.map((s,i)=><div className="course-row" key={s.id}>
            <span className="course-index">{String(i+1).padStart(2,"0")}</span>
            <div className="field course-name"><label>Tên môn</label><input value={s.name} onChange={e=>updateJumpSubject(s.id,"name",e.target.value)} placeholder="Tên môn (không bắt buộc)"/></div>
            <div className="field credits-field"><label>Tín chỉ</label><input type="number" min="1" step="1" value={s.credits} onChange={e=>updateJumpSubject(s.id,"credits",e.target.value)}/></div>
            <div className="field grade-field"><label>Điểm chữ</label><select value={s.grade} onChange={e=>updateJumpSubject(s.id,"grade",e.target.value)}>{scale.map(g=><option key={g.letter}>{g.letter}</option>)}</select></div>
            <div className="course-contribution"><b>{fmt(gradePoint(s.grade),2)} hệ 4</b><small>{fmt(n(s.credits)*gradePoint(s.grade),2)} điểm quy đổi</small></div>
            <button className="delete-button" onClick={()=>removeJumpSubject(s.id)} aria-label="Xóa môn"><Trash2 size={16}/></button>
          </div>)}</div>
          <button className="outline-button" onClick={addJumpSubject}><Plus size={16}/> Thêm môn</button>
          {!validJump && <div className="notice warning">Kiểm tra GPA tích lũy (0–4), tín chỉ là số nguyên dương và tổng tín chỉ môn học không vượt mức học kỳ đã nhập.</div>}
        </div>
        <div className="jump-result">
          <div className="result-title"><span className="eyebrow">KẾT QUẢ ƯỚC TÍNH</span><h2>GPA tích lũy dự kiến</h2></div>
          <div className="jump-number">{validJump && oldCredits > 0 ? fmt(projectedGpa) : validJump ? fmt(semesterJumpGpa) : "—"}</div>
          <div className="jump-result-grid">
            <Stat label="GPA học kỳ dự kiến" value={fmt(semesterJumpGpa)}/>
            <Stat label="Mức thay đổi GPA" value={validJump && oldCredits>0 ? `${jumpDelta>=0?"+":""}${fmt(jumpDelta)}` : "—"}/>
            <Stat label="Tổng tín chỉ sau kỳ" value={oldCredits+jumpCredits}/>
          </div>
          {validJump && oldCredits > 0 && strongestSubject && <div className="result-insight">Môn có đóng góp tăng GPA nổi bật nhất theo dữ liệu nhập: <b>{strongestSubject.name || "Môn "+(jumpSubjects.indexOf(strongestSubject)+1)}</b>. Đây là đóng góp tính theo chênh lệch điểm hệ 4 so với GPA hiện tại, không phải kết luận nhân quả.</div>}
          {oldCredits===0 && <p className="hero-note">Chưa nhập tín chỉ tích lũy: kết quả lớn hiển thị GPA học kỳ, chưa phải GPA tích lũy.</p>}
        </div>
        <p className="disclaimer"><Info size={14}/> Kết quả là dự báo dựa trên điểm dự kiến. Trường có thể có quy định riêng về môn học lại, cải thiện điểm và tín chỉ tính GPA.</p>
      </section>}
      {page === "settings" && <section className="page-content">
        <PageHeading icon={<Settings2/>} title="Thiết lập thang điểm" subtitle="Tùy chỉnh điểm quy đổi hệ 4 theo quy định của trường bạn."/>
        <div className="panel">
          <div className="panel-heading"><div><h3>Bảng quy đổi điểm chữ</h3><p className="muted small">Giá trị mặc định tham khảo theo bảng Excel bạn cung cấp.</p></div><button className="subtle-button" onClick={()=>setScale(DEFAULT_SCALE)}><RotateCcw size={15}/> Mặc định</button></div>
          <div className="scale-list">{scale.map((g,i)=><div className="scale-row" key={g.letter}><b>{g.letter}</b><div className="field"><label>Điểm hệ 4</label><input type="number" min="0" max="4" step="0.1" value={g.point} onChange={e=>setScale(old=>old.map((x,j)=>i===j?{...x,point:e.target.value}:x))}/></div></div>)}</div>
          <div className="notice info"><Info size={16}/> Thay đổi thang điểm sẽ cập nhật kết quả GPA và điểm nhảy. Điểm TP3 đang sử dụng bảng mốc điểm chữ thang 10 riêng.</div>
        </div>
        <div className="panel">
          <h3>Quản lý dữ liệu trên thiết bị</h3>
          <p className="muted">Dữ liệu được lưu trong trình duyệt hiện tại bằng LocalStorage, không gửi lên máy chủ. Xóa dữ liệu trình duyệt có thể làm mất thông tin đã lưu.</p>
          <button className="danger-outline" onClick={()=>{if(confirm("Xóa dữ liệu đã lưu trên trình duyệt này?")){localStorage.removeItem("dngpa-scale");localStorage.removeItem("dngpa-courses");localStorage.removeItem("dngpa-tp");localStorage.removeItem("dngpa-jump");location.reload();}}}><Trash2 size={16}/> Xóa toàn bộ dữ liệu trên thiết bị</button>
        </div>
      </section>}
      <footer className="footer"><span>© {new Date().getFullYear()} Điểm Nhảy GPA</span><span>Công cụ độc lập, mang tính tham khảo. Điểm chính thức do nhà trường xác nhận.</span></footer>
    </main>
  </div>;
}

function Home({go, semesterGpa, courses}) {
  return <section className="home-content">
    <div className="hero-home">
      <div className="hero-copy">
        <span className="pill">✨ Dành cho sinh viên</span>
        <h1>Học kỳ này, <em>cần bao nhiêu điểm</em> để <strong>GPA thêm đẹp?</strong></h1>
        <p>Tính điểm thành phần còn thiếu, xem GPA học kỳ và dự đoán môn học đóng góp vào GPA. Nhanh, gọn, ngay trên thiết bị của bạn.</p>
        <div className="hero-actions"><button className="primary-button" onClick={()=>go("tp3")}>Bắt đầu tính <ArrowRight size={17}/></button><button className="outline-button" onClick={()=>go("jump")}>Xem điểm nhảy</button></div>
        <div className="privacy-note"><LockKeyhole size={13}/> Không cần đăng nhập · Dữ liệu lưu trên máy bạn</div>
      </div>
      <div className="hero-visual">
        <div className="donut"><div><b>{fmt(semesterGpa)}</b><small>GPA ví dụ</small></div></div>
        <div className="float-card card-top"><small>Thang điểm</small><b>4,0</b></div>
        <div className="float-card card-bottom"><small>Môn mẫu</small><b>{courses.length} môn</b></div>
      </div>
    </div>
    <div className="section-intro"><h2>Bạn muốn tính gì?</h2><p>Mỗi công cụ là một trang riêng, dễ dùng và không bị rối.</p></div>
    <div className="tool-grid">
      <ToolCard icon={<Calculator/>} tint="orange" title="Tính điểm TP3" text="Cần bao nhiêu điểm ở thành phần cuối để chạm A, B+, B..." onClick={()=>go("tp3")}/>
      <ToolCard icon={<GraduationCap/>} tint="blue" title="Tính GPA học kỳ" text="Nhập điểm chữ và tín chỉ để xem GPA và đóng góp từng môn." onClick={()=>go("gpa")}/>
      <ToolCard icon={<ChartNoAxesCombined/>} tint="green" title="Theo dõi điểm nhảy" text="GPA thay đổi thế nào sau học kỳ và môn nào đóng góp nhiều?" onClick={()=>go("jump")}/>
    </div>
    <div className="home-disclaimer">Công cụ độc lập mang tính tham khảo. Điểm chính thức do nhà trường xác nhận.</div>
  </section>;
}
function PageHeading({icon,title,subtitle}) { return <div className="page-heading"><div className="heading-icon">{icon}</div><div><h1>{title}</h1><p>{subtitle}</p></div></div>; }
function Field({label,value,onChange,type="text",...props}) { return <div className="field"><label>{label}</label><input type={type} value={value} onChange={e=>onChange(e.target.value)} {...props}/></div>; }
function Stat({label,value}) { return <div className="stat"><small>{label}</small><b>{value}</b></div>; }
function ToolCard({icon,tint,title,text,onClick}) { return <button className="tool-card" onClick={onClick}><span className={`tool-icon ${tint}`}>{icon}</span><b>{title}</b><p>{text}</p><span className="tool-link">Mở công cụ <ArrowRight size={15}/></span></button>; }

export default App;