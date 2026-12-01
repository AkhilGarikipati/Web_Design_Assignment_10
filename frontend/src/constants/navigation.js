import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutlined';
import PostAddOutlinedIcon from '@mui/icons-material/PostAddOutlined';

/** The two account types (the "type" field of a user). */
export const ROLES = Object.freeze({ ADMIN: 'admin', EMPLOYEE: 'employee' });

export const ROLE_LABELS = { [ROLES.ADMIN]: 'Admin', [ROLES.EMPLOYEE]: 'Employee' };

/** Route paths used across the app (single source of truth for links and routes). */
export const PATHS = {
  login: '/login',
  // Employee portal (the pages from the previous assignment)
  home: '/',
  about: '/about',
  jobs: '/jobs',
  companies: '/companies',
  contact: '/contact',
  // Admin portal
  employees: '/employees',
  addJob: '/add-job',
};

/** Employee pages, in the order they appear in the navigation bar and footer. */
export const EMPLOYEE_LINKS = [
  { label: 'Home', path: PATHS.home, icon: HomeOutlinedIcon },
  { label: 'About', path: PATHS.about, icon: InfoOutlinedIcon },
  { label: 'Jobs', path: PATHS.jobs, icon: WorkOutlineIcon },
  { label: 'Companies', path: PATHS.companies, icon: BusinessOutlinedIcon },
  { label: 'Contact', path: PATHS.contact, icon: MailOutlineIcon },
];

/** Admin pages. */
export const ADMIN_LINKS = [
  { label: 'Employees', path: PATHS.employees, icon: PeopleOutlineIcon },
  { label: 'Add Job', path: PATHS.addJob, icon: PostAddOutlinedIcon },
];

const LINKS_BY_ROLE = { [ROLES.ADMIN]: ADMIN_LINKS, [ROLES.EMPLOYEE]: EMPLOYEE_LINKS };
const HOME_BY_ROLE = { [ROLES.ADMIN]: PATHS.employees, [ROLES.EMPLOYEE]: PATHS.home };

/** Navigation links for a role (an empty list when not logged in). */
export const getNavLinks = (role) => LINKS_BY_ROLE[role] ?? [];

/** The page a user lands on after logging in. */
export const getHomePath = (role) => HOME_BY_ROLE[role] ?? PATHS.login;

/** Whether a role may open a path (used to send users back to the page they asked for after login). */
export const canAccessPath = (role, pathname) => getNavLinks(role).some(({ path }) => path === pathname);
