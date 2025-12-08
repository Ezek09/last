import { createRouter, createWebHistory } from "vue-router";

// Admin components
import Login from "../components/login.vue";
import Dashboard from "../components/Dashboard.vue";
import CreatePonds from "../components/createponds.vue";
import TransferRequests from "../components/transferrequest.vue"; // admin transfer requests
const Report = () => import("../components/Report.vue");
import PondSupplies from "../components/inventory.vue";
import task from "../components/task.vue";
const ApproveUsers = () => import("../components/ApproveUsers.vue");
const ActivityLogs = () => import("../components/activitylog.vue");


// Worker components
import HarvestRequests from "../components/harvestrqst.vue"; // worker harvest requests

const routes = [
  {
    path: "/",
    name: "Login",
    component: Login
  },
  { 
    path: "/admin/dashboard",
    name: "Dashboard",
    component: Dashboard
  },
  {
    path: "/admin/createponds",
    name: "CreatePonds",
    component: CreatePonds
  },
  {
    path: "/admin/approveusers",
    name: "ApproveUsers",
    component: ApproveUsers
  },
  {
    path: "/admin/reports",
    name: "Reports",
    component: Report
  },
  {
    path: "/admin/activitylogs",
    name: "ActivityLogs",
    component: ActivityLogs
  },
  {
    path: "/admin/transferrequests",
    name: "TransferRequests",
    component: TransferRequests
  },
  {
    path: "/admin/inventory", // <-- new path
    name: "PondSupplies",
    component: PondSupplies
  },
  {
    path: "/worker/harvestrequests",
    name: "HarvestRequests",
    component: HarvestRequests
  },
  {
    path: "/worker/tasks",
    name: "task",
    component: task
  },
  {
    path: "/admin/harvestrequest",
    name: "AdminHarvestRequests",
    component: HarvestRequests
  }
  
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
