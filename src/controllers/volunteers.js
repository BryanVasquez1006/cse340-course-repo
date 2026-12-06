import {removeVolunteer, getVolunteerProjects, isUserVolunteering, addVolunteer} from "../models/volunteers.js";

const processAddVolunteer = async (req, res) => {
    const projectId = Number(req.params.id);
    const userId = req.session.user.user_id;

    // Validate project ID
    if (!Number.isInteger(projectId) || projectId <= 0){
        req.flash("error", "Invalid project ID");
        return res.redirect("/projects");
    };



    await addVolunteer(projectId, userId);

    req.flash("success", "You are now volunteering for this project");
    res.redirect(`/project/${projectId}`);
};

const processRemoveVolunteer = async (req, res) => {
    const projectId = Number(req.params.id);
    const userId = req.session.user.user_id;

    if (!Number.isInteger(projectId) || projectId <= 0){
        req.flash("error", "Invalid project ID");
        return res.redirect("/projects");
    }
    await removeVolunteer(projectId, userId);
    req.flash("success", "Success, you are no longer volunteering for this project.");
    if (req.body?.source === "dashboard") {
        res.redirect("/dashboard");
    }
    else{
        res.redirect(`/project/${projectId}`);
    }
        
};
 
export { processAddVolunteer, processRemoveVolunteer };