<script setup>
import { computed, onMounted, ref } from 'vue';
import AlertBanner from '../components/AlertBanner.vue';
import { useStudentStore } from '../stores/studentStore';

const store = useStudentStore();
const form = ref({ name: '', studentId: '', phone: '', zip: '' });
const search = ref('');
const message = ref('');
const messageType = ref('success');
const saving = ref(false);
const hasStudents = computed(() => store.students.length > 0);

function notify(text, type = 'success') {
  message.value = text;
  messageType.value = type;
}

async function loadStudents() {
  try {
    await store.fetchStudents(search.value);
  } catch (error) {
    notify(error.message, 'error');
  }
}

async function submitStudent() {
  saving.value = true;
  message.value = '';
  try {
    await store.addStudent({ ...form.value });
    form.value = { name: '', studentId: '', phone: '', zip: '' };
    await loadStudents();
    notify('Student added successfully.');
  } catch (error) {
    notify(error.message, 'error');
  } finally {
    saving.value = false;
  }
}

async function searchStudents() {
  await loadStudents();
  if (!message.value) notify(search.value ? 'Search results updated.' : 'Showing all students.', 'info');
}

async function removeStudent(student) {
  if (!window.confirm(`Delete ${student.name} (${student.studentId})? Related enrollments will also be removed.`)) return;
  try {
    await store.deleteStudent(student._id);
    await loadStudents();
    notify('Student and related enrollments deleted.');
  } catch (error) {
    notify(error.message, 'error');
  }
}

onMounted(loadStudents);
</script>

<template>
  <section class="page-heading">
    <div>
      <p class="eyebrow">DIRECTORY</p>
      <h2>Student management</h2>
      <p class="page-description">Add students, find records, and keep student information up to date.</p>
    </div>
    <div class="heading-stat"><span class="heading-stat__number">{{ store.students.length }}</span><span>students shown</span></div>
  </section>

  <AlertBanner :message="message" :type="messageType" />

  <div class="content-grid content-grid--students">
    <section class="panel form-panel">
      <div class="panel-heading">
        <div class="panel-icon panel-icon--blue"><span>＋</span></div>
        <div><h3>Add a student</h3><p>Enter the student's details below.</p></div>
      </div>
      <form class="stack-form" @submit.prevent="submitStudent">
        <label>Full name<input v-model.trim="form.name" type="text" placeholder="e.g. John Smith" required maxlength="100" /></label>
        <label>Student ID<input v-model.trim="form.studentId" type="text" placeholder="e.g. 1001" required maxlength="30" /></label>
        <div class="form-row">
          <label>Phone number<input v-model.trim="form.phone" type="tel" placeholder="555-1234" required maxlength="30" /></label>
          <label>ZIP code<input v-model.trim="form.zip" type="text" inputmode="numeric" placeholder="77001" required maxlength="12" /></label>
        </div>
        <button class="button button--primary" type="submit" :disabled="saving">{{ saving ? 'Adding…' : 'Add student' }} <span aria-hidden="true">→</span></button>
      </form>
    </section>

    <section class="panel directory-panel">
      <div class="panel-heading panel-heading--between">
        <div><h3>Student directory</h3><p>Search by name or student ID.</p></div>
        <span class="count-pill">{{ store.students.length }} records</span>
      </div>
      <form class="search-bar" @submit.prevent="searchStudents">
        <span class="search-symbol" aria-hidden="true">⌕</span>
        <input v-model="search" type="search" placeholder="Search students…" aria-label="Search students by name or ID" />
        <button class="button button--dark" type="submit">Search</button>
      </form>
      <div v-if="store.loading" class="state-message">Loading students…</div>
      <div v-else-if="!hasStudents" class="empty-state"><div class="empty-state__icon">♙</div><strong>No students found</strong><span>Add a student or adjust your search.</span></div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Student ID</th><th>Phone</th><th>ZIP</th><th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>
            <tr v-for="student in store.students" :key="student._id">
              <td><div class="person-cell"><span class="avatar">{{ student.name.charAt(0).toUpperCase() }}</span><strong>{{ student.name }}</strong></div></td>
              <td><span class="id-text">{{ student.studentId }}</span></td><td>{{ student.phone }}</td><td>{{ student.zip }}</td>
              <td class="action-cell"><button class="icon-button icon-button--danger" type="button" :aria-label="`Delete ${student.name}`" title="Delete student" @click="removeStudent(student)">×</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
