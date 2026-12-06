import express from "express";

import { showMainPage } from "./controllers/index.js";

import {
  showOrganizationsPage,
  showOrganizationDetailsPage,
  showNewOrganizationForm,
  processNewOrganizationForm,
  showEditOrganizationForm,
  processEditOrganizationForm,
  organizationValidation,
} from "./controllers/organizations.js";

import {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectForm,
  processNewProjectForm,
  showEditProjectForm,
  processEditProjectForm,
  projectValidation,
} from "./controllers/projects.js";

import {
  showCategoriesPage,
  showCategoryDetailsPage,
  showNewCategoryForm,
  processNewCategoryForm,
  showEditCategoryForm,
  processEditCategoryForm,
  showAssignCategoriesForm,
  processAssignCategoriesForm,
  categoryValidation,
} from "./controllers/categories.js";

import {
  showUserRegistrationForm,
  processUserRegistrationForm,
  registerUserValidation,
  showLoginForm,
  processLoginForm,
  processLogout,
  showDashboard,
  requireLogin,
  requireRole,
  showUsersPage,
} from "./controllers/users.js";

import { processAddVolunteer, processRemoveVolunteer } from "./controllers/volunteers.js";

const router = express.Router();
const requireAdmin = requireRole("admin");

// ==========================================
// HOME
// ==========================================

router.get("/", showMainPage);

// ==========================================
// USERS & AUTHENTICATION
// ==========================================

// Registration
router.get("/register", showUserRegistrationForm);
router.post("/register", registerUserValidation, processUserRegistrationForm);

// Login & Logout
router.get("/login", showLoginForm);
router.post("/login", processLoginForm);
router.get("/logout", processLogout);

// Protected routes
router.get("/dashboard", requireLogin, showDashboard);

// ==========================================
// ORGANIZATIONS
// ==========================================

// Public routes
router.get("/organizations", showOrganizationsPage);
router.get("/organizations/:id", showOrganizationDetailsPage);

// Admin routes
router.get("/new-organization", requireAdmin, showNewOrganizationForm);
router.post(
  "/new-organization",
  requireAdmin,
  organizationValidation,
  processNewOrganizationForm,
);

router.get("/edit-organization/:id", requireAdmin, showEditOrganizationForm);
router.post(
  "/edit-organization/:id",
  requireAdmin,
  organizationValidation,
  processEditOrganizationForm,
);

router.get("/users", requireAdmin, showUsersPage);

// ==========================================
// PROJECTS
// ==========================================

// Public routes
router.get("/projects", showProjectsPage);
router.get("/project/:id", showProjectDetailsPage);
router.post("/project/:id/volunteer", requireLogin, processAddVolunteer);
router.post("/project/:id/volunteer/remove", requireLogin, processRemoveVolunteer);

// Admin routes
router.get("/new-project", requireAdmin, showNewProjectForm);
router.post(
  "/new-project",
  requireAdmin,
  projectValidation,
  processNewProjectForm,
);

router.get("/edit-project/:id", requireAdmin, showEditProjectForm);
router.post(
  "/edit-project/:id",
  requireAdmin,
  projectValidation,
  processEditProjectForm,
);

// ==========================================
// CATEGORIES
// ==========================================

// Public routes
router.get("/categories", showCategoriesPage);
router.get("/category/:id", showCategoryDetailsPage);

// Admin routes
router.get("/new-category", requireAdmin, showNewCategoryForm);
router.post(
  "/new-category",
  requireAdmin,
  categoryValidation,
  processNewCategoryForm,
);

router.get("/edit-category/:id", requireAdmin, showEditCategoryForm);
router.post(
  "/edit-category/:id",
  requireAdmin,
  categoryValidation,
  processEditCategoryForm,
);

// Project category assignment
router.get("/assign-categories/:id", requireAdmin, showAssignCategoriesForm);
router.post(
  "/assign-categories/:id",
  requireAdmin,
  processAssignCategoriesForm,
);

// ==========================================
// ERROR TESTING
// ==========================================

// router.get('/test-error', handle500Error);

export default router;
