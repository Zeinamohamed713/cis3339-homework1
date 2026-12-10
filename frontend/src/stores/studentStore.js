import { defineStore } from 'pinia';
import { ref } from 'vue';
import { apiRequest } from '../services/api';

export const useStudentStore = defineStore('students', () => {
  const students = ref([]);
  const loading = ref(false);

  async function fetchStudents(search = '') {
    loading.value = true;
    try {
      const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      students.value = await apiRequest(`/api/students${query}`);
      return students.value;
    } finally {
      loading.value = false;
    }
  }

  async function addStudent(payload) {
    const student = await apiRequest('/api/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await fetchStudents();
    return student;
  }

  async function deleteStudent(id) {
    await apiRequest(`/api/students/${id}`, { method: 'DELETE' });
    students.value = students.value.filter((student) => student._id !== id);
  }

  return { students, loading, fetchStudents, addStudent, deleteStudent };
});
