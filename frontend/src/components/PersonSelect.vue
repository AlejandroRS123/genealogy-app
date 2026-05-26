<template>
  <div class="position-relative">

    <!-- Input de búsqueda -->
    <input type="text" class="form-control" v-model="search" @focus="onFocus" @input="filterPersons"
      placeholder="Buscar persona..." />

    <!-- Lista desplegable -->
    <ul v-if="showList && filteredPersons.length" class="list-group position-absolute w-100 shadow"
      style="z-index: 1000; max-height: 200px; overflow-y: auto;">
      <li v-for="person in filteredPersons" :key="person.id" class="list-group-item list-group-item-action"
        @mousedown="selectPerson(person)">
        {{ formatPerson(person) }}
      </li>
    </ul>

  </div>
</template>

<script>
import api from "../services/api";
import { toSpanish } from "../utils/date";

export default {
  props: ["modelValue"],
  emits: ["update:modelValue"],

  data() {
    return {
      persons: [],
      filteredPersons: [],
      search: "",
      showList: false
    };
  },

  async mounted() {
    try {
      const res = await api.get("/person");
      this.persons = res.data;
    } catch (err) {
      console.error("Error cargando personas", err);
    }

    document.addEventListener("click", this.handleClickOutside);
    document.addEventListener("keydown", this.handleEscape);
  },

  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
    document.removeEventListener("keydown", this.handleEscape);
  },

  methods: {
    onFocus() {
      if (this.search.trim()) {
        this.filterPersons();
      }
    },

    filterPersons() {
      const term = this.search.toLowerCase().trim();

      if (!term) {
        this.filteredPersons = [];
        this.showList = false;
        return;
      }

      this.filteredPersons = this.persons.filter(p => {
        return (
          p.name?.toLowerCase().includes(term) ||
          p.birthPlace?.toLowerCase().includes(term)
        );
      });

      this.showList = this.filteredPersons.length > 0;
    },

    selectPerson(person) {
      this.search = this.formatPerson(person);
      this.showList = false;

      this.$emit("update:modelValue", person.id);
    },

    handleClickOutside(event) {
      if (!this.$el.contains(event.target)) {
        this.showList = false;
      }
    },

    handleEscape(e) {
      if (e.key === "Escape") {
        this.showList = false;
      }
    },

    formatPerson(person) {
      const name = person.name || "Sin nombre";

      const birthDate = person.birthDate
        ? toSpanish(person.birthDate)
        : "fecha desconocida";

      const birthPlace = person.birthPlace || "lugar desconocido";

      return `${name} - ${birthDate}, ${birthPlace}`;
    }
  }
};
</script>

<style scoped>
.list-group-item {
  cursor: pointer;
}
</style>