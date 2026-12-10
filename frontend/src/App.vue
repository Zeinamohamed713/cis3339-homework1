<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar__inner">
        <RouterLink class="brand" to="/students" aria-label="CampusHub home"><span class="brand__mark">C</span><span>Campus<span class="brand__accent">Hub</span><small>STUDENT MANAGEMENT</small></span></RouterLink>
        <nav class="main-nav" aria-label="Main navigation">
          <RouterLink to="/students" class="nav-link"><span aria-hidden="true">♙</span> Students</RouterLink>
          <RouterLink to="/courses" class="nav-link"><span aria-hidden="true">▤</span> Courses</RouterLink>
          <RouterLink to="/enrollments" class="nav-link"><span aria-hidden="true">↗</span> Enrollments</RouterLink>
        </nav>
        <div class="topbar__status"><span></span> Local workspace</div>
      </div>
    </header>
    <main class="main-content"><RouterView /></main>
    <footer class="footer"><span>CampusHub · CIS 3339</span><span>Student &amp; Course Management</span></footer>
  </div>
</template>
