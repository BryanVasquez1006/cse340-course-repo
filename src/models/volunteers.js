import db from "./db.js";

// Add a volunteer to a project
const addVolunteer = (projectId, userId) => {
    const query = "INSERT INTO project_volunteer(project_id, user_id) VALUES ($1, $2) ON CONFLICT (project_id, user_id) DO NOTHING";
    return db.query(query, [projectId, userId]);
};

// Remove a volunteer from a project
const removeVolunteer = (projectId, userId) => {
    const query = "DELETE FROM project_volunteer WHERE project_id=$1 AND user_id=$2";
    return db.query(query, [projectId, userId]);
};

// Get projects for a volunteer
const getVolunteerProjects = async (userId) => {
    const query = `SELECT sp.project_id, sp.title
    FROM service_project sp 
    JOIN project_volunteer pv
    ON sp.project_id = pv.project_id
    WHERE pv.user_id=$1`;
    const result =  await db.query(query, [userId]);
    return result.rows;
};

const isUserVolunteering = async (projectId, userId) => {
    const query = `
    SELECT EXISTS(SELECT 1 FROM project_volunteer
    WHERE project_id=$1 AND user_id=$2) AS is_volunteering
    `;
    const result = await db.query(query, [projectId, userId]);
    return result.rows[0].is_volunteering;
};

export {addVolunteer, removeVolunteer, getVolunteerProjects, isUserVolunteering};