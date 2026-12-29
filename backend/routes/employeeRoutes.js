const router = require("express").Router();
const Employee = require("../models/Employee");
const auth = require("../middleware/authMiddleware");

router.use(auth);

// GET all employees
router.get("/", async (req, res, next) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) { next(err); }
});

// GET one employee
router.get("/:id", async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found." });
    res.json(employee);
  } catch (err) { next(err); }
});

// CREATE employee
router.post("/", async (req, res, next) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Employee ID or email already exists." });
    if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
    next(err);
  }
});

// UPDATE employee
router.put("/:id", async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!employee) return res.status(404).json({ message: "Employee not found." });
    res.json(employee);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Employee ID or email already exists." });
    if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
    next(err);
  }
});

// DELETE employee
router.delete("/:id", async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found." });
    res.json({ message: "Employee deleted successfully." });
  } catch (err) { next(err); }
});

module.exports = router;