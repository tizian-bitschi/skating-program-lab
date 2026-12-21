<script setup lang="ts">
const paths={
 steps:'M5 21c16 0 16-9 7-9S3 3 19 3m-4 4 4-4-4-2',
 star:'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1Z',
 edit:'M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1ZM14 6l4 4',
 replace:'M3 7h17l-4-4M21 17H4l4 4',
 up:'M12 20V4m-7 7 7-7 7 7',
 down:'M12 4v16m-7-7 7 7 7-7',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 save:'M4 3h13l4 4v14H3V3ZM8 3v6h8V3M7 21v-8h10v8',
 copy:'M8 8h13v13H8ZM4 16H3V3h13v1',
 rename:'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4',
 compare:'M3 4h7v16H3ZM14 4h7v16h-7Z',
 back:'M20 12H4m7-7-7 7 7 7',
 previous:'M15 5l-7 7 7 7',
 next:'M9 5l7 7-7 7',
 pause:'M8 5v14M16 5v14',
 play:'M6 4l13 8-13 8Z',
 resetFilters:'M3 4h18l-8 9v6l-4 2v-8ZM16 15l5 5m0-5-5 5',
 clipboard:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 12h8M8 16h6',
 printer:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 close:'M6 6l12 12M6 18 18 6',
 external:'M14 4h6v6M20 4 10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
 add:'M12 5v14M5 12h14',
 ability:'M3 6h5m4 0h9M3 18h10m4 0h4M8 3h4v6H8zM13 15h4v6h-4z',
 library:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
 program:'M10 5h11M10 12h11M10 19h11M3 4l1-1v4M3 11a1 1 0 1 1 2 0l-2 2h2M3 17h1a1 1 0 0 1 0 2 1 1 0 0 1 0 2H3',
 suggestions:'M9 17c0-4-4-4-4-8a7 7 0 1 1 14 0c0 4-4 4-4 8ZM10 21h4',
 more:'M5 12h.01M12 12h.01M19 12h.01'
};
defineProps<{name:keyof typeof paths}>();
</script>
<template>
 <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
  <path :d="paths[name]" :stroke-width="name==='more'?4:2"/>
 </svg>
</template>
