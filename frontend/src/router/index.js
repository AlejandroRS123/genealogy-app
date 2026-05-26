import { createRouter, createWebHistory } from "vue-router";

import Home from "../views/Home.vue";
import FormsView from "../views/FormsView.vue";
import TreeView from "../views/TreeView.vue";

const routes = [
  { path: "/", component: Home },
  { path: "/forms", component: FormsView },
  { path: "/tree", component: TreeView }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;