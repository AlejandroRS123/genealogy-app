<template>
  <div class="card p-3">
    <h5>Añadir Matrimonio</h5>

    <label>Persona 1</label>
    <PersonSelect v-model="person1Id" />

    <label class="mt-2">Persona 2</label>
    <PersonSelect v-model="person2Id" />

    <input
      class="form-control mt-2"
      v-model="date"
      placeholder="Fecha (DD/MM/YYYY o YYYY))"
    />

    <input
      class="form-control mt-2"
      v-model="place"
      placeholder="Lugar"
    />

    <button class="btn btn-primary mt-3" @click="createMarriage">
      Crear
    </button>
  </div>
</template>

<script>
import api from "../services/api";
import PersonSelect from "./PersonSelect.vue";
import { toISO } from "../utils/date";

export default {
  components: { PersonSelect },

  data() {
    return {
      person1Id: "",
      person2Id: "",
      date: "",
      place: ""
    };
  },

  methods: {
    async createMarriage() {
      await api.post("/marriage", {
        person1Id: this.person1Id,
        person2Id: this.person2Id,
        date: toISO(this.date),
        place: this.place
      });
      alert("Matrimonio creado");
    }
  }
};
</script>