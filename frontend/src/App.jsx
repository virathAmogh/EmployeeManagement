import { useEffect, useState } from "react";
import api from "./api";

const emptyForm = {
  employeeId: "", name: "", email: "", department: "",
  designation: "", salary: "", phone: "", joiningDate: ""
};

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [mode, setMode] = useState("login");
  const [credentials, setCredentials] = useState({ name: "", email: "", password: "" });
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadEmployees() {
    try {
      const { data } = await api.get("/employees");
      setEmployees(data);
    } catch (err) { setMessage(err.response?.data?.message || "Could not load employees."); }
  }

  useEffect(() => { if (token) loadEmployees(); }, [token]);

  async function handleAuth(e) {
    e.preventDefault(); setMessage(""); setBusy(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, credentials);
      if (mode === "register") {
        setMessage("Registration successful. Please log in.");
        setMode("login");
      } else {
        localStorage.setItem("token", data.token);
        setToken(data.token);
      }
    } catch (err) { setMessage(err.response?.data?.message || "Authentication failed."); }
    finally { setBusy(false); }
  }

  function logout() {
    localStorage.removeItem("token"); setToken(""); setEmployees([]);
    setForm(emptyForm); setEditingId(null); setMessage("");
  }

  async function saveEmployee(e) {
    e.preventDefault(); setMessage(""); setBusy(true);
    const payload = { ...form, salary: Number(form.salary), joiningDate: form.joiningDate || undefined };
    try {
      if (editingId) await api.put(`/employees/${editingId}`, payload);
      else await api.post("/employees", payload);
      setMessage(editingId ? "Employee updated." : "Employee added.");
      setForm(emptyForm); setEditingId(null); await loadEmployees();
    } catch (err) { setMessage(err.response?.data?.message || "Unable to save employee."); }
    finally { setBusy(false); }
  }

  function editEmployee(emp) {
    setEditingId(emp._id);
    setForm({
      employeeId: emp.employeeId, name: emp.name, email: emp.email,
      department: emp.department, designation: emp.designation,
      salary: String(emp.salary), phone: emp.phone || "",
      joiningDate: emp.joiningDate ? emp.joiningDate.slice(0, 10) : ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteEmployee(id) {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try { await api.delete(`/employees/${id}`); setMessage("Employee deleted."); await loadEmployees(); }
    catch (err) { setMessage(err.response?.data?.message || "Delete failed."); }
  }

  if (!token) return (
    <main className="auth-wrap">
      <form className="auth-card" onSubmit={handleAuth}>
        <h1>Employee Management</h1>
        <p className="muted">MERN application with JWT authentication</p>
        {mode === "register" && <input placeholder="Full name" required value={credentials.name} onChange={e => setCredentials({...credentials, name:e.target.value})} />}
        <input type="email" placeholder="Email address" required value={credentials.email} onChange={e => setCredentials({...credentials, email:e.target.value})} />
        <input type="password" placeholder="Password (minimum 6 characters)" minLength="6" required value={credentials.password} onChange={e => setCredentials({...credentials, password:e.target.value})} />
        <button disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}</button>
        <p>{mode === "login" ? "New user?" : "Already registered?"} <a onClick={() => {setMode(mode === "login" ? "register" : "login"); setMessage("");}}>{mode === "login" ? "Register" : "Login"}</a></p>
        {message && <p className="message">{message}</p>}
      </form>
    </main>
  );

  return (
    <main className="container">
      <header className="topbar">
        <div><h1>Employee Management System</h1><p className="muted">Manage employee records</p></div>
        <button className="secondary" onClick={logout}>Logout</button>
      </header>
      {message && <p className="message">{message}</p>}
      <section className="panel">
        <h2>{editingId ? "Update Employee" : "Add New Employee"}</h2>
        <form className="employee-form" onSubmit={saveEmployee}>
          {[
            ["employeeId","Employee ID"],["name","Full Name"],["email","Email"],
            ["department","Department"],["designation","Designation"],
            ["salary","Salary"],["phone","Phone"]
          ].map(([key,label]) => <input key={key} type={key === "email" ? "email" : key === "salary" ? "number" : "text"} min={key === "salary" ? "0" : undefined} step={key === "salary" ? "0.01" : undefined} placeholder={label} required={key !== "phone"} value={form[key]} onChange={e => setForm({...form,[key]:e.target.value})} />)}
          <label className="date-field">Joining date<input type="date" value={form.joiningDate} onChange={e => setForm({...form,joiningDate:e.target.value})} /></label>
          <div className="actions"><button disabled={busy}>{busy ? "Saving..." : editingId ? "Update Employee" : "Add Employee"}</button>{editingId && <button type="button" className="secondary" onClick={() => {setEditingId(null);setForm(emptyForm);}}>Cancel</button>}</div>
        </form>
      </section>
      <section className="panel">
        <div className="table-heading"><h2>Employee List</h2><span>{employees.length} employees</span></div>
        <div className="table-scroll"><table>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Department</th><th>Designation</th><th>Salary</th><th>Phone</th><th>Actions</th></tr></thead>
          <tbody>
            {employees.map(emp => <tr key={emp._id}>
              <td>{emp.employeeId}</td><td>{emp.name}</td><td>{emp.email}</td><td>{emp.department}</td><td>{emp.designation}</td><td>{Number(emp.salary).toLocaleString()}</td><td>{emp.phone || "—"}</td>
              <td><button className="small" onClick={() => editEmployee(emp)}>Edit</button> <button className="small danger" onClick={() => deleteEmployee(emp._id)}>Delete</button></td>
            </tr>)}
            {employees.length === 0 && <tr><td colSpan="8" className="empty">No employee records found. Add the first employee above.</td></tr>}
          </tbody>
        </table></div>
      </section>
    </main>
  );
}