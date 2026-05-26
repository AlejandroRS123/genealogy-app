<template>
    <div class="card p-3">
        <h5>Personas registradas</h5>

        <div class="table-responsive">
            <table class="table table-striped table-hover mt-3">
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Nacimiento</th>
                        <th>Fallecimiento</th>
                        <th class="act-btn">Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="person in persons" :key="person.id">
                        <td>{{ person.name }}</td>
                        <td>{{ formatDate(person.birthDate) || "-" }}, {{ person.birthPlace || "-" }}</td>
                        <td>{{ formatDate(person.deathDate) || "-" }}, {{ person.deathPlace || "-" }}</td>
                        <td class="act-btn">
                            <button class="btn btn-sm btn-outline-primary me-2" @click="$emit('edit', person)">
                                Editar
                            </button>
                            <button class="btn btn-sm btn-outline-secondary me-2" @click="copyId(person.id)">
                                Copiar ID
                            </button>
                            <button class="btn btn-sm btn-outline-danger" @click="askDelete(person)">
                                Eliminar
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
    <ConfirmModal :visible="showModal" :message="`¿Seguro que quieres borrar a ${selectedPerson?.name}?`"
        @confirm="confirmDelete" @cancel="cancelDelete" />
</template>

<script>
import api from "../services/api";
import { toSpanish } from "../utils/date";
import ConfirmModal from "./ConfirmModal.vue";

export default {
    emits: ['edit'],
    data() {
        return {
            persons: [],
            showModal: false,
            selectedPerson: null
        };
    },

    async mounted() {
        this.loadPersons();
    },

    methods: {
        async loadPersons() {
            const res = await api.get("/person");
            this.persons = res.data;
        },

        formatDate(date) {
            return toSpanish(date);
        },

        copyId(id) {
            navigator.clipboard.writeText(id);
            alert("ID copiado");
        },
        askDelete(person) {
            this.selectedPerson = person;
            this.showModal = true;
        },
        async confirmDelete() {
            if (!this.selectedPerson) return;
            await api.delete(`/person/${this.selectedPerson.id}`);
            this.showModal = false;
            this.selectedPerson = null;
            this.loadPersons();
        },
        cancelDelete() {
            this.showModal = false;
            this.selectedPerson = null;
        }
    },
    components: {
        ConfirmModal
    }
};
</script>

<style scoped>
.act-btn {
    max-width: 160px;
}
</style>