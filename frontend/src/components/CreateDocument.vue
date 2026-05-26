<template>
  <div class="card p-3">
    <h5>Crear Documento</h5>

    <div class="mb-2">
      <select class="form-select" v-model="form.type">
        <option disabled value="">Selecciona tipo</option>
        <option value="birth">Certificado de nacimiento</option>
        <option value="death">Certificado de defunción</option>
        <option value="marriage">Certificado de matrimonio</option>
        <option value="other">Otros</option>
      </select>
    </div>

    <div class="mb-2">
      <input
        class="form-control"
        v-model="form.filePath"
        placeholder="Ruta archivo"
      />
    </div>

    <div class="mb-3">
      <input
        class="form-control"
        v-model="form.description"
        placeholder="Descripción"
      />
    </div>

    <button class="btn btn-primary w-100" @click="createDocument">
      Crear documento
    </button>

    <div v-if="docId" class="alert alert-success mt-3">
      Doc ID: {{ docId }}
    </div>

    <hr class="my-4" />

    <!-- Asociar a persona -->
    <h6>Asociar a Persona</h6>

    <div class="mb-2">
      <!-- Recomendado -->
      <PersonSelect v-model="personId" />
      <!-- Si no lo usas aún:
      <input class="form-control" v-model="personId" placeholder="Person ID" />
      -->
    </div>

    <button class="btn btn-secondary w-100" @click="linkToPerson">
      Asociar a persona
    </button>

    <!-- Asociar a matrimonio -->
    <h6 class="mt-4">Asociar a Matrimonio</h6>

    <div class="mb-2">
      <input
        class="form-control"
        v-model="marriageId"
        placeholder="Marriage ID"
      />
    </div>

    <button class="btn btn-secondary w-100" @click="linkToMarriage">
      Asociar a matrimonio
    </button>
  </div>
</template>

<script>
import api from "../services/api";

export default {
  data() {
    return {
      form: {
        type: "",
        filePath: "",
        description: ""
      },
      docId: null,
      personId: "",
      marriageId: ""
    };
  },
  methods: {
    async createDocument() {
      const res = await api.post("/document", this.form);
      this.docId = res.data.id;
    },

    async linkToPerson() {
      await api.post("/document/link/person", {
        personId: this.personId,
        documentId: this.docId
      });
      alert("Documento asociado a persona");
    },

    async linkToMarriage() {
      await api.post("/document/link/marriage", {
        marriageId: this.marriageId,
        documentId: this.docId
      });
      alert("Documento asociado a matrimonio");
    }
  }
};
</script>