<template>
  <div class="card p-3">
    <h5>Modificar Persona</h5>

    <div class="mb-2">
      <input class="form-control" v-model="form.name" placeholder="Nombre" />
    </div>

    <div class="mb-2">
      <input class="form-control" v-model="form.birthDate" placeholder="Fecha nacimiento (DD/MM/YYYY o YYYY))" />
    </div>

    <div class="mb-2">
      <input class="form-control" v-model="form.birthPlace" placeholder="Lugar nacimiento" />
    </div>

    <div class="mb-2">
      <input class="form-control" v-model="form.deathDate" placeholder="Fecha fallecimiento (DD/MM/YYYY o YYYY))" />
    </div>

    <div class="mb-3">
      <input class="form-control" v-model="form.deathPlace" placeholder="Lugar fallecimiento" />
    </div>

    <button class="btn btn-warning w-100" @click="updatePerson" :disabled="isUpdating">
      {{ isUpdating ? 'Guardando...' : 'Modificar' }}
    </button>

    <div v-if="successMsg" class="alert alert-success mt-3">{{ successMsg }}</div>
    <div v-if="errorMsg" class="alert alert-danger mt-3">{{ errorMsg }}</div>
  </div>
</template>

<script>
import api from "../services/api";
import { toISO, toSpanish } from "../utils/date";

export default {
  props: {
    person: { type: Object, required: true }
  },
  data() {
    return {
      form: {
        name: "",
        birthDate: "",
        deathDate: "",
        birthPlace: "",
        deathPlace: ""
      },
      isUpdating: false,
      successMsg: null,
      errorMsg: null
    };
  },
  watch: {
    person: {
      immediate: true,
      handler(newPerson) {
        if (newPerson) {
          this.form = {
            name: newPerson.name || "",
            birthDate: toSpanish(newPerson.birthDate) || "",
            deathDate: toSpanish(newPerson.deathDate) || "",
            birthPlace: newPerson.birthPlace || "",
            deathPlace: newPerson.deathPlace || ""
          };
          this.successMsg = null;
          this.errorMsg = null;
        }
      }
    }
  },
  methods: {
    async updatePerson() {
      if (!this.person?.id) return;
      this.isUpdating = true;
      this.successMsg = null;
      this.errorMsg = null;

      try {
        const payload = {
          ...this.form,
          birthDate: toISO(this.form.birthDate),
          deathDate: toISO(this.form.deathDate)
        };

        await api.patch(`/person/${this.person.id}`, payload);
        this.successMsg = "Persona actualizada correctamente";
        this.$emit("updated");
      } catch (err) {
        this.errorMsg = err.response?.data?.message || "Error al actualizar";
        console.error(err);
      } finally {
        this.isUpdating = false;
      }
    }
  }
};
</script>