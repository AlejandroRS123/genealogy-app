<template>
  <div>
    <h1 class="mb-4">Gestión de datos</h1>

    <button class="btn btn-secondary mb-4" @click="$router.push('/')">
      ⬅ Volver
    </button>

    <div class="mb-3">
      <label for="formSelector" class="form-label">Seleccionar acción:</label>
      <select id="formSelector" v-model="selectedForm" class="form-select">
        <option value="createPerson">Añadir Personas</option>
        <option value="createRelationship">Crear Relación</option>
        <option value="createMarriage">Añadir Matrimonio</option>
        <option value="createDocument">Añadir Documento</option>
        <option value="editPerson">Editar Persona</option>
      </select>
    </div>

    <div class="card">
      <component :is="activeFormComponent" 
                 :person="selectedPersonData" 
                 @updated="handleUpdateSuccess" />
    </div>

    <div class="mt-4">
      <PersonList @edit="handleEdit" />
    </div>
  </div>
</template>

<script>
import CreatePerson from "../components/CreatePerson.vue";
import CreateRelationship from "../components/CreateRelationship.vue";
import CreateMarriage from "../components/CreateMarriage.vue";
import CreateDocument from "../components/CreateDocument.vue";
import EditPerson from "../components/EditPerson.vue";
import PersonList from "../components/PersonList.vue";

export default {
  components: {
    CreatePerson,
    CreateRelationship,
    CreateMarriage,
    CreateDocument,
    EditPerson,
    PersonList
  },
  data() {
    return {
      selectedForm: "createPerson",
      selectedPersonData: null,
      formMap: {
        createPerson: "CreatePerson",
        createRelationship: "CreateRelationship",
        createMarriage: "CreateMarriage",
        createDocument: "CreateDocument",
        editPerson: "EditPerson"
      }
    };
  },
  computed: {
    activeFormComponent() {
      return this.formMap[this.selectedForm];
    }
  },
  methods: {
    handleEdit(person) {
      this.selectedPersonData = person;
      this.selectedForm = "editPerson";
    },
    handleUpdateSuccess() {
      setTimeout(() => {
        this.$refs?.personList?.loadPersons(); 
      }, 500);
    }
  }
};
</script>