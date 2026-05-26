<template>
  <div v-if="visible" class="modal-backdrop-custom">
    <div class="modal-custom card p-3">

      <h5 class="mb-3">Confirmación</h5>

      <p>{{ message }}</p>

      <div class="d-flex justify-content-end gap-2 mt-3">
        <button class="btn btn-secondary" @click="cancel">
          Cancelar
        </button>

        <button class="btn btn-danger" @click="confirm">
          Confirmar
        </button>
      </div>

    </div>
  </div>
</template>

<script>
export default {
  props: {
    visible: Boolean,
    message: String
  },

  emits: ["confirm", "cancel"],

  methods: {
    confirm() {
      this.$emit("confirm");
    },
    cancel() {
      this.$emit("cancel");
    }
  }
};
</script>

<style>
.modal-backdrop-custom {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);

  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-custom {
  width: 400px;
  max-width: 90%;
}
</style>