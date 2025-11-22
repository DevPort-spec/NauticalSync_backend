// src/controllers/jobController.js

// 1. Export createJob directly
export const createJob = async (req, res) => {
  try {
    // Your logic (e.g., database creation)
    res.status(201).json({ message: "Job created successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Export getJobs directly
export const getJobs = async (req, res) => {
  try {
    // Your logic (e.g., database query)
    res.status(200).json({ message: "Jobs fetched successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};