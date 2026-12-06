import bcrypt from 'bcrypt'
import { createNewUser, findUserByEmail, authenticateUser, getAllUsers } from '../models/users.js'
import { validationResult, body} from 'express-validator';
import {getVolunteerProjects} from '../models/volunteers.js'
    

const registerUserValidation = [
    body('name').notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('email').isEmail().withMessage('Valid email required').notEmpty().withMessage('Email required').custom(async (email) => {
        const user = await findUserByEmail(email);
        if (user) throw new Error('Email already in use');
        return true;
    }),
    body('password').notEmpty().withMessage('Password required').isLength({ min: 6 }).withMessage('Password too short, minimum characters must be 6'),
]


// show registration form 
const showUserRegistrationForm = (req, res) => {
    res.render('register', { title: 'Register' });
}

const processUserRegistrationForm = async (req, res) => {

    // check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        })
        return res.redirect('/register');
    }

    // get form data from request body
    const { name, email, password } = req.body;

    try {
        // hash password with salt
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        //Create the user in the database
        const userId = await createNewUser(name, email, passwordHash);

        //Redirect to the home page after successful registration
        req.flash('success', 'Registered successfully, please log in!');
        res.redirect('/');
        } catch (error) {
            console.error('Error registering user: ', error)
            req.flash('error', 'Registration failed');
            res.redirect('/register');
        }
}

const showLoginForm = (req, res) => {
    res.render('login', { title: 'Login' });
}

const processLoginForm = async (req, res) => {
    const { email, password } = req.body;
    const user = await authenticateUser(email, password);
    if (!user) {
        req.flash('error', 'Invalid login credentials');
        return res.redirect('/login');
    }
    // set session user
    req.session.user = user;
    req.flash('success', 'Logged in!');
    res.redirect('/dashboard');
}

const processLogout = (req, res) => {
    delete req.session.user;
    req.flash('success', 'Logged out');
    res.redirect('/');
}

const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'Login required');
        return res.redirect('/login');
    }
    next();
}

const showDashboard = async (req, res) => {
    const {name, email, user_id, role_name} = req.session.user;
    
    const volunteerProjects = await getVolunteerProjects(user_id);
    res.render('dashboard', { title: 'Dashboard', name, email, role_name, volunteerProjects });
}

//Role check middleware
const requireRole = (role) => {
    return (req, res, next) => {
        
        //Check if user is logged in first
        if (!req.session || !req.session.user ) {
            req.flash('error', 'You must be logged in to access this page');
            return res.redirect('/login');
        }
        //Check if user's role matches required role
        if (req.session.user.role_name !== role) {
            req.flash('error', 'You do not have permission to access this page');
            return res.redirect('/dashboard');
        }
        //User has correct role, continue
        next();
    }
}

const showUsersPage = async (req, res) => {
    const users = await getAllUsers();
    const title = 'Registered Users';
    res.render('users', { title, users });
}

export {
     showUserRegistrationForm,
     processUserRegistrationForm,
     registerUserValidation, showLoginForm,
     processLoginForm,
     processLogout,
     requireLogin,
     requireRole,
     showDashboard,
     showUsersPage
     }



