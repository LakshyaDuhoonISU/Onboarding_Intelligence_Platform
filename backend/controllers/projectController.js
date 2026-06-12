// projectController.js
// Purpose: Handle CRUD operations for user projects.
//
// Ownership validation is critical:
//   Every action on a project must verify that Project.userId === req.user.id
//   This prevents users from seeing or modifying other users' data.

const Project = require("../models/Project");
const OnboardingEvent = require("../models/OnboardingEvent");
const AiInsight = require("../models/AiInsight");

/**
 * createProject
 * POST /api/projects
 * Creates a new project owned by the logged-in user.
 */
const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Project name is required." });
    }

    // req.user is set by the protect middleware
    const project = await Project.create({
      userId: req.user._id,
      name,
      description: description || "",
    });

    res.status(201).json(project);
  } catch (error) {
    console.error("Create Project Error:", error);
    res.status(500).json({ error: "Failed to create project." });
  }
};

/**
 * getProjects
 * GET /api/projects
 * Returns all projects owned by the logged-in user.
 */
const getProjects = async (req, res) => {
  try {
    // Only return projects where userId matches the logged-in user
    const projects = await Project.find({ userId: req.user._id }).sort({
      createdAt: -1, // Newest first
    });

    res.status(200).json(projects);
  } catch (error) {
    console.error("Get Projects Error:", error);
    res.status(500).json({ error: "Failed to retrieve projects." });
  }
};

/**
 * getProject
 * GET /api/projects/:id
 * Returns a single project — only if the logged-in user owns it.
 */
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: "Project not found." });
    }

    // Ownership check: compare project owner to logged-in user
    if (project.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Forbidden. You do not own this project." });
    }

    res.status(200).json(project);
  } catch (error) {
    console.error("Get Project Error:", error);
    res.status(500).json({ error: "Failed to retrieve project." });
  }
};

/**
 * deleteProject
 * DELETE /api/projects/:id
 * Deletes a project and ALL its associated data (events + insights).
 * Only the project owner can delete.
 */
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: "Project not found." });
    }

    // Ownership check
    if (project.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Forbidden. You do not own this project." });
    }

    // Cascade delete: remove all events and insights linked to this project
    await OnboardingEvent.deleteMany({ projectId: project._id });
    await AiInsight.deleteMany({ projectId: project._id });

    // Delete the project itself
    await project.deleteOne();

    res.status(200).json({ message: "Project and all associated data deleted successfully." });
  } catch (error) {
    console.error("Delete Project Error:", error);
    res.status(500).json({ error: "Failed to delete project." });
  }
};

module.exports = { createProject, getProjects, getProject, deleteProject };
