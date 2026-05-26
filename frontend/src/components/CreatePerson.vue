<template>
  <div class="card p-3">
    <h5>Añadir Persona</h5>

    <div class="mb-2">
      <input class="form-control" v-model="form.name" placeholder="Nombre" />
    </div>

    <div class="mb-2">
      <input
        class="form-control"
        v-model="form.birthDate"
        placeholder="Fecha nacimiento (DD/MM/YYYY o YYYY))"
      />
    </div>

    <div class="mb-2">
      <input
        class="form-control"
        v-model="form.birthPlace"
        placeholder="Lugar nacimiento"
      />
    </div>

    <div class="mb-2">
      <input
        class="form-control"
        v-model="form.deathDate"
        placeholder="Fecha fallecimiento (DD/MM/YYYY)"
      />
    </div>

    <div class="mb-3">
      <input
        class="form-control"
        v-model="form.deathPlace"
        placeholder="Lugar fallecimiento"
      />
    </div>

    <button class="btn btn-primary w-100" @click="createPerson">
      Crear
    </button>

    <div v-if="response" class="alert alert-success mt-3">
      ID: {{ response.id }}
    </div>
  </div>
</template>

<script>
import api from "../services/api";
import { toISO } from "../utils/date";

export default {
  data() {
    return {
      form: {
        name: "",
        birthDate: "",
        deathDate: "",
        birthPlace: "",
        deathPlace: ""
      },
      response: null
    };
  },
  methods: {
    async createPerson() {
      const payload = {
        ...this.form,
        birthDate: toISO(this.form.birthDate),
        deathDate: toISO(this.form.deathDate)
      };

      const res = await api.post("/person", payload);
      this.response = res.data;
    }
  }
};
</script>