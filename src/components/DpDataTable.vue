<script setup>
// Deliberately a plain <table> styled like jQuery DataTables: the live CRM's
// Detail sub-grids are a different (older) component than the List page's ag-Grid.
defineProps({
  columns: Array,
  rows: Array,
})
</script>

<template>
  <div class="dp-datatable-wrap">
    <div class="dp-datatable-toolbar">
      <label class="dp-datatable-length">
        Show
        <select>
          <option :value="10" selected>10</option>
          <option :value="25">25</option>
          <option :value="50">50</option>
        </select>
        entries
      </label>
      <label class="dp-datatable-search">
        Search:
        <input type="search" />
      </label>
    </div>
    <table class="dp-datatable">
      <thead>
        <tr>
          <th v-for="c in columns" :key="c">{{ c }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="rows.length === 0">
          <td class="dp-datatable-empty" :colspan="columns.length">No data available in table</td>
        </tr>
        <tr v-for="(row, i) in rows" v-else :key="i">
          <td v-for="c in columns" :key="c">{{ row[c] ?? '-' }}</td>
        </tr>
      </tbody>
    </table>
    <div class="dp-datatable-footer">
      <div class="dp-datatable-info">
        {{ rows.length === 0 ? '0 - 0 of 0 entries' : `1 - ${rows.length} of ${rows.length} entries` }}
      </div>
      <div class="dp-datatable-pagination">
        <span class="dp-paginate-button dp-paginate-button--disabled">| First</span>
        <span class="dp-paginate-button dp-paginate-button--disabled">Prev</span>
        <span class="dp-paginate-button dp-paginate-button--disabled">Next</span>
        <span class="dp-paginate-button dp-paginate-button--disabled">Last |</span>
      </div>
    </div>
  </div>
</template>
