<template>
  <div class="container mt-4">
    <router-view />
  </div>
</template>

<script>
import CreatePerson from "./components/CreatePerson.vue";
import CreateRelationship from "./components/CreateRelationship.vue";
import CreateMarriage from "./components/CreateMarriage.vue";
import CreateDocument from "./components/CreateDocument.vue";

export default {
  components: {
    CreatePerson,
    CreateRelationship,
    CreateMarriage,
    CreateDocument
  }
};
</script>
