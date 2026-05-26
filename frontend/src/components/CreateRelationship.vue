<template>
  <div class="card p-3">
    <h5>Relación Padre/Madre</h5>

    <label>Padre / Madre</label>
    <PersonSelect v-model="parentId" />

    <select class="form-select mt-2" v-model="type">
      <option value="PADRE_DE">PADRE_DE</option>
      <option value="MADRE_DE">MADRE_DE</option>
    </select>

    <label class="mt-2">Hijo</label>
    <PersonSelect v-model="childId" />

    <button class="btn btn-primary mt-3" @click="createRelation">
      Crear
    </button>
  </div>
</template>

<script>
import api from "../services/api";
import PersonSelect from "./PersonSelect.vue";

export default {
  components: { PersonSelect },

  data() {
    return {
      parentId: "",
      childId: "",
      type: "PADRE_DE"
    };
  },

  methods: {
    async createRelation() {
      await api.post("/relationship/parent", {
        parentId: this.parentId,
        childId: this.childId,
        type: this.type
      });
      alert("Relación creada");
    }
  }
};
</script>