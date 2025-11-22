// src/controllers/documentController.js

export const createDocument = async (req, res) => {
  try {
    res.status(201).json({ message: "Document upload placeholder" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDocuments = async (req, res) => {
  try {
    res.status(200).json({ message: "Get documents placeholder" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};